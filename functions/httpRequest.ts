import { Context } from "hono";
import { getCookie } from "hono/cookie";
import { Buffer } from "buffer";
import { stream } from "hono/streaming";
import zlib from "zlib";
import crypto from "crypto";
import { readFile } from "fs/promises";
import path from "path";
import { commonHeaders } from "./types/headers.js";
import { recordRequestLog } from "./telemetry.js";
import { autoGenBuild, autoGenBuildPara, isLocalRequest, isWafChallengeActive } from "../app.js";
import { maxLimitRequestsPerSec, buildId } from "../config.json";
import { VS_COOKIE, VS_COOKIE_MAX_AGE, getVsTlsFingerprint, signVsCookie, verifyVsCookie } from "./vsChallenge.js";
import { ipToNumber } from "./musicChallenges.js";
import { buildInlineWasmClientScript, createWasmChallengeSession, getWasmChallengeLaunch, verifyWasmProof } from "./musicWasmChallenge.js";

const logResponse = <T extends Response>(c: Context, response: T, statusCode = response.status, pathOverride?: string) => {
	recordRequestLog(c, statusCode, pathOverride);
	return response;
};

// Opportunistic playground attestation via `x-sf-l` header.
const verifyAttestationHeader = async (c: Context, headerName: string): Promise<boolean | null> => {
	let raw: string | undefined;
	try {
		raw = c.req.header(headerName);
	} catch {
		return null;
	}
	if (!raw) return null;
	try {
		const parts = raw.split(".");
		if (parts.length !== 3) return false;
		const [tStr, n, sig] = parts;
		if (!/^\d{10,15}$/.test(tStr)) return false;
		if (!/^[0-9a-fA-F]{8,64}$/.test(n)) return false;
		if (!/^[0-9a-fA-F]{64}$/.test(sig)) return false;
		const t = Number(tStr);
		if (!Number.isFinite(t)) return false;
		if (Math.abs(Date.now() - t) > 5 * 60 * 1000) return false;
		const url = new URL(c.req.url);
		const sigBytes = Buffer.from(sig, "hex");
		if (sigBytes.length !== 32) return false;
		const matches = (msg: string) => {
			const a = new Bun.CryptoHasher("sha256", String(autoGenBuild)).update(msg, "utf8").digest();
			return a.length === sigBytes.length && crypto.timingSafeEqual(a, sigBytes);
		};
		if (matches(`GET\n${url.pathname}${url.search}\n${tStr}.${n}`)) return true;
		const stripped = new URL(c.req.url);
		stripped.searchParams.delete("hs");
		stripped.searchParams.delete("ts");
		if (stripped.search !== url.search && matches(`GET\n${stripped.pathname}${stripped.search}\n${tStr}.${n}`)) return true;
		return false;
	} catch {
		return false;
	}
};

export const verifySfL = async (c: Context): Promise<boolean | null> => verifyAttestationHeader(c, "x-sf-l");
export const verifyEagleL = async (c: Context): Promise<boolean | null> => verifyAttestationHeader(c, "x-eagle-l");
export const verifyPlaygroundAttestation = async (c: Context): Promise<boolean> => {
	const eagle = await verifyEagleL(c);
	if (eagle !== null) return eagle;
	return (await verifySfL(c)) !== false;
};
// --- Shared Resource Infrastructure -----------------------------------------

const SHARE_DENY_PREFIXES = ["/music", "/tools/db", "/tools/chat", "/tools/discord"];
const SHARE_KEY_IGNORE = new Set(["_", "nocache", "cb"]);

type ShareEntry = {
	key: string;
	promise: Promise<any>;
	resolve?: (v: any) => void;
	reject?: (e: any) => void;
};
const shareInflight = new Map<string, ShareEntry>();

const sharePathAllowed = (pathname: string): boolean => {
	const routeBase = buildId ? `/${buildId}` : "";
	const p = routeBase && pathname.startsWith(routeBase + "/") ? pathname.slice(routeBase.length) : pathname;
	return !SHARE_DENY_PREFIXES.some((pre) => p === pre || p.startsWith(pre + "/") || p.startsWith(pre + "?"));
};

const dispatchShareKey = (c: Context, useGzip: boolean): string => {
	const url = new URL(c.req.url);
	const params: string[] = [];
	url.searchParams.forEach((v, k) => {
		if (v !== "" && !SHARE_KEY_IGNORE.has(k)) params.push(`${k}=${v}`);
	});
	params.sort();
	const routeBase = buildId ? `/${buildId}` : "";
	const pathname = routeBase && url.pathname.startsWith(routeBase + "/") ? url.pathname.slice(routeBase.length) : url.pathname;
	return `${pathname}?${params.join("&")}|${useGzip ? "gz" : "raw"}`;
};

type BlobShareEntry = {
	key: string;
	chunks: Uint8Array[];
	bytes: number;
	done: boolean;
	failed: boolean;
	refs: number;
	waiters: Array<() => void>;
};

const BLOB_SHARE_MAX_BYTES = 32 * 1024 * 1024;
const blobShares = new Map<string, BlobShareEntry>();

const blobShareNotify = (e: BlobShareEntry) => {
	const waiters = e.waiters;
	e.waiters = [];
	for (const w of waiters) w();
};

const blobShareAppend = (e: BlobShareEntry, chunk: Uint8Array) => {
	if (e.failed || e.done) return;
	if (e.bytes + chunk.byteLength > BLOB_SHARE_MAX_BYTES) {
		e.failed = true;
		e.chunks.length = 0;
		e.bytes = 0;
		blobShareNotify(e);
		return;
	}
	e.chunks.push(chunk);
	e.bytes += chunk.byteLength;
	blobShareNotify(e);
};

const blobShareFinish = (e: BlobShareEntry, failed: boolean) => {
	e.done = true;
	if (failed) e.failed = true;
	blobShareNotify(e);
	if (e.refs <= 0) blobShares.delete(e.key);
};

const blobShareRelease = (e: BlobShareEntry) => {
	e.refs--;
	if (e.done && e.refs <= 0) blobShares.delete(e.key);
};

let _failingImage: Buffer | null = null;
export const getFailingImage = async (): Promise<Buffer> => {
	if (!_failingImage) {
		_failingImage = await readFile(path.join(__dirname, "..", "public", "failingimage.png"));
	}
	return _failingImage;
};

// WASM wait page: blank document, only the solver scripts run.
const getWasmWaitPage = async (): Promise<string> => readFile(path.join(__dirname, "..", "html", "wasmWait.html"), "utf-8");

// Returns the "generation failed" image with the error reason in X-Message.
export const aiImageFailure = async (message: string): Promise<Response> => {
	const buf = await getFailingImage();
	return new Response(buf, {
		status: 200,
		headers: { "Content-Type": "image/png", "x-message": message },
	});
};

export const blobDispatch = async (c: Context, body: any, headers?: any, options?: { share?: boolean | string; verifySfL?: boolean; logPath?: string }) => {
	try {
		if (c.req.method !== "GET") return logResponse(c, c.text("", 200));
	} catch {
		return logResponse(c, c.text("", 200));
	}

	if (options?.verifySfL !== false && !(await verifyPlaygroundAttestation(c))) return logResponse(c, c.text("Forbidden", 403));

	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;

	c.header("X-Enc-Route", "v5");

	const type = headers?.get ? headers.get("content-type") : headers?.["content-type"];
	const filtype1 = type?.split("/")?.[0];
	const defaultExtensions: Record<string, string> = {
		video: "mp4",
		image: "png",
		audio: "mp3",
		text: "plain",
		application: "octet-stream",
	};
	const subtype = type?.split("/")?.[1]?.split(";")?.[0];
	const filtype2 = subtype === "*" ? defaultExtensions[filtype1] || null : subtype;
	const contentType = filtype2 ? `${filtype1}/${filtype2}` : type || "application/octet-stream";

	c.header("Content-Type", contentType);
	c.header("Cache-Control", "public, max-age=3600, s-maxage=3600, must-revalidate, no-transform");

	let shareKey: string | null = null;
	if (options?.share !== false) {
		if (typeof options?.share === "string") shareKey = options.share;
		else if (sharePathAllowed(new URL(c.req.url).pathname)) {
			const url = new URL(c.req.url);
			const params: string[] = [];
			url.searchParams.forEach((v, k) => {
				if (v !== "" && !SHARE_KEY_IGNORE.has(k)) params.push(`${k}=${v}`);
			});
			params.sort();
			const routeBase = buildId ? `/${buildId}` : "";
			const pathname = routeBase && url.pathname.startsWith(routeBase + "/") ? url.pathname.slice(routeBase.length) : url.pathname;
			shareKey = `${pathname}?${params.join("&")}|blob`;
		}
	}

	let blobEntry: BlobShareEntry | null = null;
	let blobIsFollower = false;
	if (shareKey) {
		const existing = blobShares.get(shareKey);
		if (existing) {
			blobEntry = existing;
			existing.refs++;
			blobIsFollower = true;
			c.header("X-Share", "follower");
		} else {
			blobEntry = {
				key: shareKey,
				chunks: [],
				bytes: 0,
				done: false,
				failed: false,
				refs: 0,
				waiters: [],
			};
			blobShares.set(shareKey, blobEntry);
			blobIsFollower = false;
			c.header("X-Share", "leader");
		}
	}

	return logResponse(
		c,
		stream(c, async (s) => {
			s.onAbort(() => {
				return;
			});

			if (c.req.raw.signal.aborted) return;

			const entry = blobEntry;
			const isFollower = blobIsFollower;

			await s.write(new Uint8Array());

			if (c.req.raw.signal.aborted) {
				if (entry) {
					if (isFollower) blobShareRelease(entry);
					else blobShareFinish(entry, true);
				}
				return;
			}

			try {
				if (isFollower && entry) {
					let cursor = 0;
					let fallback = false;
					while (true) {
						while (cursor < entry.chunks.length) {
							if (c.req.raw.signal.aborted) break;
							await s.write(entry.chunks[cursor++]);
						}
						if (c.req.raw.signal.aborted) break;
						if (entry.failed) {
							fallback = cursor === 0;
							break;
						}
						if (entry.done) break;
						await new Promise<void>((resolve) => entry!.waiters.push(resolve));
					}

					if (c.req.raw.signal.aborted) return;

					if (fallback) {
						let resolvedBody = typeof body === "function" ? body() : body;
						if (resolvedBody instanceof Promise) resolvedBody = await resolvedBody;
						if (c.req.raw.signal.aborted) return;
						if (resolvedBody?.ok === false) {
							console.error(`blobDispatch: Upstream returned status ${resolvedBody.status}`);
							return;
						}
						const dataToPipe = resolvedBody?.body || resolvedBody;
						if (dataToPipe) {
							if (dataToPipe.getReader || dataToPipe.pipeTo) {
								await s.pipe(dataToPipe);
							} else if (dataToPipe.pipe) {
								const { Readable } = await import("stream");
								await s.pipe(Readable.toWeb(dataToPipe));
							} else {
								await s.write(dataToPipe);
							}
						}
					}
				} else if (entry) {
					let resolvedBody = typeof body === "function" ? body() : body;
					if (resolvedBody instanceof Promise) resolvedBody = await resolvedBody;

					if (c.req.raw.signal.aborted) {
						blobShareFinish(entry, false);
						return;
					}

					if (resolvedBody?.ok === false) {
						console.error(`blobDispatch: Upstream returned status ${resolvedBody.status}`);
						blobShareFinish(entry, true);
						return;
					}

					const dataToPipe = resolvedBody?.body || resolvedBody;
					if (dataToPipe) {
						if (dataToPipe.getReader || dataToPipe.pipeTo) {
							const reader = dataToPipe.getReader();
							while (true) {
								const { done, value } = await reader.read();
								if (done) break;
								if (!value) continue;
								const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
								blobShareAppend(entry, chunk);
								if (!c.req.raw.signal.aborted) {
									try {
										await s.write(chunk);
									} catch {}
								}
								if (c.req.raw.signal.aborted && entry.refs <= 0) {
									try {
										await reader.cancel();
									} catch {}
									break;
								}
							}
						} else if (dataToPipe.pipe) {
							const { Readable } = await import("stream");
							const webStream = Readable.toWeb(dataToPipe);
							const reader = webStream.getReader();
							while (true) {
								const { done, value } = await reader.read();
								if (done) break;
								if (!value) continue;
								const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
								blobShareAppend(entry, chunk);
								if (!c.req.raw.signal.aborted) {
									try {
										await s.write(chunk);
									} catch {}
								}
								if (c.req.raw.signal.aborted && entry.refs <= 0) {
									try {
										await reader.cancel();
									} catch {}
									break;
								}
							}
						} else {
							const chunk = dataToPipe instanceof Uint8Array ? dataToPipe : new Uint8Array(dataToPipe);
							blobShareAppend(entry, chunk);
							if (!c.req.raw.signal.aborted) {
								try {
									await s.write(chunk);
								} catch {}
							}
						}
					}
					blobShareFinish(entry, false);
				} else {
					let resolvedBody = typeof body === "function" ? body() : body;
					if (resolvedBody instanceof Promise) resolvedBody = await resolvedBody;

					if (c.req.raw.signal.aborted) return;

					if (resolvedBody?.ok === false) {
						console.error(`blobDispatch: Upstream returned status ${resolvedBody.status}`);
						return;
					}

					const dataToPipe = resolvedBody?.body || resolvedBody;
					if (dataToPipe) {
						if (dataToPipe.getReader || dataToPipe.pipeTo) {
							await s.pipe(dataToPipe);
						} else if (dataToPipe.pipe) {
							const { Readable } = await import("stream");
							await s.pipe(Readable.toWeb(dataToPipe));
						} else {
							await s.write(dataToPipe);
						}
					}
				}
			} catch (err) {
				if (entry && !isFollower) blobShareFinish(entry, true);
			} finally {
				if (entry) {
					if (isFollower) blobShareRelease(entry);
					else if (!entry.done) blobShareFinish(entry, true);
				}
			}
		}),
		200,
		options?.logPath,
	);
};
// Rate limiting config and state
const MAX_REQUESTS_PER_SECOND = maxLimitRequestsPerSec;
let requestCount = 0;
const queue: (() => void)[] = [];

setInterval(() => {
	requestCount = 0;
	while (queue.length > 0 && requestCount < MAX_REQUESTS_PER_SECOND) {
		const resolve = queue.shift();
		if (resolve) {
			resolve();
			requestCount++;
		}
	}
}, 1000);

export async function rateLimit(): Promise<void> {
	if (requestCount >= MAX_REQUESTS_PER_SECOND) {
		await new Promise<void>((resolve) => {
			queue.push(resolve);
		});
	}
	requestCount++;
}

export const applyVsChallenge = async (c: Context): Promise<Response | null> => {
	const vsUa = c.req.header("user-agent") ?? "";
	const vsMozilla = vsUa.startsWith("Mozilla/5.0");
	if (!isWafChallengeActive(c.req.header("host")) || !vsMozilla || (await verifyVsCookie(c))) return null;

	const proofCookie = getCookie(c, "xwp");
	if (proofCookie) {
		const parts = proofCookie.split(".");
		if (parts.length === 6) {
			const [pid, psid, pproof, pcounter, pagg, pcanvas] = parts;
			const pip = String(ipToNumber(c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || "127.0.0.1"));
			const ok = verifyWasmProof({
				id: pid,
				sid: psid,
				ua: vsUa,
				ip: pip,
				canvas: pcanvas,
				proof: pproof,
				counter: pcounter,
				agg: pagg,
			});
			if (ok) {
				try {
					const xfCookie = await signVsCookie(vsUa, getVsTlsFingerprint(c), { path: c.req.path });
					c.header("Set-Cookie", `${VS_COOKIE}=${xfCookie}; Path=/; SameSite=Lax; Max-Age=${VS_COOKIE_MAX_AGE}`);
				} catch {}
				c.header("Set-Cookie", "xwp=; Path=/; Max-Age=0", { append: true });
				return null;
			}
		}
		c.header("Set-Cookie", "xwp=; Path=/; Max-Age=0", { append: true });
	}

	const vsSite = c.req.header("sec-fetch-site");
	const vsMode = c.req.header("sec-fetch-mode");
	const vsDest = c.req.header("sec-fetch-dest");
	const vsFullSet = vsSite !== undefined && vsMode !== undefined && vsDest !== undefined;
	const vsPartialSet = !vsFullSet && (vsSite !== undefined || vsMode !== undefined || vsDest !== undefined);

	if (vsMode === "navigate") {
		c.header("Cache-Control", "no-store, no-transform");
		const epId = crypto.randomBytes(12).toString("base64url");
		const epSid = crypto.randomBytes(18).toString("base64url");
		const epIp = String(ipToNumber(c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || "127.0.0.1"));
		createWasmChallengeSession(epId, epSid, epIp, vsUa);
		const launch = getWasmChallengeLaunch(epId, epSid);
		if (!launch) return c.text("", 412);
		const page = (await getWasmWaitPage()).replace(/\{\s*\{\s*INLINE_CLIENT\s*;?\s*\}\s*\}/g, () =>
			buildInlineWasmClientScript(
				{
					i: epId,
					s: epSid,
					p: launch.programB64,
					n: launch.nonce,
					ip: launch.ip,
					m: "enforce",
					u: "/endpoint-verify/token",
					a: "reload",
				},
				launch.spec,
			),
		);
		return c.html(page, 403);
	}
	if (vsPartialSet) {
		c.header("Cache-Control", "no-store, no-transform");
		return c.text("", 412);
	}
	return null;
};

// Tier 1 search params: parse/clamp ?limit= (undefined = no slicing).
export const parseSearchLimit = (raw: string | undefined, max = 100): number | undefined => {
	if (raw === undefined || raw === "") return undefined;
	const n = parseInt(raw, 10);
	if (Number.isNaN(n)) return undefined;
	return Math.min(max, Math.max(1, n));
};

// 1-based page number for booru-style upstream pagination (default 1).
export const parseSearchPage = (raw: string | undefined): number => {
	const n = parseInt(raw || "", 10);
	if (Number.isNaN(n) || n < 1) return 1;
	return Math.min(n, 1000);
};

export interface SearchPostOptions {
	limit?: number;
	sortValue?: (item: any) => number;
	filter?: (item: any) => boolean;
}

// Applies filter -> sort (desc by sortValue) -> limit slice to whichever
// array shape the search function returned: root array, { data: [] },
// { data: { items: [] } }, { items: [] }, or grouped { data: [{ data: [] }] }.
export const postProcessSearchResult = (result: any, opts: SearchPostOptions): any => {
	if (!result || typeof result !== "object") return result;
	const applyToArray = (arr: any[]): any[] => {
		// Grouped shapes (booru tags): { title, data: [] } or { title, posts: [] } — slice inside each group.
		const innerKeyOf = (el: any): string | null => (Array.isArray(el?.data) ? "data" : Array.isArray(el?.posts) ? "posts" : null);
		if (arr.length && arr.every((el) => el && typeof el === "object" && innerKeyOf(el))) {
			return arr.map((el) => {
				const key = innerKeyOf(el)!;
				return { ...el, [key]: applyToArray(el[key]) };
			});
		}
		let out = arr;
		if (opts.filter) out = out.filter(opts.filter);
		if (opts.sortValue) out = [...out].sort((a, b) => opts.sortValue!(b) - opts.sortValue!(a));
		if (opts.limit !== undefined) out = out.slice(0, opts.limit);
		return out;
	};
	if (Array.isArray(result)) return applyToArray(result);
	if (Array.isArray(result.data)) return { ...result, data: applyToArray(result.data) };
	if (Array.isArray(result.data?.data)) return { ...result, data: { ...result.data, data: applyToArray(result.data.data) } };
	if (Array.isArray(result.data?.items)) return { ...result, data: { ...result.data, items: applyToArray(result.data.items) } };
	if (Array.isArray(result.items)) return { ...result, items: applyToArray(result.items) };
	return result;
};

export const dispatch = async (c: Context, promiseFactory: any, options?: { share?: boolean | string }) => {
	const ua = c.req.header("user-agent") || "";
	const fetchmode = c.req.header("sec-fetch-mode") || "";
	if (ua.toLowerCase().includes("bot")) {
		return c.text("", 403);
	}

	if (!(await verifyPlaygroundAttestation(c))) return logResponse(c, c.text("Forbidden. Please refresh this page", 403));

	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;

	try {
		if (c.req.method !== "GET") return logResponse(c, c.text("", 200));
	} catch {
		return logResponse(c, c.text("", 200));
	}

	const requrl = new URL(c.req.url);

	const acceptEncoding = c.req.header("accept-encoding") || "";
	let useGzip = acceptEncoding.includes("gzip");
	c.header("Content-Type", "application/json");
	if (c.req.query(autoGenBuildPara) !== undefined || c.req.header("x-sz-token") !== undefined) {
		if ((c.req.query(autoGenBuildPara) === autoGenBuild || c.req.header("x-sz-token") === autoGenBuild) && fetchmode === "same-origin") {
			c.header("Content-Encoding", "n");
			c.header("Content-Type", "image/x-icon");
			useGzip = true;
		} else if (fetchmode !== "same-origin" && !isLocalRequest(c.req.header("host"))) {
			return logResponse(c, c.text("", 412));
		}
	} else if (useGzip) c.header("Content-Encoding", "gzip");
	const cacheDirectives = ["public"];
	if (requrl.pathname?.startsWith("/tools/discord/") || requrl.pathname?.startsWith("/tools/db/") || requrl.pathname?.startsWith("/tools/chat/")) {
		cacheDirectives.push("max-age=0");
	} else {
		cacheDirectives.push("max-age=30");
	}
	cacheDirectives.push("must-revalidate");
	cacheDirectives.push("no-transform");
	c.header("Cache-Control", cacheDirectives.join(", "));
	c.header("X-Enc-Route", "v6");
	let shareKey: string | null = null;
	if (options?.share !== false) {
		if (typeof options?.share === "string") shareKey = options.share;
		else if (sharePathAllowed(requrl.pathname)) shareKey = dispatchShareKey(c, useGzip);
	}

	await rateLimit();

	// Synchronous shared-entry creation (atomic across concurrent requests)
	let shareEntry: ShareEntry | null = null;
	let shareRole: "leader" | "follower" | null = null;
	if (shareKey) {
		const existing = shareInflight.get(shareKey);
		if (existing) {
			shareEntry = existing;
			shareRole = "follower";
		} else {
			shareRole = "leader";
			const deferred: ShareEntry = {
				key: shareKey,
				promise: null as any,
				resolve: undefined,
				reject: undefined,
			};
			deferred.promise = new Promise<any>((res, rej) => {
				deferred.resolve = res;
				deferred.reject = rej;
			});
			shareInflight.set(shareKey, deferred);
			shareEntry = deferred;
		}
	}
	if (shareRole) c.header("X-Share", shareRole);

	return logResponse(
		c,
		stream(c, async (stream) => {
			stream.onAbort(() => {
				return;
			});

			// Followers with an already-aborted client skip; leaders still run to serve followers.
			if (c.req.raw.signal.aborted && shareRole !== "leader") return;

			if (useGzip) {
				if (shareRole === "follower") {
					await stream.write("");
				}
			} else {
				await stream.write("");
			}

			if (c.req.raw.signal.aborted && shareRole !== "leader") return;

			const produce = async (): Promise<Buffer | string> => {
				if (useGzip) {
					const gzip = zlib.createGzip({ level: 9 });
					const chunks: Buffer[] = [];
					const headerChunk: Buffer = await new Promise((resolve) => {
						gzip.once("data", resolve);
						gzip.flush(zlib.constants.Z_SYNC_FLUSH);
					});
					chunks.push(headerChunk);
					if (!c.req.raw.signal.aborted) {
						try {
							await stream.write(headerChunk);
						} catch {}
					}
					const data = await Promise.resolve()
						.then(() => (typeof promiseFactory === "function" ? promiseFactory() : promiseFactory))
						.catch((err) => {
							console.error("Promise error:", err);
							return null;
						});
					let payload: string;
					if (!data) {
						payload = "null";
					} else if (typeof data === "object") {
						payload = JSON.stringify(data);
					} else {
						payload = String(data);
					}
					await new Promise<void>((resolve, reject) => {
						gzip.on("data", (chunk: Buffer) => {
							chunks.push(chunk);
							if (!c.req.raw.signal.aborted) {
								stream.write(chunk).catch(() => {});
							}
						});
						gzip.on("end", resolve);
						gzip.on("error", reject);
						gzip.end(Buffer.from(payload));
					});
					return Buffer.concat(chunks);
				}
				const data = await Promise.resolve()
					.then(() => (typeof promiseFactory === "function" ? promiseFactory() : promiseFactory))
					.catch((err) => {
						console.error("Promise error:", err);
						return null;
					});
				let payload: string;
				if (!data) {
					payload = "null";
				} else if (typeof data === "object") {
					payload = JSON.stringify(data);
				} else {
					payload = String(data);
				}
				if (!c.req.raw.signal.aborted) {
					try {
						await stream.write(payload);
					} catch {}
				}
				return payload;
			};

			let encoded: Buffer | string | undefined;
			if (shareKey && shareEntry) {
				if (shareRole === "leader") {
					try {
						const v = await produce();
						shareEntry.resolve!(v);
						if (shareInflight.get(shareKey) === shareEntry) shareInflight.delete(shareKey);
						encoded = v;
					} catch (e) {
						shareEntry.reject!(e);
						if (shareInflight.get(shareKey) === shareEntry) shareInflight.delete(shareKey);
						console.error("Promise error:", e);
						encoded = undefined;
					}
				} else {
					try {
						encoded = await shareEntry.promise;
					} catch (e) {
						console.error("Promise error:", e);
						encoded = undefined;
					}
				}
			} else {
				encoded = await produce();
			}

			if (c.req.raw.signal.aborted) return;

			if (encoded != null) {
				// Follower: write the full buffered stream (leader already streamed its own).
				if (shareRole === "follower") {
					await stream.write(encoded);
				}
			}
		}),
	);
};

export const processImage = async (c: Context, url?: string) => {
	if (!url) return undefined;
	if (!url.startsWith("http")) return undefined;

	let checkurl: URL;
	try {
		checkurl = new URL(url);
	} catch {
		return undefined;
	}
	if (checkurl.host === c.req.header("host")) return "";

	try {
		const res = await fetch(url, { headers: commonHeaders });
		if (!res.ok) return "";
		const contentType = res.headers.get("content-type");
		if (!contentType?.startsWith("image/") && !contentType?.startsWith("video/")) return "";
		const arrayBuffer = await res.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
		return `data:${contentType};base64,${buffer.toString("base64")}`;
	} catch (e) {
		return "";
	}
};
