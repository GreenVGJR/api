import { Hono } from "hono";
import type { Context } from "hono";
import crypto from "crypto";
import config from "../../config.json" with { type: "json" };
import { zzqfUnseal, ipToNumber } from "../../functions/musicChallenges.js";
import { consumeMusicVsSession, hasMusicVsSession, MUSIC_VS_CHANNEL, signMusicVsToken } from "../../functions/musicVsChallenge.js";
import { buildInlineWasmClientScript, getMusicWasmLaunch, getMusicWasmMode, verifyMusicWasmProof, musicWasmStats } from "../../functions/musicWasmChallenge.js";
import { VS_COOKIE, VS_COOKIE_MAX_AGE, getVsTlsFingerprint, signVsCookie } from "../../functions/vsChallenge.js";

const app = new Hono();

const VERIFY_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><meta name="robots" content="noindex" /><link rel="icon" href="data:," /><style>html,body{margin:0;height:100%;background:#000}body{background:#000 url(/wf.webp) center/cover no-repeat;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff}.wrap{position:fixed;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:11vh 6vw 5vh;text-align:right;text-shadow:0 2px 18px rgba(0,0,0,.55)}h1{margin:0;font-size:clamp(22px,2.8vw,36px);line-height:1.12;font-weight:800;letter-spacing:-.01em}.sub{margin-top:10px;font-size:clamp(16px,2vw,22px);opacity:.88}.sub .dots::after{content:".";animation:dotsCycle 1.5s steps(1) infinite}@keyframes dotsCycle{0%{content:"."}33%{content:".."}66%{content:"..."}}.credits{margin-top:auto;font-size:13px;line-height:1.55;opacity:.78}.credits a{color:inherit}</style><title>Verifying your browser</title></head><body><div class="wrap"><div><h1>Making sure<br />you're not a bot</h1><div class="sub">Just a moment<span class="dots"></span></div></div><div class="credits">Photo by <a href="https://unsplash.com/@evgeny_karp97?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Evgeny Karpov</a> on <a href="https://unsplash.com/photos/purple-light-in-dark-window-sSlv6ZuGn3k?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Unsplash</a><br />Managed by VGJR</div></div><script>{{INLINE_CLIENT}}</script><script>window.addEventListener("beforeunload",()=>{document.documentElement.style.background="#000";document.documentElement.innerHTML="";});</script></body></html>`;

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
	c.header("Cache-Control", "no-store, no-transform");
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
