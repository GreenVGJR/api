import crypto from "crypto";
import { Session as HttpcloakSession, Preset as HttpcloakPreset } from "httpcloak";

export interface FastlyChallengeOptions {
	origin: string;
	userAgent: string;
	warmupPath?: string;
	triggerPath?: string;
	cookie?: string;
	maxRounds?: number;
}

export interface FastlyChallengeResult {
	ok: boolean;
	stage: string;
	cookies: string;
	status?: number;
	round?: number;
	error?: string;
}

const POW_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const toJar = (cookieString: string): Map<string, string> => {
	const jar = new Map<string, string>();
	for (const pair of String(cookieString || "").split(";")) {
		const eq = pair.indexOf("=");
		if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
	}
	return jar;
};

const jarHeader = (jar: Map<string, string>): string => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");

const mergeCookieList = (list: string[], jar: Map<string, string>): void => {
	for (const sc of list) {
		const pair = String(sc).split(";")[0] || "";
		const eq = pair.indexOf("=");
		if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
	}
};

const mergeSetCookies = (res: Response, jar: Map<string, string>): void => {
	let list: string[] = [];
	try {
		const headers: any = res.headers;
		if (typeof headers?.getSetCookie === "function") list = headers.getSetCookie() || [];
	} catch {}
	if (!list.length) {
		const raw = res.headers.get("set-cookie");
		if (raw) list = [raw];
	}
	mergeCookieList(list, jar);
};

const readCloakText = (res: any): string => {
	if (typeof res?.text === "string") return res.text;
	const b = res?.body ?? res?.data ?? "";
	return Buffer.isBuffer(b) ? b.toString("utf8") : b instanceof Uint8Array ? new TextDecoder().decode(b) : String(b ?? "");
};

// ForgeH2/httpcloak requests for the challenge setup pages (same split as amc generateAuth).
const cloakFetch = async (method: "GET" | "HEAD", url: string, headers: Record<string, string>): Promise<{ status: number; text: string; setCookies: string[] }> => {
	const session = new HttpcloakSession({
		preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
		httpVersion: "h2",
		timeout: 30,
	});
	try {
		const res: any = method === "HEAD" ? await session.head(url, { headers }) : await session.get(url, { headers });
		const text = readCloakText(res);
		const setCookies: string[] = [];
		if (Array.isArray(res?.cookies)) {
			for (const c of res.cookies) {
				if (c?.name) setCookies.push(`${c.name}=${c.value}`);
			}
		}
		if (!setCookies.length) {
			const raw = res?.headers?.["set-cookie"] ?? res?.headers?.["Set-Cookie"];
			if (Array.isArray(raw)) setCookies.push(...raw);
			else if (raw) setCookies.push(raw);
		}
		return { status: res?.statusCode ?? res?.status ?? 0, text, setCookies };
	} finally {
		try {
			session.close();
		} catch {}
	}
};

const solvePow = (data: any) => {
	if (!data?.base || !data?.hash) return null;
	for (let i = 0; i < POW_CHARS.length; i++) {
		for (let l = 0; l < POW_CHARS.length; l++) {
			const answer = POW_CHARS.charAt(i) + POW_CHARS.charAt(l);
			const digest = crypto
				.createHash("sha256")
				.update(String(data.base) + answer)
				.digest("hex");
			if (digest === data.hash)
				return {
					ty: "pow",
					base: data.base,
					answer,
					hmac: data.hmac,
					expires: data.expires,
				};
		}
	}
	return null;
};

const buildClientMetrics = (ua: string) => {
	const isFirefox = /\bFirefox\//.test(ua);
	const isWindows = /Windows/.test(ua);
	const signals = {
		rtt: isFirefox ? { error: "BotdError: navigator.connection is undefined" } : { value: 50 },
		android: false,
		browserKind: isFirefox ? "firefox" : "chrome",
		browserEngineKind: isFirefox ? "gecko" : "blink",
		documentFocus: true,
		userAgent: ua,
		appVersion: isWindows ? "5.0 (Windows)" : "5.0 (X11)",
		windowSize: {
			outerWidth: 1536,
			outerHeight: 836,
			innerWidth: 1135,
			innerHeight: 740,
		},
		pdfViewerEnabled: true,
		pluginsLength: 5,
		pluginsArray: true,
		productSub: "20100101",
		windowExternal: "[object External]",
		mimeTypesConsistent: true,
		evalLength: 37,
		webGL: {
			vendor: "Mozilla",
			renderer: "Radeon HD 3200 Graphics, or similar",
		},
		webDriver: false,
		languages: { value: ["en-US", "en-US", "en"] },
		documentElementKeys: ["lang"],
		functionBind: "function bind() {\n    [native code]\n}",
		distinctiveProps: {
			awesomium: false,
			cef: false,
			cefsharp: false,
			coachjs: false,
			fminer: false,
			geb: false,
			nightmarejs: false,
			phantomas: false,
			phantomjs: false,
			playwright: false,
			rhino: false,
			selenium: false,
			sequentum: false,
			slimerjs: false,
			webdriverio: false,
			webdriver: false,
			headless_chrome: false,
		},
		iframeSrcdoc: { value: { hasSelfGet: false } },
		notificationPermissions: { value: false },
		webglMath: {
			available: true,
			claimsHardware: true,
			vendorFamily: "amd",
			mathProbed: true,
			sampleMatches: { swiftshader: [0, 1, 0, 0], llvmpipe: [2, 0, 1, 0] },
			renderProbed: true,
			renderMatch: null,
		},
	};
	const detectorResults: Record<string, string> = {};
	for (const k of ["detectAppVersion", "detectDocumentAttributes", "detectErrorTrace", "detectEvalLengthInconsistency", "detectFunctionBind", "detectLanguagesLengthInconsistency", "detectPluginsArray", "detectPluginsLengthInconsistency", "detectProcess", "detectPuppeteerStealth", "detectSpoofedGpuMath", "detectUserAgent", "detectWebDriver", "detectWebGL", "detectWindowExternal", "detectWindowSize", "detectMimeTypesConsistent", "detectProductSub", "detectDistinctiveProperties", "detectSpoofedDevice"]) detectorResults[k] = "";
	return {
		ty: "clientmetrics",
		webdriver: false,
		bot_detection_result: { bot_detected: false, bot_kind: null },
		browser_metrics: {
			client_data: JSON.stringify(signals),
			error_trace: null,
		},
		evidence: { datacenter_vgpu: false },
		detector_results: detectorResults,
		v: 2,
	};
};

const parseInit = (scriptTxt: string): { challenges: any[]; token: string } | null => {
	const initIdx = scriptTxt.lastIndexOf("init([");
	if (initIdx < 0) return null;
	// Slice right after "init([" and scan for the matching closing bracket of the challenges array.
	const after = scriptTxt.slice(initIdx + 6);
	let depth = 1;
	let inStr = false;
	let esc = false;
	let end = -1;
	for (let i = 0; i < after.length; i++) {
		const ch = after[i];
		if (inStr) {
			if (esc) esc = false;
			else if (ch === "\\") esc = true;
			else if (ch === '"') inStr = false;
			continue;
		}
		if (ch === '"') inStr = true;
		else if (ch === "[") depth++;
		else if (ch === "]") {
			depth--;
			if (depth === 0) {
				end = i;
				break;
			}
		}
	}
	if (end < 0) return null;
	let challenges: any[] = [];
	try {
		challenges = JSON.parse("[" + after.slice(0, end) + "]");
	} catch {
		challenges = [{ ty: "pat", data: {} }];
	}
	const rest = after.slice(end + 1);
	const tokenMatch = rest.match(/"((?:[^"\\]|\\.)*)"/);
	return { challenges, token: tokenMatch ? tokenMatch[1] : "" };
};

export const solveFastlyChallenge = async (opts: FastlyChallengeOptions): Promise<FastlyChallengeResult> => {
	const origin = opts.origin.replace(/\/+$/, "");
	const ua = opts.userAgent;
	const warmupPath = opts.warmupPath ?? "/pro";
	const triggerPath = opts.triggerPath ?? "/join";
	const triggerUrl = origin + triggerPath;
	const jar = toJar(opts.cookie || "");
	const baseHeaders = (extra: Record<string, string> = {}): Record<string, string> => ({
		"User-Agent": ua,
		"Accept-Language": "en-US,en;q=0.9",
		Cookie: jarHeader(jar),
		...extra,
	});

	try {
		// Warmup request seeds the initial cookies (e.g. lpfrmo / lfmanon on last.fm).
		try {
			const head = await cloakFetch("HEAD", origin + warmupPath, {
				"User-Agent": ua,
				"Accept-Encoding": "gzip, deflate, br",
				Accept: "text/html, */*",
			});
			mergeCookieList(head.setCookies, jar);
		} catch {}

		const pageRes = await cloakFetch(
			"GET",
			triggerUrl,
			baseHeaders({
				"Accept-Encoding": "gzip, deflate, br",
				Accept: "text/html, application/xhtml+xml, application/xml;q=0.9,*/*;q=0.8",
				"Sec-Fetch-Dest": "document",
				"Sec-Fetch-Mode": "navigate",
				"Sec-Fetch-Site": "none",
				"Sec-Fetch-User": "?1",
			}),
		);
		const body = pageRes.text;
		mergeCookieList(pageRes.setCookies, jar);
		const chId = body.match(/\/_fs-ch-([^/]+)\//)?.[1] || "";
		const hasSolvedCookie = () => [...jar.keys()].some((k) => k.startsWith("_fs_ch_cp") || k.startsWith("_fs_cd_cp"));
		if (!chId) {
			if (hasSolvedCookie()) return { ok: true, stage: "already-solved", cookies: jarHeader(jar) };
			return { ok: false, stage: "no-challenge-id", cookies: jarHeader(jar) };
		}

		const basePath = `/_fs-ch-${chId}`;
		const scriptRes = await cloakFetch(
			"GET",
			`${origin}${basePath}/script.js?reload=true`,
			baseHeaders({
				Accept: "*/*",
				"Accept-Encoding": "gzip, deflate, br",
				Referer: triggerUrl,
				"Sec-Fetch-Dest": "script",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Site": "same-origin",
			}),
		);
		const scriptTxt = scriptRes.text;
		mergeCookieList(scriptRes.setCookies, jar);
		const parsed = parseInit(scriptTxt);
		if (!parsed) return { ok: false, stage: "no-init", cookies: jarHeader(jar) };

		let challenges = parsed.challenges;
		let token = parsed.token;
		const maxRounds = opts.maxRounds ?? 3;
		let lastStatus = 0;

		// Same as amc: the inner solver uses plain fetch for /pat and /fst-post-back.
		const solveEntry = async (ch: any) => {
			if (ch?.ty === "pow") return solvePow(ch.data);
			if (ch?.ty === "clientmetrics") return buildClientMetrics(ua);
			if (ch?.ty === "pat") {
				const r = await fetch(`${origin}${basePath}/pat?token=${encodeURIComponent(token)}`, {
					method: "POST",
					headers: baseHeaders({
						accept: "text/plain",
						"content-type": "application/json",
						Origin: origin,
						Referer: triggerUrl,
						"Sec-Fetch-Dest": "empty",
						"Sec-Fetch-Mode": "cors",
						"Sec-Fetch-Site": "same-origin",
					}),
				});
				mergeSetCookies(r, jar);
				const j: any = r.status === 200 ? await r.json().catch(() => ({})) : {};
				return { ty: "pat", auth: j?.auth || "" };
			}
			return null;
		};

		for (let round = 0; round < maxRounds; round++) {
			const data: any[] = [];
			for (const ch of challenges) {
				const entry = await solveEntry(ch);
				if (entry) data.push(entry);
			}
			const postRes = await fetch(`${origin}${basePath}/fst-post-back`, {
				method: "POST",
				headers: baseHeaders({
					accept: "application/json",
					"content-type": "application/json",
					Origin: origin,
					Referer: triggerUrl,
					"Sec-Fetch-Dest": "empty",
					"Sec-Fetch-Mode": "cors",
					"Sec-Fetch-Site": "same-origin",
					"Sec-GPC": "1",
				}),
				body: JSON.stringify({ token, data }),
			});
			mergeSetCookies(postRes, jar);
			lastStatus = postRes.status;
			const j: any = await postRes.json().catch(() => null);
			if (postRes.status === 200 && j && j.status === "success") {
				return {
					ok: true,
					stage: "success",
					round,
					status: postRes.status,
					cookies: jarHeader(jar),
				};
			}
			if (j && Array.isArray(j.ch) && j.tok) {
				challenges = j.ch;
				token = j.tok;
				continue;
			}
			return {
				ok: false,
				stage: "fst-post-back",
				round,
				status: postRes.status,
				cookies: jarHeader(jar),
			};
		}
		return {
			ok: false,
			stage: "rounds-exhausted",
			status: lastStatus,
			cookies: jarHeader(jar),
		};
	} catch (e: any) {
		return {
			ok: false,
			stage: "error",
			error: String(e?.message || e),
			cookies: jarHeader(jar),
		};
	}
};

const fastlyCookieCache = new Map<string, { cookies: string; expiresAt: number }>();

export const getFastlyCookies = async (
	opts: FastlyChallengeOptions & {
		cacheKey?: string;
		ttlMs?: number;
		retries?: number;
		retryDelayMs?: number;
	},
): Promise<string> => {
	const key = opts.cacheKey || opts.origin;
	const now = Date.now();
	const cached = fastlyCookieCache.get(key);
	if (cached && cached.expiresAt > now && cached.cookies) return cached.cookies;
	const retries = opts.retries ?? 3;
	const retryDelayMs = opts.retryDelayMs ?? 5000;
	let lastCookies = "";
	for (let attempt = 0; attempt <= retries; attempt++) {
		const res = await solveFastlyChallenge(opts);
		lastCookies = res.cookies;
		if (res.ok && res.cookies) {
			fastlyCookieCache.set(key, {
				cookies: res.cookies,
				expiresAt: Date.now() + (opts.ttlMs ?? 30 * 60 * 1000),
			});
			return res.cookies;
		}
		if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
	}
	return lastCookies;
};

export const invalidateFastlyCookies = (key: string): void => {
	fastlyCookieCache.delete(key);
};

export interface FastlyFetchOptions {
	origin: string;
	url: string;
	userAgent: string;
	headers?: Record<string, string>;
	warmupPath?: string;
	triggerPath?: string;
	cacheKey?: string;
	ttlMs?: number;
}

export const isFastlyBlockedPage = (status: number, text: string): boolean => status === 200 && (text.includes("Client Challenge") || text.includes("Temporarily unavailable"));

export const fetchWithFastlyChallenge = async (opts: FastlyFetchOptions): Promise<{ status: number; text: string } | null> => {
	const key = opts.cacheKey || opts.origin;
	let last: { status: number; text: string } | null = null;
	for (let attempt = 0; attempt < 2; attempt++) {
		const cookie = await getFastlyCookies({
			origin: opts.origin,
			userAgent: opts.userAgent,
			warmupPath: opts.warmupPath,
			triggerPath: opts.triggerPath,
			cacheKey: key,
			ttlMs: opts.ttlMs,
		});
		if (!cookie) break;
		for (let rl = 0; rl < 3; rl++) {
			try {
				const res = await fetch(opts.url, {
					headers: {
						"User-Agent": opts.userAgent,
						"Accept-Language": "en-US,en;q=0.9",
						...(opts.headers || {}),
						Cookie: cookie,
					},
				});
				const text = await res.text();
				last = { status: res.status, text };
			} catch {
				return last;
			}
			if (last.status !== 406 && !last.text.includes("Last.fm - Rate Limited")) break;
			if (rl < 2) await new Promise((resolve) => setTimeout(resolve, 1000 * (rl + 1)));
		}
		if (!last) break;
		if (!isFastlyBlockedPage(last.status, last.text)) return last;
		// A stale challenge cookie or a fresh challenge wall - drop the cache and solve once more.
		invalidateFastlyCookies(key);
		if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 300));
	}
	return last;
};
