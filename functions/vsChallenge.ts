import { sign, verify } from "hono/jwt";
import { getCookie } from "hono/cookie";
import crypto from "crypto";
import type { Context } from "hono";

const vsJwtKey = (): string => {
	const key = process.env.MD_KEY;
	if (!key) throw new Error("Missing required environment variable: MD_KEY");
	return key;
};

export const VS_CHALLENGE_MAX_AGE = 300;
export const VS_COOKIE = "xf";
export const VS_COOKIE_MAX_AGE = 3600;

export const signVsChallenge = async (vs: string, ua: string): Promise<string> => {
	const now = Math.floor(Date.now() / 1000);
	return sign({ sub: "vs-challenge", vs, ua, iat: now, exp: now + VS_CHALLENGE_MAX_AGE }, vsJwtKey());
};

export const getVsTlsFingerprint = (c: Context): string | undefined => {
	if (!c.req.header("cf-ray")) return undefined;
	const ciphers = c.req.header("x-tls-ciphers") ?? "";
	const hello = c.req.header("x-tls-hello") ?? "";
	const extensions = c.req.header("x-tls-extensions") ?? "";
	if (!ciphers && !hello && !extensions) return undefined;
	return crypto.createHash("sha256").update(`${ciphers}|${hello}|${extensions}`).digest("hex");
};

export const signVsCookie = async (ua: string, fp?: string): Promise<string> => {
	const now = Math.floor(Date.now() / 1000);
	return sign(
		{
			sub: "vs",
			ua,
			...(fp ? { fp } : {}),
			iat: now,
			exp: now + VS_COOKIE_MAX_AGE,
			n: crypto.randomBytes(8).toString("base64url"),
		},
		vsJwtKey(),
	);
};

export const verifyVsCookie = async (c: Context): Promise<boolean> => {
	try {
		const token = getCookie(c, VS_COOKIE);
		if (!token) return false;
		const payload: any = await verify(token, vsJwtKey(), "HS256");
		if (payload?.sub !== "vs") return false;
		if (payload?.ua !== (c.req.header("user-agent") ?? "")) return false;
		if (typeof payload?.fp === "string" && payload.fp) {
			const cur = getVsTlsFingerprint(c);
			if (cur && cur !== payload.fp) return false;
		}
		return true;
	} catch {
		return false;
	}
};
