import crypto from "crypto";
import vm from "node:vm";
import os from "node:os";
import { Worker } from "node:worker_threads";
import { Buffer } from "buffer";
import { createRequire } from "node:module";
import { post as httpcloakPost, Session as HttpcloakSession, Preset as HttpcloakPreset } from "httpcloak";
import { BotGuardClient, getChallenge } from "bgutils-js/botguard";
import { commonHeaders, userAgent_mobile } from "./request.js";
import { userAgentChrome } from "./types/headers.js";
import { load as rusteerioLoad } from "rusteerio";

const requireModule = createRequire(import.meta.url);
let JSDOMCtor: any;
const getJSDOM = () => (JSDOMCtor ??= requireModule("jsdom").JSDOM);

export let twitterDocument: any = null;
export let twitterTransaction: any = null;
export const twitterObj: Record<string, any> = {};

export let keytidal: string | undefined = "txNoH4kkV41MfH25";
export const keytidalopen: string = "txNoH4kkV41MfH25";
export let flickrCookies = "";
export function setKeyTidal(val: string | undefined) {
	keytidal = val;
}

/** Join raw Set-Cookie string(s) into a Cookie header value (name=value pairs only). */
export function normalizeCookies(cookies: string | string[] | undefined | null): string {
	if (!cookies) return "";
	const list = Array.isArray(cookies) ? cookies : cookies.split(",");
	return list
		.map((c: string) => c.trim().split(";")[0])
		.filter(Boolean)
		.join("; ");
}

export async function youtubeVisitorKey(): Promise<{
	visitor_data: string;
	cookie: string;
	client_version: string;
	platform_type: string;
} | null> {
	try {
		const res = await fetch("https://www.youtube.com/sw.js_data", {
			headers: commonHeaders,
		});
		const text = await res.text();
		const finaltext: any = JSON.parse(text.split("\n")?.[2] || "null");
		const visitor_data = finaltext?.[0]?.[2]?.[6];
		if (!visitor_data) return null;
		const client_version = finaltext?.[0]?.[2]?.[0]?.[0]?.[16];
		const platform_type = finaltext?.[0]?.[2]?.[0]?.[0]?.[17];
		let cookie = "";
		if (res.headers.getSetCookie) {
			cookie = normalizeCookies(res.headers.getSetCookie());
		} else {
			cookie = normalizeCookies(res.headers.get("set-cookie"));
		}
		return { visitor_data, cookie, client_version, platform_type };
	} catch (e) {
		console.error("Error fetching visitorData:", e);
		return null;
	}
}

export const googleAuthKey = async function googleAuthKey() {
	try {
		const res = await fetch(`https://cse.google.com/cse.js?hpg=1&cx=${process.env.GOOG_CX}`, {
			headers: {
				...commonHeaders,
			},
		});
		if (res.status !== 200) return undefined;
		const text = await res.text();
		const extractObject = text?.split("})(")?.[1]?.slice(0, -2);
		return JSON.parse(extractObject);
	} catch {
		return undefined;
	}
};

export const giphyKey = async function giphyKey() {
	try {
		const res = await fetch("https://giphy.com/", {
			headers: {
				...commonHeaders,
			},
		});
		const text = await res.text();
		const chunks = [...new Set([...text.matchAll(/src="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map((m) => m[1]))];
		if (!chunks.length) return undefined;
		const hits = await Promise.allSettled(
			chunks.map(async (c) => {
				const r = await fetch(`https://giphy.com${c}`, {
					headers: {
						...commonHeaders,
						Referer: "https://giphy.com/",
					},
				});
				return await r.text();
			}),
		);
		for (const h of hits) {
			if (h.status !== "fulfilled") continue;
			const m = h.value.match(/mobileApiKey:"([^"]+)"/) || h.value.match(/(?<![A-Za-z])apiKey:"([^"]+)"/);
			if (m) return m[1];
		}
		return undefined;
	} catch {
		return undefined;
	}
};

export const flickrKey = async function flickrKey() {
	try {
		const res = await fetch("https://flickr.com/photos/", {
			headers: {
				...commonHeaders,
			},
		});
		const rawCookies = typeof (res.headers as any).getSetCookie === "function" ? (res.headers as any).getSetCookie() : res.headers.get("set-cookie");
		const joinedCookies = normalizeCookies(Array.isArray(rawCookies) ? rawCookies : rawCookies ? [rawCookies] : []);
		if (joinedCookies) flickrCookies = joinedCookies;
		const text = await res.text();
		return text.split("flickr.api.site_key =")[1].split('"')[1];
	} catch {
		return undefined;
	}
};

export const soundcloudKey = async function soundcloudKey() {
	try {
		const res = await fetch("https://m.soundcloud.com", {
			method: "GET",
			headers: {
				...commonHeaders,
				"User-Agent": userAgent_mobile,
			},
		});
		const text = await res.text();
		return text.split('"clientId":"')[1].split('"')[0];
	} catch {
		return undefined;
	}
};

export const spotifyKey = async function spotifyKey(): Promise<string | undefined> {
	const decodeSecret = (bytes: number[], offset = 33, addend = 9): Buffer => Buffer.from(Array.from(bytes, (value, i) => value ^ ((i % offset) + addend)).join(""), "utf8");

	const getSpotifySecret = (): { key: Buffer; version: string } => ({
		key: decodeSecret(Array.from(',7/*F("rLJ2oxaKL^f+E1xvP@N', (c) => c.charCodeAt(0))),
		version: "61",
	});

	const getTotp = (key: Buffer): string => {
		const st = Math.floor(Date.now() / 1000);
		const counter = Math.floor(st / 30);
		const cb = Buffer.alloc(8);
		cb.writeBigUInt64BE(BigInt(counter));
		const h = Buffer.from(new Bun.CryptoHasher("sha1", key).update(cb).digest());
		const bin = h.readUInt32BE((h[h.length - 1] ?? 0) & 0xf) & 0x7fffffff;
		return String(bin % 1000000).padStart(6, "0");
	};

	const requestToken = async (key: Buffer, version: string): Promise<string | undefined> => {
		const totp = getTotp(key);
		const url = new URL("https://open.spotify.com/api/token");
		url.searchParams.append("reason", "init");
		url.searchParams.append("productType", "mobile-web-player");
		url.searchParams.append("totp", totp);
		url.searchParams.append("totpServer", totp);
		url.searchParams.append("totpVer", version);

		const res = await fetch(url.toString(), {
			method: "GET",
			headers: {
				...commonHeaders,
				...(process.env.SPOTIFY_COOKIES ? { cookie: process.env.SPOTIFY_COOKIES } : {}),
				Origin: "https://open.spotify.com/",
				Referer: "https://open.spotify.com/",
				Accept: "application/json",
			},
		});
		if (res.status !== 200) return undefined;
		const data: any = await res.json();
		return data.accessToken as string;
	};

	try {
		const { key, version } = getSpotifySecret();
		const token = await requestToken(key, version);
		if (token) return token;
	} catch {}

	try {
		const res = await fetch(`https://embed.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT`, {
			headers: {
				...commonHeaders,
				...(process.env.SPOTIFY_COOKIES ? { cookie: process.env.SPOTIFY_COOKIES } : {}),
			},
		});
		const text = await res.text();
		return text.match(/"accessToken":"([^"]+)"/)?.[1];
	} catch {
		return undefined;
	}
};

export const spotifyKeyToken = async function spotifyKeyToken() {
	const clientId = {
		web_player: "d8a5ed958d274c2e8ee717e6a4b0971d",
		mobile_web_player: "f6a40776580943a7bc5173125a1e8832",
		embeds: "ab9ad0d96a624805a7d51e8868df1f97",
	};

	const bodyhttp = {
		client_data: {
			client_version: "1.0",
			client_id: clientId.mobile_web_player,
			js_sdk_data: {},
		},
	};

	try {
		const req = await fetch(`https://clienttoken.spotify.com/v1/clienttoken`, {
			method: "POST",
			body: JSON.stringify(bodyhttp),
			headers: {
				...commonHeaders,
				...(process.env.SPOTIFY_COOKIES ? { cookie: process.env.SPOTIFY_COOKIES } : {}),
				Origin: "https://clienttoken.spotify.com",
				Accept: "application/json",
				"Content-Type": "application/json",
			},
		});

		const res: any = await req.json();
		return res.granted_token.token;
	} catch {
		return undefined;
	}
};

const CONSUMER_KEY_MACK = "audiomack-web";
const CONSUMER_SECRET_MACK = "bd8a07e9f23fbe9d808646b730f89b8e";
const STRICT_URI_RE = /[!'()*]/g;

type OAuthParamValue = string | number | boolean;

function strictEncodeURIComponent(value: OAuthParamValue): string {
	return encodeURIComponent(String(value)).replace(STRICT_URI_RE, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function buildParamString(params: Record<string, OAuthParamValue>): string {
	return Object.keys(params)
		.sort()
		.map((key) => `${strictEncodeURIComponent(key)}=${strictEncodeURIComponent(params[key] ?? "")}`)
		.join("&");
}

export const mackOauth = async function mackOauth(method: string, url: string, additionalParams: Record<string, OAuthParamValue> = {}): Promise<{ signature: string; params: Record<string, OAuthParamValue> }> {
	const params: Record<string, OAuthParamValue> = {
		...additionalParams,
		oauth_consumer_key: CONSUMER_KEY_MACK,
		oauth_nonce: crypto.randomBytes(16).toString("hex"),
		oauth_signature_method: "HMAC-SHA1",
		oauth_timestamp: Math.floor(Date.now() / 1000),
		oauth_version: "1.0",
	};

	const paramString = buildParamString(params);
	const signatureBase = `${method.toUpperCase()}&${strictEncodeURIComponent(url)}&${strictEncodeURIComponent(paramString)}`;
	const signingKey = `${strictEncodeURIComponent(CONSUMER_SECRET_MACK)}&`;
	const signature = new Bun.CryptoHasher("sha1", signingKey).update(signatureBase).digest("base64");

	return { signature, params };
};

export const tidalKeysToken = async function tidalKeysToken(_refresh: boolean = false) {
	// Default token only: mint with the built-in client id. (Embed-bundle
	// scraping removed - TIDAL no longer ships X-Tidal-Token in the bundle.)
	const mint = async (clientId: string): Promise<string | null> => {
		const rt = new URLSearchParams();
		rt.append("client_id", clientId);
		rt.append("client_secret", decodeURIComponent("dQjy0MinCEvxi1O4UmxvxWnDjt4cgHBPw8ll6nYBk98%3D"));
		rt.append("grant_type", "client_credentials");
		const rest = await fetch(`https://auth.tidal.com/v1/oauth2/token`, {
			method: "POST",
			body: rt.toString(),
			headers: {
				...commonHeaders,
				"Content-Type": "application/x-www-form-urlencoded",
			},
			signal: AbortSignal.timeout(15000),
		});
		if (!rest.ok) {
			try {
				await rest.body?.cancel();
			} catch {}
			return null;
		}
		const res: any = await rest.json().catch(() => null);
		return res?.access_token || null;
	};

	try {
		const first = await mint(keytidalopen);
		if (first) return first;
		if (keytidal && keytidal !== keytidalopen) {
			const second = await mint(keytidal);
			if (second) return second;
		}
		return undefined;
	} catch {
		return undefined;
	}
};

export const deezerKeys = async function deezerKeys() {
	try {
		const rest = await fetch("https://auth.deezer.com/login/anonymous?jo=p&rto=p", {
			headers: {
				...commonHeaders,
			},
		});
		let rest_get: any = await rest.text();
		rest_get = JSON.parse(rest_get);
		return rest_get.jwt;
	} catch {
		return undefined;
	}
};

export const imgurKey = async function imgurKey() {
	try {
		const req = await fetch("https://imgur.com", {
			headers: commonHeaders,
		});
		const res = await req.text();

		const mainAssetPath = res.split("desktop-assets/js/main")[1]?.split(">")[0];
		if (!mainAssetPath) return undefined;

		const req2 = await fetch("https://s.imgur.com/desktop-assets/js/main" + mainAssetPath, { headers: commonHeaders });
		const res2 = await req2.text();
		return res2.split('apiClientId:"')[1]?.split('"')[0];
	} catch (e) {
		console.error("Imgur Key Error:", e);
	}
};

export const crunchyKey = async function crunchyKey() {
	try {
		const req = await fetch(atob("aHR0cHM6Ly93d3cuY3J1bmNoeXJvbGwuY29tL2F1dGgvdjEvdG9rZW4="), {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Authorization: "Basic Y3Jfd2ViOg==",
				"Content-Type": "application/x-www-form-urlencoded",
				Cookie: `device_id=${crypto.randomUUID()}; c_locale=en`,
				Origin: "https://www.crunchyroll.com",
			},
			method: "POST",
			body: "grant_type=client_id",
		});
		if (req.status !== 200) return;
		const res = await req.json();
		return res.access_token;
	} catch (e) {
		console.error(e);
	}
};

export const saweriaBuildKey = async function saweriaBuildKey(): Promise<string | undefined> {
	const mainRes = await fetch("https://saweria.co", {
		headers: commonHeaders,
	});

	if (mainRes.status === 403) return undefined;
	const mainText = await mainRes.text();
	return mainText.split('"buildId":"')[1]?.split('"')[0];
};

export const instagramSession = async function instagramSession(): Promise<{
	cookie: string;
	lsd: string | null;
	csrf: string | null;
	app_id: string | null;
} | null> {
	try {
		const res = await fetch("https://www.instagram.com/", {
			headers: {
				...commonHeaders,
				"User-Agent": userAgent_mobile,
			},
		});
		const text = await res.text();
		const cookie = res.headers.getSetCookie ? normalizeCookies(res.headers.getSetCookie()) : normalizeCookies(res.headers.get("set-cookie"));
		const csrf = /csrftoken=([^;\s]+)/.exec(cookie)?.[1] || /"csrf_token":"([^"]+)"/.exec(text)?.[1] || null;
		const lsd = /\["LSD",\[\],\{"token":"([^"]+)"/.exec(text)?.[1] || /"LSD"[\s\S]*?"token":"([^"]+)"/.exec(text)?.[1] || null;
		const app_id = /"APP_ID":"([^"]+)"/.exec(text)?.[1] || null;
		return { cookie, lsd, csrf, app_id };
	} catch (e) {
		console.error(e);
		return null;
	}
};

export const instagramKey = async function instagramKey(): Promise<string | null> {
	const session = await instagramSession();
	return session?.cookie ?? null;
};

export const twitterKey = async function twitterKey(typeName: string) {
	try {
		const response = await fetch("https://x.com/go/f/i/web", {
			headers: commonHeaders,
		});
		const html = await response.text();
		const $tw: any = rusteerioLoad(html);
		twitterDocument = {
			querySelectorAll: (sel: string) => {
				if (sel === "script") {
					return ($tw("script").toArray() as any[]).map((el: any) => ({
						textContent: $tw(el).html() ?? "",
					}));
				}
				return ($tw(sel).toArray() as any[]).map((el: any) => {
					const d = $tw(el).children().eq(0).children().eq(1).attr("d") ?? null;
					return {
						children: [
							{
								children: [null, { getAttribute: (k: string) => (k === "d" ? d : null) }],
							},
						],
					};
				});
			},
			querySelector: (sel: string) => {
				const el = $tw(sel).first();
				if (!el.length) return null;
				return { getAttribute: (k: string) => el.attr(k) ?? null };
			},
			documentElement: { outerHTML: html },
		};

		const { ClientTransaction } = await import("x-client-transaction-id");
		twitterTransaction = new ClientTransaction(twitterDocument);
		await twitterTransaction.initialize();

		const pul1 = await fetch("https://abs.twimg.com/responsive-web/client-web/main" + html.split("client-web/main")[1].split('"')[0], { headers: commonHeaders });

		const res1 = await pul1.text();

		const opIndex = res1.indexOf(`operationName:"${typeName}"`);
		const queryId_user = opIndex >= 0 ? /queryId:"([^"]+)"/.exec(res1.slice(Math.max(0, opIndex - 300), opIndex))?.[1] : undefined;
		const featuresSegment = opIndex >= 0 ? res1.match(new RegExp(`operationName:"${typeName}"[\\s\\S]*?featureSwitches:(\\[[^\\]]*\\])`))?.[1] : undefined;
		const features_user = JSON.parse(featuresSegment || "[]").reduce((acc: any, key: any) => {
			acc[key] = true;
			return acc;
		}, {});

		twitterObj[typeName] = [queryId_user, features_user, await twitterTransaction.generateTransactionId("GET", "/graphql/" + queryId_user + "/" + typeName)];
	} catch (e) {
		console.error(e);
	}
};

export const refreshRedditAuth = async (useSessionCookie: boolean = true): Promise<any> => {
	try {
		const jar = new Map<string, string>();
		jar.set("over18", "true");
		if (useSessionCookie && process.env.REDDIT_SESSION) jar.set("reddit_session", process.env.REDDIT_SESSION);
		const collect = (res: any) => {
			const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get("set-cookie")].filter(Boolean);
			for (const c of raw) {
				const m = /^([^=]+)=([^;]*)/.exec(c);
				if (m) jar.set(m[1].trim(), m[2]);
			}
		};
		const jarStr = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
		const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
		for (const targetUrl of ["https://www.reddit.com/svc/shreddit/styling-overrides", "https://old.reddit.com/login/"]) {
			for (let attempt = 0; attempt < 3; attempt++) {
				try {
					const response = await fetch(targetUrl, {
						headers: {
							...commonHeaders,
							...(jar.size ? { Cookie: jarStr() } : {}),
							Referer: "https://www.google.com/",
							Dnt: "1",
						},
						redirect: "manual",
					});
					collect(response);
					if (response.status === 200) {
						const html = await response.clone().text();
						if (!/class=["']g-recaptcha["']/i.test(html)) {
							return jarStr() || null;
						}
					}
					if (attempt < 2) await sleep(800);
				} catch {
					break;
				}
			}
		}
		return jarStr() || null;
	} catch {
		return null;
	}
};

export const syncRedditCookies = (res: any, current: string): string => {
	try {
		const getAll = res?.headers?.getSetCookie;
		if (typeof getAll !== "function") return current || "";
		const raw: string[] = getAll.call(res.headers) || [];
		if (!raw.length) return current || "";
		const jar = new Map<string, string>();
		for (const part of String(current || "").split(";")) {
			const m = /^([^=]+)=([\s\S]*)$/.exec(part.trim());
			if (m && m[1]) jar.set(m[1].trim(), m[2]);
		}
		let changed = false;
		for (const c of raw) {
			const m = /^([^=]+)=([^;]*)/.exec(c);
			if (!m || !m[1]) continue;
			const name = m[1].trim();
			if (/^(path|domain|expires|max-age|samesite|secure|httponly)$/i.test(name)) continue;
			if (m[2] === "") {
				if (jar.delete(name)) changed = true;
			} else if (jar.get(name) !== m[2]) {
				jar.set(name, m[2]);
				changed = true;
			}
		}
		if (!changed) return current || "";
		return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
	} catch {
		return current;
	}
};

export const refreshPinterestAuth = async (useSessionCookie: boolean = true): Promise<any> => {
	try {
		const jar = new Map<string, string>();
		const collect = (res: any) => {
			const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get("set-cookie")].filter(Boolean);
			for (const c of raw) {
				const m = /^([^=]+)=([^;]*)/.exec(c);
				if (m) jar.set(m[1].trim(), m[2]);
			}
		};
		const jarStr = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
		const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
		for (const targetUrl of ["https://www.pinterest.com/", "https://id.pinterest.com/"]) {
			for (let attempt = 0; attempt < 3; attempt++) {
				try {
					const response = await fetch(targetUrl, {
						headers: {
							...commonHeaders,
							...(jar.size ? { Cookie: jarStr() } : {}),
						},
						redirect: "manual",
					});
					collect(response);
					if (response.status === 200 || response.status === 301 || response.status === 302) {
						await response.text().catch(() => null);
						break;
					}
					if (attempt < 2) await sleep(800);
				} catch {
					break;
				}
			}
		}
		if (useSessionCookie && process.env.PINTER_SESSION) jar.set("_pinterest_sess", process.env.PINTER_SESSION);
		return jarStr() || null;
	} catch {
		return null;
	}
};

export const syncPinterestCookies = (res: any, current: string): string => {
	try {
		const getAll = res?.headers?.getSetCookie;
		if (typeof getAll !== "function") return current || "";
		const raw: string[] = getAll.call(res.headers) || [];
		if (!raw.length) return current || "";
		const jar = new Map<string, string>();
		for (const part of String(current || "").split(";")) {
			const m = /^([^=]+)=([\s\S]*)$/.exec(part.trim());
			if (m && m[1]) jar.set(m[1].trim(), m[2]);
		}
		let changed = false;
		for (const c of raw) {
			const m = /^([^=]+)=([^;]*)/.exec(c);
			if (!m || !m[1]) continue;
			const name = m[1].trim();
			if (/^(path|domain|expires|max-age|samesite|secure|httponly)$/i.test(name)) continue;
			if (m[2] === "") {
				if (jar.delete(name)) changed = true;
			} else if (jar.get(name) !== m[2]) {
				jar.set(name, m[2]);
				changed = true;
			}
		}
		if (!changed) return current || "";
		return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
	} catch {
		return current;
	}
};

export async function tiktokSessions(): Promise<{
	cookie: string;
	device_id: string;
	odin_id: string;
	app_id: string;
	abVersion: string;
	deviceIdCreate: string;
} | null> {
	try {
		const fet = await fetch("https://www.tiktok.com/node-webapp/api/common-app-context", {
			headers: commonHeaders,
		});
		const res = await fet.json();
		return {
			cookie: [`ttwid=${res.encryptedWebid}`, `tt_csrf_token=${res.csrfToken}`].join("; "),
			device_id: res.wid,
			odin_id: res.odinId,
			app_id: res.appId,
			abVersion: res.abTestVersion.versionName,
			deviceIdCreate: res.webIdCreatedTime,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
}

export const devianKey = async function devianKey(): Promise<{
	cookie: string;
	csrfToken: string;
} | null> {
	try {
		const res = await fetch("https://www.deviantart.com", {
			headers: commonHeaders,
		});
		let cookie: string;

		if (res.headers.getSetCookie) {
			cookie = normalizeCookies(res.headers.getSetCookie());
		} else {
			cookie = normalizeCookies(res.headers.get("set-cookie"));
		}

		const secres = await res.text();

		const initialMatch = secres.match(/window\.__INITIAL_STATE__\s*=\s*JSON\.parse\(\s*"((?:\\.|[^"\\])*)"\s*\)/);
		if (!initialMatch?.[1]) return null;

		// Decode the captured group as the browser's JS engine would (tolerant of non-JSON escapes), then JSON.parse.
		const unescapeJsString = (lit: string): string => {
			let out = "";
			for (let i = 0; i < lit.length; i++) {
				const c = lit[i];
				if (c !== "\\") {
					out += c;
					continue;
				}
				const n = lit[i + 1];
				i++;
				switch (n) {
					case '"':
						out += '"';
						break;
					case "\\":
						out += "\\";
						break;
					case "/":
						out += "/";
						break;
					case "b":
						out += "\b";
						break;
					case "f":
						out += "\f";
						break;
					case "n":
						out += "\n";
						break;
					case "r":
						out += "\r";
						break;
					case "t":
						out += "\t";
						break;
					case "u":
						out += String.fromCharCode(parseInt(lit.slice(i + 1, i + 5), 16));
						i += 4;
						break;
					default:
						out += n;
						break; // JS tolerates unknown escapes
				}
			}
			return out;
		};

		const parsed: any = JSON.parse(unescapeJsString(initialMatch[1]));
		const csrfToken = parsed["@@publicSession"].csrfToken;
		return { cookie, csrfToken };
	} catch (e) {
		console.error(e);
		return null;
	}
};

const magnificChromeUA = userAgentChrome;

const mergeCookieJar = (base: string, setCookies: string[]): string => {
	const jar = new Map<string, string>();
	for (const c of base.split(";")) {
		const m = /^([^=]+)=([\s\S]*)$/.exec(c.trim());
		if (m && m[1]) jar.set(m[1].trim(), m[2]);
	}
	for (const c of setCookies) {
		const m = /^([^=]+)=([^;]*)/.exec(c);
		if (m && m[1]) jar.set(m[1].trim(), m[2]);
	}
	return [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
};

// Akamai interstitial PoW: POST {"bm-verify": token, pow} to /_sec/verify?provider=interstitial; returns merged jar or null.
export const solveMagnificPow = async (challengeHtml: string, cookies: string, verifyOrigin: string): Promise<string | null> => {
	try {
		const i = Number(challengeHtml.match(/var i\s*=\s*(\d+)/)?.[1]);
		const parts = challengeHtml.match(/Number\("(\d+)"\s*\+\s*"(\d+)"\)/);
		const token = challengeHtml.match(/"bm-verify":\s*"([^"]+)"/)?.[1] ?? challengeHtml.match(/[?&]bm-verify=([^'"&\s]+)/)?.[1];
		if (!Number.isFinite(i) || !parts || !token) return null;
		const pow = i + Number(parts[1] + parts[2]);
		const res = await fetch(`${verifyOrigin}/_sec/verify?provider=interstitial`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Origin: verifyOrigin,
				Referer: `${verifyOrigin}/search`,
				"User-Agent": magnificChromeUA,
				...(cookies ? { Cookie: cookies } : {}),
			},
			body: JSON.stringify({ "bm-verify": token, pow }),
			signal: AbortSignal.timeout(20000),
		});
		const text = await res.text();
		if (!text.includes('"reload"')) return null;
		const raw: string[] = typeof (res.headers as any).getSetCookie === "function" ? (res.headers as any).getSetCookie() : [];
		return mergeCookieJar(cookies, raw);
	} catch {
		return null;
	}
};

// Fetch challenge HTML from the interstitial URL; returns html plus cookies merged over the jar.
export const fetchMagnificChallenge = async (cookies: string): Promise<{ html: string; cookies: string } | null> => {
	try {
		const res = await fetch("https://magnific.com/search", {
			headers: {
				...commonHeaders,
				"User-Agent": magnificChromeUA,
				...(cookies ? { Cookie: cookies } : {}),
			},
			redirect: "manual",
			signal: AbortSignal.timeout(20000),
		});
		const html = await res.text();
		const raw: string[] = typeof (res.headers as any).getSetCookie === "function" ? (res.headers as any).getSetCookie() : [];
		return { html, cookies: mergeCookieJar(cookies, raw) };
	} catch {
		return null;
	}
};

export const magnificKey = async function magnificKey(): Promise<{
	buildId: string;
	cookies: string;
} | null> {
	const chromeHeaders = {
		...commonHeaders,
		"User-Agent": magnificChromeUA,
	};
	const jar = new Map<string, string>();
	const collect = (res: any) => {
		const raw = res?.headers?.["set-cookie"] ?? (typeof res?.headers?.getSetCookie === "function" ? res.headers.getSetCookie() : []);
		for (const c of Array.isArray(raw) ? raw : [raw]) {
			const m = /^([^=]+)=([^;]*)/.exec(c);
			if (m) jar.set(m[1].trim(), m[2]);
		}
	};
	const jarStr = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
	try {
		for (let attempt = 0; attempt < 5; attempt++) {
			const session = new HttpcloakSession({
				preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
				timeout: 30,
			});
			try {
				if (attempt > 0) await new Promise((r) => setTimeout(r, 2000));
				const res: any = await session.get(`https://magnific.com/en/search`, {
					headers: {
						...chromeHeaders,
						...(attempt > 1 ? { "Cache-Control": "max-age=0" } : {}),
						...(jar.size ? { Cookie: jarStr() } : {}),
					},
				});
				collect(res);
				if (res?.statusCode === 403) {
					const ch = await fetchMagnificChallenge(jarStr());
					if (ch) {
						for (const c of ch.cookies.split(";")) {
							const m = /^([^=]+)=([\s\S]*)$/.exec(c.trim());
							if (m && m[1]) jar.set(m[1].trim(), m[2]);
						}
						const solved = await solveMagnificPow(ch.html, jarStr(), "https://magnific.com");
						if (solved) {
							for (const c of solved.split(";")) {
								const m = /^([^=]+)=([\s\S]*)$/.exec(c.trim());
								if (m && m[1]) jar.set(m[1].trim(), m[2]);
							}
							const res3: any = await session.get(`https://magnific.com/en/search`, {
								headers: {
									...chromeHeaders,
									...(jar.size ? { Cookie: jarStr() } : {}),
								},
							});
							collect(res3);
							const html3: string = typeof res3?.text === "string" ? res3.text : "";
							if (html3 && !html3.includes("_sec/verify") && !html3.includes("bm-verify") && !html3.includes("challenge.magnific") && !html3.includes("security filter")) {
								const buildId3 = html3.match(/"buildId":"([^"]+)"/)?.[1] ?? null;
								if (buildId3) return { buildId: buildId3, cookies: jarStr() };
							}
						}
					}
					continue;
				}
				const html: string = typeof res?.text === "string" ? res.text : "";
				if (!html) continue;
				if (html.includes("_sec/verify") || html.includes("bm-verify") || html.includes("challenge.magnific") || html.includes("security filter")) {
					const solved = await solveMagnificPow(html, jarStr(), "https://magnific.com");
					if (solved) {
						for (const c of solved.split(";")) {
							const m = /^([^=]+)=([\s\S]*)$/.exec(c.trim());
							if (m && m[1]) jar.set(m[1].trim(), m[2]);
						}
						const res2: any = await session.get(`https://magnific.com/en/search`, {
							headers: {
								...chromeHeaders,
								...(jar.size ? { Cookie: jarStr() } : {}),
							},
						});
						collect(res2);
						const html2: string = typeof res2?.text === "string" ? res2.text : "";
						if (html2 && !html2.includes("_sec/verify") && !html2.includes("bm-verify") && !html2.includes("challenge.magnific") && !html2.includes("security filter")) {
							const buildId2 = html2.match(/"buildId":"([^"]+)"/)?.[1] ?? null;
							if (buildId2) return { buildId: buildId2, cookies: jarStr() };
						}
					}
					continue;
				}
				const buildId = html.match(/"buildId":"([^"]+)"/)?.[1] ?? null;
				if (buildId) return { buildId, cookies: jarStr() };
			} finally {
				try {
					session.close();
				} catch {}
			}
		}
		return null;
	} catch {
		return null;
	}
};

let qrb_8lw: string | null = null;
let tum_1ph = 0;

const aef_4iy = async (): Promise<string | null> => {
	try {
		// Sometimes unsplash redirect multiple times
		const base = await fetch("https://unsplash.com/", {
			headers: commonHeaders,
		});
		if (base.status !== 401) return null;
		const baseSC = (base.headers.getSetCookie ? base.headers.getSetCookie() : [base.headers.get("set-cookie")]) as string[];
		const html = await base.text();
		const marker = '<script id="anubis_challenge" type="application/json">';
		const i = html.indexOf(marker);
		if (i < 0) return null;
		const ch = JSON.parse(html.slice(i + marker.length, html.indexOf("</script>", i)));
		const target = "0".repeat(ch.challenge.difficulty);
		let nonce = 0;
		let hash = "";
		const solveStart = Date.now();
		for (;;) {
			hash = crypto
				.createHash("sha256")
				.update(ch.challenge.randomData + nonce, "utf8")
				.digest("hex");
			if (hash.startsWith(target)) break;
			nonce++;
			if (nonce > 50_000_000) return null;
		}
		const elapsedTime = Date.now() - solveStart;
		const submitUrl = `https://unsplash.com/.within.website/x/cmd/anubis/api/pass-challenge?id=${encodeURIComponent(ch.challenge.id)}&response=${hash}&nonce=${nonce}&redir=%2F&elapsedTime=${elapsedTime}`;
		const sub = await fetch(submitUrl, {
			headers: {
				...commonHeaders,
				Referer: "https://unsplash.com/.within.website?redir=%2F",
				"Sec-Fetch-Site": "same-origin",
				Cookie: baseSC.map((c: string) => c.split(";")[0]).join("; "),
			},
			redirect: "manual",
		});
		const subSC = (sub.headers.getSetCookie ? sub.headers.getSetCookie() : [sub.headers.get("set-cookie")]) as string[];
		const auth = subSC.find((c: string) => c.startsWith("techaro.lol-anubis-auth="));
		if (!auth) return null;
		return auth.split(";")[0];
	} catch {
		return null;
	}
};

export const qcq_6uj = async (): Promise<string | null> => {
	if (qrb_8lw && tum_1ph > Date.now()) return qrb_8lw;
	const c = await aef_4iy();
	if (c) {
		qrb_8lw = c;
		tum_1ph = Date.now() + 6 * 3600 * 1000;
	}
	return c;
};

// ---- Startpage Anubis (parallel fast-PoW solver) ----
let spc_1qw: string | null = null;
let spe_5qw = 0;
let spi_9qw: Promise<{
	cookie: string;
	reused: boolean;
	attempts: number;
} | null> | null = null;

const SP_NONCE_CAP = 50_000_000;

// Parallel SHA256(randomData + nonce) search: workers check i, i+N...; first match wins, attempts = nonce + 1.
// Fastest loop is crypto.hash one-shot (416k vs 156k h/s) with Buffer byte-check; workers persist across solves.
const powWorkerCode = "const{parentPort}=require('node:worker_threads');" + "const crypto=require('node:crypto');" + "const oneShot=typeof crypto.hash==='function';" + "parentPort.on('message',(job)=>{" + "const{solveId,randomData,full,half,index,stride,cap,stop}=job;" + "const flag=new Int32Array(stop);" + "let nonce=index;for(;;){" + "let d;" + "if(oneShot){d=crypto.hash('sha256',randomData+nonce,'buffer');}" + "else{d=crypto.createHash('sha256').update(randomData+nonce,'utf8').digest();}" + "let ok=true;" + "for(let b=0;b<full;b++){if(d[b]!==0){ok=false;break;}}" + "if(ok&&half&&(d[full]&240)!==0){ok=false;}" + "if(ok){parentPort.postMessage({solveId:solveId,nonce:nonce,hash:d.toString('hex')});return;}" + "nonce+=stride;" + "if((nonce&255)===0&&Atomics.load(flag,0)!==0){parentPort.postMessage({solveId:solveId,stopped:true});return;}" + "if(nonce>cap){parentPort.postMessage({solveId:solveId,exhausted:true});return;}" + "}});";

let powPoolSize = 0;
let powPool: Worker[] = [];
let powSolveSeq = 0;
let powActive = false;
const powQueue: Array<() => void> = [];
const powPending = new Map<
	number,
	{
		resolve: (v: { nonce: number; hash: string } | null) => void;
		finish: (v: { nonce: number; hash: string } | null) => void;
		stop: Int32Array;
		remaining: number;
		done: boolean;
		randomData: string;
		difficulty: number;
		retried: boolean;
	}
>();

const powPoolCount = (): number => {
	if (powPoolSize) return powPoolSize;
	try {
		powPoolSize = Math.max(1, os.availableParallelism?.() ?? os.cpus().length);
	} catch {
		powPoolSize = 1;
	}
	return powPoolSize;
};

const powEnsurePool = () => {
	const count = powPoolCount();
	while (powPool.length < count) {
		try {
			const w = new Worker(powWorkerCode, { eval: true });
			(w as any).powSolve = 0;
			w.on("message", (m: any) => powOnMessage(w, m));
			w.on("error", () => powOnWorkerDead(w));
			w.on("exit", () => powOnWorkerDead(w));
			powPool.push(w);
		} catch {
			break;
		}
	}
};

const powOnMessage = (w: Worker, m: any) => {
	if (!m || typeof m.solveId !== "number") return;
	const state = powPending.get(m.solveId);
	if (!state || state.done) return;
	if ((w as any).powSolve === m.solveId) (w as any).powSolve = 0;
	if (typeof m.nonce === "number" && m.nonce >= 0 && typeof m.hash === "string") {
		state.finish({ nonce: m.nonce, hash: m.hash });
		return;
	}
	if (--state.remaining <= 0) state.finish(null);
};

const powOnWorkerDead = (w: Worker) => {
	powPool = powPool.filter((x) => x !== w);
	const solveId = (w as any).powSolve as number;
	if (!solveId) return;
	const state = powPending.get(solveId);
	if (!state || state.done) return;
	// Coverage lost with the dead worker: abort the rest and retry once.
	state.done = true;
	try {
		Atomics.store(state.stop, 0, 1);
	} catch {}
	powPending.delete(solveId);
	for (const x of powPool) if ((x as any).powSolve === solveId) (x as any).powSolve = 0;
	if (!state.retried) {
		powRunSolve(state.randomData, state.difficulty, true).then(state.resolve);
	} else {
		state.resolve(null);
	}
};

const powRunSolve = (randomData: string, difficulty: number, retried: boolean): Promise<{ nonce: number; hash: string } | null> => {
	return new Promise((resolve) => {
		powEnsurePool();
		if (!powPool.length) return resolve(null);
		const count = powPool.length;
		const solveId = ++powSolveSeq;
		const stop = new Int32Array(new SharedArrayBuffer(4));
		const full = Math.floor(difficulty / 2);
		const half = difficulty % 2;
		const state = {
			resolve,
			finish: (_v: { nonce: number; hash: string } | null) => {},
			stop,
			remaining: 0,
			done: false,
			randomData,
			difficulty,
			retried,
		};
		state.finish = (v) => {
			if (state.done) return;
			state.done = true;
			try {
				Atomics.store(stop, 0, 1);
			} catch {}
			powPending.delete(solveId);
			for (const x of powPool) if ((x as any).powSolve === solveId) (x as any).powSolve = 0;
			resolve(v);
		};
		powPending.set(solveId, state);
		let assigned = 0;
		for (let i = 0; i < count; i++) {
			const w = powPool[i];
			(w as any).powSolve = solveId;
			try {
				w.postMessage({
					solveId,
					randomData,
					full,
					half,
					index: i,
					stride: count,
					cap: SP_NONCE_CAP,
					stop: stop.buffer,
				});
				assigned++;
			} catch {
				(w as any).powSolve = 0;
			}
		}
		state.remaining = assigned;
		if (!assigned) {
			powPending.delete(solveId);
			resolve(null);
		}
	});
};

// Serializes solves: busy workers can't take a second job, extras queue behind the active one.
const jkw_4qx = (randomData: string, difficulty: number): Promise<{ nonce: number; hash: string } | null> => {
	return new Promise((resolve) => {
		const run = () => {
			powRunSolve(randomData, difficulty, false).then((v) => {
				powActive = false;
				const next = powQueue.shift();
				if (next) {
					powActive = true;
					next();
				}
				resolve(v);
			});
		};
		if (powActive) powQueue.push(run);
		else {
			powActive = true;
			run();
		}
	});
};

const yop_8zm = async (searchUrl: string): Promise<{ cookie: string; attempts: number } | null> => {
	const headers = commonHeaders;
	const jar = new Map<string, string>();
	const collect = (res: any) => {
		const raw = res?.headers?.["set-cookie"] ?? (typeof res?.headers?.getSetCookie === "function" ? res.headers.getSetCookie() : []);
		for (const c of Array.isArray(raw) ? raw : [raw]) {
			const m = /^([^=]+)=([^;]*)/.exec(c);
			if (m) jar.set(m[1].trim(), m[2]);
		}
	};
	const jarStr = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
	const session = new HttpcloakSession({
		preset: HttpcloakPreset.FIREFOX_LATEST_LINUX,
		timeout: 30,
	});
	try {
		const base: any = await session.get(searchUrl, { headers });
		collect(base);
		const html: string = typeof base?.text === "string" ? base.text : "";
		if (!html) return null;
		const marker = '<script id="anubis_challenge" type="application/json">';
		const i = html.indexOf(marker);
		if (i < 0) return jar.size ? { cookie: jarStr(), attempts: 0 } : null;
		const ch = JSON.parse(html.slice(i + marker.length, html.indexOf("</script>", i)));
		const solveStart = Date.now();
		const solved = await jkw_4qx(String(ch.challenge.randomData), Number(ch.challenge.difficulty) || 6);
		if (!solved) return null;
		const elapsedTime = Date.now() - solveStart;
		const redir = encodeURIComponent(new URL(searchUrl).pathname + new URL(searchUrl).search);
		const sub: any = await session.get(`https://www.startpage.com/.within.website/x/cmd/anubis/api/pass-challenge?id=${encodeURIComponent(ch.challenge.id)}&response=${solved.hash}&nonce=${solved.nonce}&redir=${redir}&elapsedTime=${elapsedTime}`, {
			allowRedirects: false,
			headers: {
				...headers,
				Referer: searchUrl,
				"Sec-Fetch-Site": "same-origin",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Dest": "empty",
				...(jar.size ? { Cookie: jarStr() } : {}),
			},
		});
		collect(sub);
		if (!jar.size) return null;
		return { cookie: jarStr(), attempts: solved.nonce + 1 };
	} catch {
		return null;
	} finally {
		try {
			session.close();
		} catch {}
	}
};

export const getStartpageAuth = async (searchUrl: string): Promise<{ cookie: string; reused: boolean; attempts: number } | null> => {
	if (spc_1qw && spe_5qw > Date.now()) return { cookie: spc_1qw, reused: true, attempts: 0 };
	if (spi_9qw) return spi_9qw;
	spi_9qw = (async () => {
		const s = await yop_8zm(searchUrl);
		if (s) {
			spc_1qw = s.cookie;
			spe_5qw = Date.now() + 6 * 3600 * 1000;
			return { cookie: s.cookie, reused: false, attempts: s.attempts };
		}
		return null;
	})();
	try {
		return await spi_9qw;
	} finally {
		spi_9qw = null;
	}
};

export const invalidateStartpageAuth = () => {
	spc_1qw = null;
	spe_5qw = 0;
};

export const shazamSession = async function shazamSession(): Promise<string | null> {
	try {
		const rootRes = await fetch("https://www.shazam.com/", {
			headers: commonHeaders,
			redirect: "manual",
		});
		const html = await rootRes.text();

		const preloadMatch = html.match(/<link\s+rel=["']preload["']\s+href=["']\/([^"']+\/assets\/script\.js)["']\s+as=["']script["']/i);
		const scriptPath = preloadMatch?.[1];
		if (!scriptPath) return null;

		const challengeToken = scriptPath.split("/")[0];
		if (!challengeToken) return null;

		const detectionRes = await fetch(`https://www.shazam.com/${challengeToken}/check-detection`, {
			headers: {
				...commonHeaders,
				Referer: "https://www.shazam.com/",
				"Sec-Fetch-Dest": "empty",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Site": "same-origin",
			},
			redirect: "manual",
		});

		const cookieHeader = detectionRes.headers.getSetCookie ? detectionRes.headers.getSetCookie() : detectionRes.headers.get("set-cookie");

		return normalizeCookies(cookieHeader);
	} catch {
		return null;
	}
};

const ncd_3qy = "br1aemAN9owlYRs9NnsA";
const kjx_2ge = 12 * 3600 * 1000;
const rmm_4wq = 30000;

const sjv_2fs = () => {};

class yly_4wq {
	tagName: string;
	style: Record<string, string> = {};
	children: any[] = [];
	childNodes: any[] = [];
	_lis: Record<string, ((e: any) => void)[]> = {};
	contentWindow: any = null;
	_src: string = "";
	_origin: string = "https://gemini.google.com";
	constructor(tag: string) {
		this.tagName = String(tag).toUpperCase();
		this.childNodes = this.children;
		if (this.tagName === "IFRAME") this.lpgReset("about:blank");
	}
	get lastChild() {
		return this.children.length ? this.children[this.children.length - 1] : null;
	}
	get firstChild() {
		return this.children.length ? this.children[0] : null;
	}
	lpgReset(href: string) {
		let abs = href;
		let cross = true;
		try {
			const u = new URL(href, this._origin);
			abs = u.href;
			cross = u.origin !== this._origin;
		} catch {}
		if (cross) {
			this.contentWindow = {
				get location(): any {
					return {
						get href() {
							throw new Error("SecurityError");
						},
						set href(_v: string) {},
					};
				},
				set location(_v: any) {},
				get document(): any {
					throw new Error("SecurityError");
				},
			};
		} else {
			let doc = null;
			try {
				doc = new (getJSDOM())("<!DOCTYPE html>", { url: abs }).window.document;
			} catch {}
			const fc = lpg_2uz(abs, doc, (this as any)._sb);
			fc.location = { href: abs };
			fc.document = doc;
			this.contentWindow = fc;
		}
	}
	setAttribute() {}
	getAttribute() {
		return null;
	}
	appendChild(c: any) {
		this.children.push(c);
		return c;
	}
	removeChild(c: any) {
		this.children = this.children.filter((x) => x !== c);
		return c;
	}
	addEventListener(t: string, f: (e: any) => void) {
		(this._lis[t] = this._lis[t] || []).push(f);
	}
	removeEventListener(t: string, f: (e: any) => void) {
		this._lis[t] = (this._lis[t] || []).filter((x) => x !== f);
	}
	set src(v: string) {
		this._src = v;
		this.lpgReset(v);
		setTimeout(() => {
			for (const f of this._lis.load || []) {
				try {
					f({ type: "load", target: this });
				} catch {}
			}
		}, 10);
	}
	get src() {
		return this._src;
	}
}

function lpg_2uz(href: string, doc: any, parent: any): any {
	const fc: any = { console };
	fc.window = fc;
	fc.self = fc;
	fc.globalThis = fc;
	fc.top = parent;
	fc.parent = parent;
	fc.opener = null;
	fc.frameElement = null;
	fc.atob = (s: string) => Buffer.from(s, "base64").toString("binary");
	fc.btoa = (s: string) => Buffer.from(s, "binary").toString("base64");
	fc.setTimeout = setTimeout;
	fc.clearTimeout = clearTimeout;
	fc.setInterval = setInterval;
	fc.clearInterval = clearInterval;
	fc.addEventListener = sjv_2fs;
	fc.removeEventListener = sjv_2fs;
	fc.document = doc;
	fc.navigator = { userAgent: commonHeaders["User-Agent"], language: "en-US" };
	fc.location = { href };
	vm.createContext(fc);
	fc.eval = (code: string) => vm.runInContext(code, fc);
	return fc;
}

function hla_5gn(): any {
	const sandbox: any = { console };
	sandbox.window = sandbox;
	sandbox.self = sandbox;
	sandbox.globalThis = sandbox;
	sandbox.top = sandbox;
	sandbox.parent = sandbox;
	sandbox.opener = null;
	sandbox.frameElement = null;
	sandbox.atob = (s: string) => Buffer.from(s, "base64").toString("binary");
	sandbox.btoa = (s: string) => Buffer.from(s, "binary").toString("base64");
	sandbox.setTimeout = setTimeout;
	sandbox.clearTimeout = clearTimeout;
	sandbox.setInterval = setInterval;
	sandbox.clearInterval = clearInterval;
	sandbox.addEventListener = sjv_2fs;
	sandbox.removeEventListener = sjv_2fs;
	sandbox.dispatchEvent = () => true;
	sandbox.document = {
		createElement: (t: string) => {
			const el: any = new yly_4wq(t);
			el._sb = sandbox;
			return el;
		},
		getElementsByTagName: () => [],
		documentElement: new yly_4wq("html"),
		head: new yly_4wq("head"),
		body: new yly_4wq("body"),
	};
	sandbox.document.addEventListener = sjv_2fs;
	sandbox.document.removeEventListener = sjv_2fs;
	sandbox.navigator = {
		userAgent: commonHeaders["User-Agent"],
		language: "en-US",
	};
	sandbox.location = { href: "https://gemini.google.com/app" };
	vm.createContext(sandbox);
	sandbox.eval = (code: string) => vm.runInContext(code, sandbox);
	return sandbox;
}

interface tdw_9uf {
	key: string;
	bg: any;
	expire: number;
}

let nfr_4qx: tdw_9uf | null = null;
let uom_7gs: Promise<tdw_9uf | null> | null = null;

const bgFetchAdapter: any = async (url: string, init: any) => {
	const r: any = await (httpcloakPost as any)(url, {
		headers: init?.headers ?? {},
		body: init?.body,
	});
	const text = typeof r?.text === "function" ? await r.text() : typeof r?.text === "string" ? r.text : JSON.stringify(r);
	return {
		ok: r?.statusCode >= 200 && r?.statusCode < 300,
		status: r?.statusCode,
		json: async () => JSON.parse(text),
	};
};

async function egl_1yt(): Promise<tdw_9uf | null> {
	const ch: any = await getChallenge({
		requestKey: ncd_3qy,
		fetchFunction: bgFetchAdapter,
	});
	const interpUrl: string | undefined = ch?.interpreterUrl?.privateDoNotAccessOrElseTrustedResourceUrlWrappedValue;
	if (!ch?.program || !ch?.globalName || !interpUrl) return null;
	const key: string = ch?.interpreterHash ?? new Bun.CryptoHasher("sha256").update(ch.program).digest("hex");
	if (nfr_4qx && nfr_4qx.key === key && nfr_4qx.expire > Date.now()) return nfr_4qx;
	const progRes = await fetch(`https:${interpUrl}`, { headers: commonHeaders });
	if (!progRes.ok) return null;
	const progJs = await progRes.text();
	const sandbox = hla_5gn();
	vm.runInContext(progJs, sandbox, { filename: "gemini-bg.js" });
	const bg = await BotGuardClient.create({
		program: ch.program,
		globalName: ch.globalName,
		globalObject: sandbox,
	});
	nfr_4qx = { key, bg, expire: Date.now() + kjx_2ge };
	return nfr_4qx;
}

const pmp_7as = async (): Promise<tdw_9uf | null> => {
	if (nfr_4qx && nfr_4qx.expire > Date.now()) return nfr_4qx;
	if (!uom_7gs) {
		uom_7gs = egl_1yt().finally(() => {
			uom_7gs = null;
		});
	}
	try {
		return await uom_7gs;
	} catch {
		return null;
	}
};

export async function bat_2uw(que: string, gTa: string, cid?: string): Promise<string | null> {
	try {
		const st = await pmp_7as();
		if (!st) return null;
		const qh = new Bun.CryptoHasher("sha256").update(`${que}${gTa}`).digest("hex");
		const fTa: string = await st.bg.snapshot({ contentBinding: { qh, cid: cid || "", prqid: "", prsid: "" } }, rmm_4wq);
		if (typeof fTa !== "string" || !fTa.length) return null;
		return fTa;
	} catch {
		return null;
	}
}

export function hwo_6qi() {
	nfr_4qx = null;
}

void pmp_7as().catch(() => {});

const SEED_O = 1789537805;
const SEED_E = 9959949970;
const ENCRYPT_SEED = 1809053797;
const IV_XOR = 11027890091;
const DEFAULT_V = 741130091;
const DDV = "5.11.5";

export const DATADOME_UA = userAgentChrome;

interface Signal {
	key: string;
	value: any;
}

const toInt32 = (n: number): number => n | 0;

function hashL(s: string): number {
	if (!s) return SEED_O;
	let t = 0;
	for (let i = 0; i < s.length; i++) {
		t = ((t << 5) - t + s.charCodeAt(i)) | 0;
	}
	return t === 0 ? SEED_O : t;
}

function xorshift32(n: number): number {
	n = (n ^ (n << 13)) | 0;
	n = (n ^ (n >> 17)) | 0;
	n = (n ^ (n << 5)) | 0;
	return n;
}

function float64ToInt32(f: number): number {
	if (!Number.isFinite(f) || f === 0) return 0;
	if (f >= 9223372036854775808 || f <= -9223372036854775808) return 0;
	return Math.trunc(f) | 0;
}

class Prng {
	c: number;
	e = -1;
	i: number;
	r: boolean;
	cached: number | null = null;

	constructor(seed: number, iv: number, xorWithIv: boolean) {
		this.c = toInt32(seed);
		this.i = toInt32(iv);
		this.r = xorWithIv;
	}

	next(peek: boolean): number {
		if (this.cached !== null) {
			const t = this.cached;
			this.cached = null;
			return t;
		}
		this.e++;
		if (this.e > 2) {
			this.c = xorshift32(this.c);
			this.e = 0;
		}
		const shift = 16 - 8 * this.e;
		let raw: number;
		if (shift >= 0) raw = this.c >> shift;
		else raw = this.c << -shift;
		let ivVal = 0;
		if (this.r) {
			this.i = (this.i - 1) | 0;
			ivVal = this.i;
		}
		const t = (raw ^ ivVal) & 255;
		if (peek) this.cached = t;
		return t;
	}
}

function wEncode(n: number): number {
	if (n > 37) return 59 + n;
	if (n > 11) return 53 + n;
	if (n > 1) return 46 + n;
	return 50 * n + 45;
}

export function encryptJspl(signals: Signal[], ddjskey: string, cid: string, timestampMs?: number): string {
	const ts = timestampMs ?? Date.now();

	const nKey = toInt32(toInt32(SEED_E) ^ hashL(ddjskey) ^ DEFAULT_V);
	const tsShifted = toInt32(toInt32(Math.floor(ts / 8)) ^ IV_XOR);
	const inner = xorshift32(tsShifted);
	const product = inner * SEED_E;
	const f = xorshift32(float64ToInt32(product));

	const sPrng = new Prng(nKey, f, true);
	const d: number[] = [];
	let first = true;

	for (const sig of signals) {
		if (!sig.key) continue;
		const v = sig.value;
		if (v !== null && v !== undefined) {
			const t = typeof v;
			if (t !== "number" && t !== "string" && t !== "boolean") continue;
		}
		const keyJson = JSON.stringify(sig.key);
		const valJson = JSON.stringify(v ?? null);
		const separator = first ? 123 : 44;
		d.push(sPrng.next(false) ^ separator);
		for (let i = 0; i < keyJson.length; i++) {
			d.push(keyJson.charCodeAt(i) ^ sPrng.next(false));
		}
		d.push(58 ^ sPrng.next(false));
		for (let i = 0; i < valJson.length; i++) {
			d.push(valJson.charCodeAt(i) ^ sPrng.next(false));
		}
		first = false;
	}

	const cidStr = cid ?? "";
	const tPrng = new Prng(toInt32(ENCRYPT_SEED ^ hashL(cidStr)), f, false);

	const c: number[] = new Array(d.length);
	for (let i = 0; i < d.length; i++) {
		c[i] = d[i] ^ tPrng.next(false);
	}
	c.push(125 ^ sPrng.next(true) ^ tPrng.next(false));

	let aIV = toInt32(f);
	let output = "";
	let rPos = 0;
	while (rPos < c.length) {
		const b0 = rPos < c.length ? c[rPos] : 0;
		const b1 = rPos + 1 < c.length ? c[rPos + 1] : 0;
		const b2 = rPos + 2 < c.length ? c[rPos + 2] : 0;

		aIV = (aIV - 1) | 0;
		const v0 = (aIV & 255) ^ b0;
		aIV = (aIV - 1) | 0;
		const v1 = (aIV & 255) ^ b1;
		aIV = (aIV - 1) | 0;
		const v2 = (aIV & 255) ^ b2;

		const u = (v0 << 16) | (v1 << 8) | v2;
		output += String.fromCharCode(wEncode((u >> 18) & 63), wEncode((u >> 12) & 63), wEncode((u >> 6) & 63), wEncode(u & 63));
		rPos += 3;
	}

	const remainder = c.length % 3;
	if (remainder !== 0) output = output.slice(0, output.length - (3 - remainder));
	return output;
}

const BCHK_APIS = ["AppBannerPromptResult", "webkitRTCPeerConnection", "webkitAudioContext", "webkitRequestAnimationFrame", "chrome.runtime", "chrome.webstore", "console.context", "InputMethodContext", "SVGAnimationElement", "SVGPathSegList", "PasswordCredential", "ViewTransition", "VisualViewport.prototype.segments", "DeprecationReportBody", "MathMLElement", "opr", "CSS2Properties.prototype.colorScheme", "WebKitCSSMatrix", "SVGTextPositioningElement", "XMLHttpRequestEventTarget", "TextDecoderStream", "onloadend", "WritableStream", "TransformStream", "TextTrackCue", "WeakRef", "VisualViewport", "StyleSheet", "RTCDtlsTransport", "Atomics", "StaticRange", "UIEvent", "VideoStreamTrack", "OfflineResourceList", "SVGGeometryElement", "RTCDataChannel", "VTTRegion", "AbortController", "Controllers", "onanimationcancel", "SVGDocument", "IIRFilterNode", "RTCStatsReport", "MediaStreamTrack", "CSS2Properties.prototype.MozOsxFontSmoothing", "CropTarget", "BatteryManager", "LaunchQueue", "CSSFontPaletteValuesRule", "PushSubscriptionOptions", "DOMSettableTokenList", "RTCTrackEvent", "MozSmsMessage", "ServiceWorkerContainer", "CanvasCaptureMediaStream", "DeviceStorage", "XPathNSResolver", "SmartCardEvent", "WeakSet", "MozMobileMessageManager", "External.prototype.getHostEnvironmentValue", "WindowUtils", "XPathNamespace", "SVGFEDropShadowElement", "SharedWorker", "WorkerMessageEvent", "CSS2Properties.prototype.MozOSXFontSmoothing", "AudioSinkInfo", "Notification.prototype.image", "ContentVisibilityAutoStateChangeEvent", "PerformanceResourceTiming.prototype.renderBlockingStatus", "console.createTask", "PerformanceServerTiming", "CanvasFilter", "structuredClone", "onslotchange", "EyeDropper", "URLPattern", "VideoFrame", "WritableStreamDefaultController", "SharedArrayBuffer", "CSSCounterStyleRule", "CustomStateSet", "ReadableStreamDefaultController", "XMLDocument.prototype.hasStorageAccess", "CryptoKey", "SubmitEvent", "MediaMetadata", "VideoPlaybackQuality", "ReadableStreamDefaultReader", "UserActivation", "FragmentDirective", "WebKitMediaKeyError", "RTCRtpTransceiver.prototype.stop", "Scheduling", "EventCounts", "VideoTrackList", "SourceBuffer", "RTCError", "FontFaceSet", "CSSCharsetRule", "MediaDeviceInfo", "RTCPeerConnectionIceErrorEvent", "RTCSctpTransport", "MediaSessionCoordinator", "XULPopupElement", "MediaSourceHandle", "RTCEncodedAudioFrame", "__REACT_DEVTOOLS_GLOBAL_HOOK__", "ShadowRealm", "HTMLSlotElement", "DetachedViewControlEvent", "GeolocationPosition", "SiteBoundCredential", "MediaSource", "WebTransport", "GPUSupportedLimits", "ToggleEvent"];

const BCHK_FOUND = "52738db37a1ea50137e79e8181193ac872cd325ba5cacfbe7aab5b36b9c9879e7c0018dbd31a1832a8dc6528387b67451719dcd8b784a518904e3f07c69b9d30";
const BCHK_ABSENT = "3829ae9642df0d791e41d2159da28bd18d056afadf1bd70fc9222a473eaf58e860ff950e7bf35b66e4aa90b156c80c96913dbd9c23c7262e4adbc3ddd77ff263";

const PRESENT_APIS = new Set(["webkitRTCPeerConnection", "webkitRequestAnimationFrame", "chrome.runtime", "console.context", "SVGAnimationElement", "PasswordCredential", "ViewTransition", "MathMLElement", "WebKitCSSMatrix", "SVGTextPositioningElement", "XMLHttpRequestEventTarget", "TextDecoderStream", "WritableStream", "TransformStream", "TextTrackCue", "WeakRef", "VisualViewport", "StyleSheet", "RTCDtlsTransport", "Atomics", "StaticRange", "UIEvent", "SVGGeometryElement", "RTCDataChannel", "AbortController", "onanimationcancel", "IIRFilterNode", "RTCStatsReport", "MediaStreamTrack", "CropTarget", "BatteryManager", "LaunchQueue", "CSSFontPaletteValuesRule", "PushSubscriptionOptions", "RTCTrackEvent", "ServiceWorkerContainer", "WeakSet", "SVGFEDropShadowElement", "SharedWorker", "AudioSinkInfo", "Notification.prototype.image", "ContentVisibilityAutoStateChangeEvent", "PerformanceResourceTiming.prototype.renderBlockingStatus", "console.createTask", "PerformanceServerTiming", "structuredClone", "onslotchange", "EyeDropper", "URLPattern", "VideoFrame", "WritableStreamDefaultController", "CSSCounterStyleRule", "CustomStateSet", "ReadableStreamDefaultController", "XMLDocument.prototype.hasStorageAccess", "CryptoKey", "SubmitEvent", "MediaMetadata", "VideoPlaybackQuality", "ReadableStreamDefaultReader", "UserActivation", "FragmentDirective", "RTCRtpTransceiver.prototype.stop", "Scheduling", "EventCounts", "SourceBuffer", "RTCError", "MediaDeviceInfo", "RTCPeerConnectionIceErrorEvent", "RTCSctpTransport", "MediaSourceHandle", "RTCEncodedAudioFrame", "HTMLSlotElement", "GeolocationPosition", "MediaSource", "WebTransport", "GPUSupportedLimits", "ToggleEvent"]);

const PROFILE: Record<string, any> = {
	ua: DATADOME_UA,
	pf: "Win32",
	hc: 8,
	dvm: 8,
	mob: false,
	ts_mtp: 0,
	wbd: false,
	lg: "en-US",
	lgs: '["en-US","en"]',
	vnd: "Google Inc.",
	bid: "NA",
	glvd: "Google Inc. (NVIDIA)",
	glrd: "ANGLE (NVIDIA, NVIDIA GeForce RTX 3070 (0x00002484) Direct3D11 vs_5_0 ps_5_0, D3D11)",
	rs_w: 1920,
	rs_h: 1080,
	rs_cd: 24,
	ars_w: 1920,
	ars_h: 1040,
	br_oh: 1040,
	br_ow: 1920,
	br_w: 1920,
	br_h: 929,
	br_iw: 1920,
	br_ih: 929,
	pr: 1,
	cg_w: 1920,
	cg_h: 0,
	sg_w: 0,
	sg_h: 48,
	so: "landscape-primary",
	plu: "PDF Viewer,Chrome PDF Viewer,Chromium PDF Viewer,Microsoft Edge PDF Viewer,WebKit built-in PDF",
	plg: 5,
	plgne: true,
	plgre: true,
	plgof: false,
	plggt: false,
	plgod: false,
	mmt: "application/pdf,text/pdf",
	med: "defined",
	tz: -60,
	k_lyts: 48,
	k_lytk: "qwertyuiopasdfghjklzxcvbnm1234567890-=[];'#,./\\` ",
	nhi: "x86,64,false,,Windows,14.0.0,157.0.0.0,false",
	eva: 40,
	cokys: ",loadTimes,csi,app,runtime",
	stqe: 10737418240,
	stqu: 0,
	cssS: "4.93,13.26,9.01,0.22,4.57,2.12,14.38,6.39,7.07",
	css0: "33, 4, 4",
	css1: "0.218751, 0.0134708, -0.0191417, 0.00133113, -0.160945, 4.09828, 1.04485, -0.0726597, 0.28419, -1.99897, 1.84097, -0.128023, 4.08665, -28.7452, 26.4731, -0.840966",
	cssH: "0px",
	csssp: "",
	niet: "4g",
	nid: 10,
	nisd: false,
};

const VIDEO_CODECS: Record<string, any> = {
	vco: "",
	vcots: false,
	vch: "probably",
	vchts: true,
	vcw: "probably",
	vcwts: true,
	vc3: "maybe",
	vc3ts: false,
	vcmp: "",
	vcmpts: false,
	vc1: "probably",
	vc1ts: true,
	vcmk: "maybe",
	vcmkuts: false,
	vcq: "",
	vcqts: false,
};

const AUDIO_CODECS: Record<string, any> = {
	aco: "probably",
	acots: false,
	acmp: "probably",
	acmpts: true,
	acmpu: "maybe",
	acmputs: false,
	acw: "probably",
	acwts: false,
	acma: "maybe",
	acmats: false,
	acaa: "probably",
	acaats: true,
	ac3: "",
	ac3ts: false,
	acf: "probably",
	acfts: false,
	acmp4: "maybe",
	acmp4ts: false,
	acmp3: "probably",
	acmp3ts: false,
	acwm: "maybe",
	acwmts: false,
};

const FEATURES: Record<string, any> = {
	pro_t: true,
	wglo: true,
	prso: true,
	wbst: true,
	psn: true,
	edp: true,
	addt: true,
	wsdc: true,
	ccsr: true,
	nuad: true,
	bcda: false,
	idn: true,
	capi: false,
	svde: false,
	vpbq: true,
};

const BOT_CHECKS: Record<string, any> = {
	awe: false,
	phe: false,
	dat: false,
	nm: false,
	geb: false,
	sqt: false,
	spwn: false,
	emt: false,
};

function djb2Hash(s: string): number {
	let t = 0;
	for (let i = 0; i < s.length; i++) {
		t = ((t << 5) - t + s.charCodeAt(i)) | 0;
	}
	return (t + 2147483648) >>> 0;
}

const rand = (n: number) => Math.floor(Math.random() * n);
const randFloat = (min: number, max: number, prec: number) => roundFloat(min + Math.random() * (max - min), prec);
const roundFloat = (v: number, prec: number) => {
	const p = Math.pow(10, prec);
	return Math.round(v * p) / p;
};
const str = (v: any): string => (v === null || v === undefined ? "" : String(v));

function generateNavTiming(): Record<string, any> {
	const dns = randFloat(0, 3, 1);
	const tcp = randFloat(0, 5, 1);
	const tls = randFloat(3, 15, 6);
	const requestStart = randFloat(0, 5, 6);
	const responseTime = randFloat(80, 600, 6);
	const firstInterim = randFloat(-10, 5, 6);
	const swTime = randFloat(0, 5, 6);

	const encodedSize = 200000;
	const decodedSize = encodedSize + rand(250001) + 50000;
	const compressionDiff = decodedSize - encodedSize;

	const domInteractive = randFloat(500, 2000, 6);
	const dclDuration = randFloat(0.2, 5, 6);
	const loadEventDuration = randFloat(0, 2, 1);
	const domCompleteOffset = randFloat(0, 100, 1);

	const connectEnd = tcp + tls;
	const secureDiff = connectEnd - tcp;
	const ntEsc = secureDiff > 0 ? randFloat(0, 2, 6) : 0.0;

	let ttrdDenom = connectEnd - tcp;
	if (ttrdDenom <= 0) ttrdDenom = 1;
	const ttrdNumer = responseTime - ttrdDenom;
	const ntTtrd = connectEnd - tcp > 0 ? roundFloat(ttrdNumer / ttrdDenom, 6) : null;

	return {
		nt_tcp: roundFloat(tcp, 1),
		nt_dns: roundFloat(dns, 1),
		nt_rd: 0,
		nt_irt: roundFloat(firstInterim, 6),
		nt_rt: roundFloat(responseTime, 6),
		nt_tls: roundFloat(tls, 6),
		nt_ttf: roundFloat(responseTime + swTime + 10, 6),
		nt_swt: roundFloat(swTime, 6),
		nt_csd: compressionDiff,
		nt_nhp: "h2",
		nt_rdc: 0,
		nt_it: "navigation",
		nt_prs: roundFloat(requestStart, 6),
		nt_esc: ntEsc,
		nt_ttrd: ntTtrd,
		nt_le: roundFloat(loadEventDuration, 1),
		nt_dcle: roundFloat(dclDuration, 6),
		nt_di: roundFloat(domInteractive, 6),
		nt_dc: roundFloat(domCompleteOffset, 1),
	};
}

function generateTrrd(): number {
	const sqrt2 = Math.sqrt(2);
	const r1 = Math.random();
	const r2 = Math.random();
	const r3 = Math.random();
	const r4 = Math.random();

	const e = Math.sqrt(Math.abs(Math.sin((Math.PI / 90) * 100 - (40 * r1 * (Math.PI / 180)) / 2) + Math.cos(100 * sqrt2 * (Math.PI / 180)) * Math.sin((Math.PI / 180) * 40 - (100 * r2 * (Math.PI / 75)) / 2)));

	const cVal = r3 * Math.sqrt(Math.abs(1 - Math.sin(40 * r4 * (Math.PI / 90) - (100 * sqrt2 * (Math.PI / 180)) / 2) + Math.cos(3.7055555555555557) * Math.random() * Math.sin((Math.PI / 180) * 60 - ((Math.PI / 45) * 100) / 2)));
	return Math.atan2(e, cVal);
}

function generateBchk(): string {
	let out = "";
	for (let i = 0; i < BCHK_APIS.length; i++) {
		out += PRESENT_APIS.has(BCHK_APIS[i]) ? BCHK_FOUND[i % BCHK_FOUND.length] : BCHK_ABSENT[i % BCHK_ABSENT.length];
	}
	return out;
}

function generateErrorStacks(tagsUrl: string): Record<string, any> {
	const line = 2;
	const colT = rand(2001) + 99000;
	const colB1 = rand(2001) + 77000;
	const colB2 = rand(2001) + 98000;
	const colB3 = rand(2001) + 105000;

	const fullStack = `Error\nat y1 (${tagsUrl}:${line}:${colT})\nat ${tagsUrl}:${line}:${colB1}\nat ${tagsUrl}:${line}:${colB2}\nat ${tagsUrl}:${line}:${colB3}`;
	const ccsT = fullStack.slice(0, 150);
	const ccsB = fullStack.length > 150 ? fullStack.slice(-150) : fullStack;
	const ccsV = new Bun.CryptoHasher("sha256").update(fullStack).digest("hex");

	return { ccsT, ccsB, ccsH: djb2Hash(fullStack), ccsV };
}

function computeFph(): number {
	const parts = [str(PROFILE.glrd), str(PROFILE.glvd), str(PROFILE.ua), str(PROFILE.hc), str(PROFILE.lgs), str(PROFILE.ts_mtp), str(PROFILE.pf), str(PROFILE.br_oh), str(PROFILE.br_ow), "", "", "", "", str(PROFILE.dvm)];
	return djb2Hash(parts.join(""));
}

function computeSignalChecksums(p: Record<string, any>): {
	sgb: string;
	sgd: string;
	sgc: string;
} {
	let L = 0;
	let P = 0;
	let j = 0;
	const T = (v: any) => {
		const h = djb2Hash(str(v));
		L = (L ^ h) | 0;
		j = (j ^ h) | 0;
	};
	const S = (v: any) => {
		const h = djb2Hash(str(v));
		P = (P ^ h) | 0;
		j = (j ^ h) | 0;
	};
	const m = (v: any) => {
		const h = djb2Hash(str(v));
		j = (j ^ h) | 0;
	};

	T(p.lgs);
	S(p.pf);
	S(str(p.ts_mtp) + "a");
	m(str(p.mob) + "bb");
	m(str(p.hc) + "ccc");
	m(str(p.dvm) + "dddd");
	S(p.tz);
	T(p.eva);
	T(p.wdifpnh);

	return { sgb: String(L >>> 0), sgd: String(P >>> 0), sgc: String(j >>> 0) };
}

function generateWdifpnh(): string {
	return String(rand(2294967296) + 1000000000);
}

export function buildSignals(origin: string, ddk?: string): Signal[] {
	const tagsUrl = ddk ? `https://js.datadome.co/tags.js?id=${ddk}` : origin + "/include/tags.js";
	const jset = Math.floor(Date.now() / 1000);
	const navTiming = generateNavTiming();
	const errorStacks = generateErrorStacks(tagsUrl);
	const wdifpnh = generateWdifpnh();
	const bchk = generateBchk();
	const brW = (PROFILE.br_w as number) + rand(101) - 50;
	const brH = (PROFILE.br_h as number) + rand(101) - 50;

	const payload: Record<string, any> = {
		log2: "gl,tzp",
		r3n: 33,
		glvd: PROFILE.glvd,
		glrd: PROFILE.glrd,
		nddc: 1,
		exp8: 0,
		plu: PROFILE.plu,
		plgod: PROFILE.plgod,
		plg: PROFILE.plg,
		plgne: PROFILE.plgne,
		plgre: PROFILE.plgre,
		plgof: PROFILE.plgof,
		plggt: PROFILE.plggt,
		bfr: false,
		hdn: false,
		br_w: brW,
		br_h: brH,
		br_iw: brW,
		br_ih: brH,
		ars_w: PROFILE.ars_w,
		ars_h: PROFILE.ars_h,
		rs_w: PROFILE.rs_w,
		rs_h: PROFILE.rs_h,
		rs_cd: PROFILE.rs_cd,
		cg_w: PROFILE.cg_w,
		cg_h: PROFILE.cg_h,
		sg_w: PROFILE.sg_w,
		sg_h: PROFILE.sg_h,
		pr: PROFILE.pr,
		so: PROFILE.so,
		trrd: generateTrrd(),
		ucdv: false,
		dp0: false,
		hcovdr: false,
		plovdr: false,
		ftsovdr: false,
		orf: "",
		dffls: "",
		niet: PROFILE.niet,
		nid: PROFILE.nid,
		nisd: PROFILE.nisd,
		...navTiming,
		lg: PROFILE.lg,
		isb: false,
		idp: true,
		crt: 0,
		vnd: PROFILE.vnd,
		bid: PROFILE.bid,
		med: PROFILE.med,
		pltod: false,
		wdifrm: false,
		npmtm: false,
		wdif: false,
		ccsT: errorStacks.ccsT,
		ccsB: errorStacks.ccsB,
		ccsH: errorStacks.ccsH,
		ccsV: errorStacks.ccsV,
		mmt: PROFILE.mmt,
		wdifpnh,
		...VIDEO_CODECS,
		cssS: PROFILE.cssS,
		css0: PROFILE.css0,
		css1: PROFILE.css1,
		cssH: PROFILE.cssH,
		csssp: PROFILE.csssp,
		muev: false,
		...FEATURES,
		bchk,
		tz: PROFILE.tz,
		ihdn: false,
		cdhf: false,
		eva: PROFILE.eva,
		cokys: PROFILE.cokys,
		ecpc: false,
		wop: false,
		pf: PROFILE.pf,
		hc: PROFILE.hc,
		br_oh: PROFILE.br_oh,
		br_ow: PROFILE.br_ow,
		ua: PROFILE.ua,
		wbd: PROFILE.wbd,
		ts_mtp: PROFILE.ts_mtp,
		mob: PROFILE.mob,
		lgs: PROFILE.lgs,
		dvm: PROFILE.dvm,
		ckwa: true,
		...AUDIO_CODECS,
		ocpt: false,
		mq: "aptr:fine, ahvr:hover",
		mq2: "cg:srgb, dr:standard, dm:browser",
		...BOT_CHECKS,
		nhi: PROFILE.nhi,
		k_lyts: PROFILE.k_lyts,
		k_lytk: PROFILE.k_lytk,
		bci: true,
		bcl: 1,
		bct: 0,
		bdt: null,
		stqe: PROFILE.stqe,
		stqu: PROFILE.stqu,
		isf: false,
		isf2: false,
		pw: false,
		pcb: false,
		arc: false,
		fai: false,
		gai: false,
		bbs3: false,
		dt: true,
		fph: computeFph(),
		jset,
		bpc: 1,
	};

	const checksums = computeSignalChecksums(payload);
	payload.sgb = checksums.sgb;
	payload.sgd = checksums.sgd;
	payload.sgc = checksums.sgc;

	const order = ["log2", "r3n", "glvd", "glrd", "nddc", "exp8", "plu", "plgod", "plg", "plgne", "plgre", "plgof", "plggt", "bfr", "hdn", "br_w", "br_h", "br_iw", "br_ih", "ars_w", "ars_h", "rs_w", "rs_h", "rs_cd", "cg_w", "cg_h", "sg_w", "sg_h", "pr", "so", "trrd", "ucdv", "dp0", "hcovdr", "plovdr", "ftsovdr", "orf", "dffls", "niet", "nid", "nisd", "nt_tcp", "nt_dns", "nt_rd", "nt_irt", "nt_rt", "nt_tls", "nt_ttf", "nt_swt", "nt_csd", "nt_nhp", "nt_rdc", "nt_it", "nt_prs", "nt_esc", "nt_ttrd", "nt_le", "nt_dcle", "nt_di", "nt_dc", "lg", "isb", "idp", "crt", "vnd", "bid", "med", "pltod", "wdifrm", "npmtm", "wdif", "ccsT", "ccsB", "ccsH", "ccsV", "mmt", "wdifpnh", "vco", "vcots", "vch", "vchts", "vcw", "vcwts", "vc3", "vc3ts", "vcmp", "vcmpts", "vc1", "vc1ts", "vcmk", "vcmkuts", "vcq", "vcqts", "cssS", "css0", "css1", "cssH", "csssp", "muev", "pro_t", "wglo", "prso", "wbst", "psn", "edp", "addt", "wsdc", "ccsr", "nuad", "bcda", "idn", "capi", "svde", "vpbq", "bchk", "tz", "ihdn", "cdhf", "eva", "cokys", "ecpc", "wop", "pf", "hc", "br_oh", "br_ow", "ua", "wbd", "ts_mtp", "mob", "lgs", "dvm", "ckwa", "aco", "acots", "acmp", "acmpts", "acmpu", "acmputs", "acw", "acwts", "acma", "acmats", "acaa", "acaats", "ac3", "ac3ts", "acf", "acfts", "acmp4", "acmp4ts", "acmp3", "acmp3ts", "acwm", "acwmts", "ocpt", "mq", "mq2", "awe", "phe", "dat", "nm", "geb", "sqt", "spwn", "emt", "nhi", "k_lyts", "k_lytk", "bci", "bcl", "bct", "bdt", "stqe", "stqu", "isf", "isf2", "pw", "pcb", "arc", "fai", "gai", "bbs3", "dt", "fph", "sgb", "sgd", "sgc", "jset", "bpc"];

	return order.map((key) => ({ key, value: payload[key] }));
}

export function parseChallenge(html: string): Record<string, any> | null {
	const m = html.match(/var dd\s*=\s*(\{[^}]*\})/);
	if (!m) return null;
	try {
		return JSON.parse(m[1].replace(/'/g, '"'));
	} catch {
		return null;
	}
}

export async function solveDatadome(pageUrl: string, challengeHtml?: string, ua: string = DATADOME_UA): Promise<string | null> {
	try {
		let html = challengeHtml;
		if (!html) {
			const res = await fetch(pageUrl, {
				headers: {
					"User-Agent": ua,
					Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
					"Accept-Language": "en-US,en;q=0.9",
				},
				signal: AbortSignal.timeout(15000),
			});
			html = await res.text();
		}

		const dd = parseChallenge(html);
		if (!dd?.hsh) return null;

		const origin = new URL(pageUrl).origin;
		const parsed = new URL(pageUrl);
		const cid = typeof dd.cookie === "string" ? dd.cookie : "";
		const ddk = String(dd.hsh);
		const signals = buildSignals(origin + "/", ddk);
		const jspl = encryptJspl(signals, ddk, cid);

		const referer = encodeURIComponent(pageUrl.slice(0, 1024));
		const requestPath = encodeURIComponent((parsed.pathname + parsed.search + parsed.hash).slice(0, 1024));
		const body = `jspl=${encodeURIComponent(jspl)}&eventCounters=${encodeURIComponent("[]")}&jsType=ch${cid ? "&cid=" + encodeURIComponent(cid) : ""}&ddk=${encodeURIComponent(ddk)}&Referer=${referer}&request=${requestPath}&responsePage=origin&ddv=${DDV}`;

		const res = await fetch(`https://js.datadome.co/js/?id=${encodeURIComponent(ddk)}`, {
			method: "POST",
			body,
			headers: {
				Accept: "*/*",
				"Accept-Language": "en-US,en;q=0.9",
				"Content-Type": "application/x-www-form-urlencoded",
				Origin: origin,
				Referer: pageUrl,
				"User-Agent": ua,
			},
			signal: AbortSignal.timeout(15000),
		});

		if (!res.ok) {
			try {
				await res.body?.cancel();
			} catch {}
			return null;
		}

		const json: any = await res.json();
		const match = String(json?.cookie ?? "").match(/datadome=([^;]+)/);
		return match ? match[1] : null;
	} catch {
		return null;
	}
}

const g = globalThis as any;
const cookies: Map<string, string> = g.__vgjr_datadome_cookies || (g.__vgjr_datadome_cookies = new Map<string, string>());
const inflight: Map<string, Promise<string | null>> = g.__vgjr_datadome_inflight || (g.__vgjr_datadome_inflight = new Map<string, Promise<string | null>>());

function isChallenge(status: number, body: string): boolean {
	return status === 403 || body.includes("captcha-delivery.com/i.js") || body.includes("captcha-delivery.com/c.js") || body.includes("var dd=");
}

async function fetchPage(url: string, ua: string, cookie: string | undefined, timeoutMs: number): Promise<{ status: number; text: string }> {
	const headers: Record<string, string> = {
		"User-Agent": ua,
		Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
		"Accept-Language": "en-US,en;q=0.9",
		"Sec-Fetch-Dest": "document",
		"Sec-Fetch-Mode": "navigate",
		"Sec-Fetch-Site": "none",
		"Sec-Fetch-User": "?1",
		"Upgrade-Insecure-Requests": "1",
	};
	if (cookie) headers.Cookie = `datadome=${cookie}`;
	const res = await fetch(url, {
		headers,
		signal: AbortSignal.timeout(timeoutMs),
		redirect: "follow",
	});
	return { status: res.status, text: await res.text() };
}

export async function fetchWithDatadome(url: string, ua: string = DATADOME_UA, timeoutMs: number = 20000): Promise<{ status: number; text: string } | null> {
	try {
		const host = new URL(url).host;
		let out = await fetchPage(url, ua, cookies.get(host), timeoutMs);

		if (isChallenge(out.status, out.text)) {
			let solved = inflight.get(host);
			if (!solved) {
				solved = solveDatadome(url, out.text, ua);
				inflight.set(host, solved);
				solved.finally(() => inflight.delete(host));
			}
			const cookie = await solved;
			if (cookie) {
				cookies.set(host, cookie);
				out = await fetchPage(url, ua, cookie, timeoutMs);
			}
		}

		return out;
	} catch {
		return null;
	}
}

let qqSessionCache: { cookie: string; guid: string; exp: number } | null = null;
let qqSessionInflight: Promise<{ cookie: string; guid: string }> | null = null;

const qqFreshGuid = (): string => {
	const hex = "0123456789ABCDEF";
	let out = "";
	const rnd = crypto.randomBytes(16);
	for (let i = 0; i < 32; i++) out += hex[rnd[i] & 15];
	return out;
};

/** QQ Music session jar (y.qq.com cookies + stable guid), cached for an hour. */
export const qqSession = async (): Promise<{
	cookie: string;
	guid: string;
}> => {
	const now = Date.now();
	if (qqSessionCache && qqSessionCache.exp > now) return { cookie: qqSessionCache.cookie, guid: qqSessionCache.guid };
	if (qqSessionInflight) return qqSessionInflight;
	qqSessionInflight = (async () => {
		try {
			let cookie = qqSessionCache?.cookie || "";
			try {
				const res = await fetch("https://y.qq.com/", {
					headers: { ...commonHeaders, Referer: "https://y.qq.com/" },
				});
				try {
					await res.body?.cancel();
				} catch {}
				const raw = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : res.headers.get("set-cookie");
				const harvested = normalizeCookies(raw as any);
				if (harvested) cookie = harvested;
			} catch {}
			if (!/(?:^|;\s*)guid=/.test(cookie)) {
				cookie = (cookie ? cookie + "; " : "") + "guid=" + qqFreshGuid();
			}
			const guid = /guid=([^;]+)/.exec(cookie)?.[1] || "";
			qqSessionCache = { cookie, guid, exp: Date.now() + 3600 * 1000 };
			return { cookie, guid };
		} finally {
			qqSessionInflight = null;
		}
	})();
	return qqSessionInflight;
};
