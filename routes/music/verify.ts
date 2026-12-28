import { Hono } from "hono";
import type { Context } from "hono";
import crypto from "crypto";
import config from "../../config.json" with { type: "json" };
import { zzqfUnseal, ipToNumber } from "../../functions/musicChallenges.js";
import { consumeMusicVsSession, hasMusicVsSession, MUSIC_VS_CHANNEL, signMusicVsToken } from "../../functions/musicVsChallenge.js";
import { buildInlineWasmClientScript, getMusicWasmLaunch, getMusicWasmMode, verifyMusicWasmProof, musicWasmStats } from "../../functions/musicWasmChallenge.js";
import { VS_COOKIE, VS_COOKIE_MAX_AGE, getVsTlsFingerprint, signVsCookie } from "../../functions/vsChallenge.js";

const app = new Hono();

const VERIFY_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><link rel="icon" href="data:," /><style>html,body{background:#000}</style><title>Verifying your browser</title></head><body><script>{{INLINE_CLIENT}}</script></body></html>`;

app.get("/verify", (c) => {
	const payloadRaw = c.req.query("v");
	const payload = payloadRaw
		? (zzqfUnseal(payloadRaw) as {
				p?: unknown;
				id?: unknown;
				sid?: unknown;
			} | null)
		: null;
	const id = typeof payload?.id === "string" ? payload.id : undefined;
	const sid = typeof payload?.sid === "string" ? payload.sid : undefined;
	if (payload?.p !== "/music/verify" || !id || !sid || !hasMusicVsSession(id, sid)) return c.body(null, 404);
	c.header("Cache-Control", "no-store");
	c.header("Content-Type", "text/html; charset=utf-8");
	const wasmMode = getMusicWasmMode();
	const launch = wasmMode === "off" ? null : getMusicWasmLaunch(id, sid);
	if (wasmMode === "enforce" && !launch) return c.body(null, 404);
	const rendered = VERIFY_PAGE.replaceAll("{{KVZQ}}", encodeURIComponent(id))
		.replaceAll("{{KSZQ}}", encodeURIComponent(sid))
		.replaceAll("{{WASM_PROGRAM}}", launch ? encodeURIComponent(launch.programB64) : "")
		.replaceAll("{{WASM_NONCE}}", launch ? encodeURIComponent(launch.nonce) : "")
		.replaceAll("{{WASM_IP}}", launch ? encodeURIComponent(launch.ip) : "")
		.replaceAll("{{WASM_MODE}}", wasmMode)
		.replace(/\{\s*\{\s*INLINE_CLIENT\s*;?\s*\}\s*\}/g, () =>
			buildInlineWasmClientScript(
				launch
					? {
							i: id,
							s: sid,
							p: launch.programB64,
							n: launch.nonce,
							ip: launch.ip,
							m: wasmMode,
							u: "/music/verify/token",
							a: "close",
						}
					: {
							i: id,
							s: sid,
							m: wasmMode,
							u: "/music/verify/token",
							a: "close",
						},
				launch?.spec ?? null,
			),
		);
	return c.body(rendered);
});

app.on(["GET", "POST"], "/verify/token", async (c) => {
	c.header("Cache-Control", "no-store");
	const body: Record<string, string> = c.req.method === "POST" ? ((await c.req.parseBody().catch(() => ({}))) as Record<string, string>) : {};
	const q = (k: string) => (typeof body[k] === "string" ? body[k] : c.req.query(k));
	if (!consumeMusicVsSession(c, q("id"), q("sid"))) return c.body(null, 404);
	const reqUa = c.req.header("user-agent") ?? "";
	const reqIp = String(ipToNumber(c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || "127.0.0.1"));
	const wasmMode = getMusicWasmMode();
	if (wasmMode !== "off" && (q("wasmProof") !== undefined || wasmMode === "enforce")) {
		const wasmOk = verifyMusicWasmProof({
			id: q("id"),
			sid: q("sid"),
			ua: reqUa,
			ip: reqIp,
			canvas: q("canvas"),
			proof: q("wasmProof"),
			counter: q("counter"),
			agg: q("agg"),
		});
		if (wasmMode === "shadow") console.log("[music-wasm] shadow " + (wasmOk ? "pass" : "fail") + " attempts=" + musicWasmStats.attempts + " pass=" + musicWasmStats.pass + " fail=" + musicWasmStats.fail);
		if (wasmMode === "enforce" && !wasmOk) return c.json({ error: "Verification required" }, 403);
	}
	try {
		const token = await signMusicVsToken(reqUa, reqIp);
		const xfCookie = await signVsCookie(reqUa, getVsTlsFingerprint(c));
		c.header("Set-Cookie", `${VS_COOKIE}=${xfCookie}; Path=/; SameSite=Lax; Max-Age=${VS_COOKIE_MAX_AGE}`);
		return c.json({ token });
	} catch (e: any) {
		return c.json({ error: e?.message || "Token issuance failed" }, 500);
	}
});

export default app;
