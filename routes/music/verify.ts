import { Hono } from "hono";
import type { Context } from "hono";
import crypto from "crypto";
import config from "../../config.json" with { type: "json" };
import { zzqfUnseal, ipToNumber } from "../../functions/musicChallenges.js";
import { consumeMusicVsSession, hasMusicVsSession, MUSIC_VS_CHANNEL, signMusicVsToken } from "../../functions/musicVsChallenge.js";
import { buildInlineWasmClientScript, getMusicWasmLaunch, getMusicWasmMode, verifyMusicWasmProof, musicWasmStats } from "../../functions/musicWasmChallenge.js";
import { VS_COOKIE, VS_COOKIE_MAX_AGE, getVsTlsFingerprint, signVsCookie } from "../../functions/vsChallenge.js";

const app = new Hono();

const VERIFY_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" /><meta name="robots" content="noindex" /><meta name="color-scheme" content="dark" /><meta name="theme-color" content="#0a0718" /><link rel="icon" href="data:," /><title>Verifying your browser</title><style> * { box-sizing: border-box; } html { background: #0a0718; } body { margin: 0; background: #0a0718; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; } .wrap { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; padding: max(6vh, env(safe-area-inset-top)) 0 max(4vh, env(safe-area-inset-bottom)); } .head, .info { padding: 0 max(7vw, env(safe-area-inset-right)) 0 max(7vw, env(safe-area-inset-left)); } h1 { margin: 0; font-size: clamp(22px, 2.8vw, 36px); line-height: 1.12; font-weight: 750; letter-spacing: -.035em; } .head, .info { text-align: right; } .sub { margin-top: 10px; font-size: clamp(14px, 1.6vw, 17px); color: #bcaecd; } .dots { display: inline-block; width: 1.2em; } .dots::after { content: "..."; display: inline-block; animation: dots 1.6s steps(4, jump-none) infinite; } .fluted { position: relative; width: 100%; height: min(46vh, 380px); min-height: 160px; margin: auto; } .fluted canvas { position: absolute; inset: 0; width: 100%; height: 100%; } .info { font-size: 13px; line-height: 1.55; color: #bcaecd; } @keyframes dots { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } } @media (prefers-reduced-motion: reduce) { .dots::after { animation: none; } } </style></head><body><main class="wrap"><div class="head" role="status"><h1>Making sure<br />you're not a bot</h1><div class="sub">Just a moment<span class="dots" aria-hidden="true"></span></div></div><div class="fluted" aria-hidden="true"><canvas id="fluted"></canvas></div><footer class="info">Managed by VGJR</footer></main><script> (() => { const canvas = document.getElementById("fluted"); const ctx = canvas.getContext("2d"); const stops = [ [0, "#0a0718"], [0.18, "#2b1a6b"], [0.32, "#7b3fd1"], [0.45, "#ffe3f4"], [0.57, "#e0459b"], [0.74, "#8c1c5c"], [1, "#0a0718"], ]; const RIBS = 8; function draw() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); const W = canvas.width, H = canvas.height; const rib = W / RIBS; const band = H * 0.72; for (let x = 0; x < W; x++) { const u = (x % rib) / rib; const top = (x / W) * H * 0.14 + u * H * 0.14; const g = ctx.createLinearGradient(0, top, 0, top + band); for (const [at, color] of stops) g.addColorStop(at, color); ctx.fillStyle = g; ctx.fillRect(x, 0, 1, H); } for (let i = 0; i < RIBS; i++) { const x = i * rib; const shade = ctx.createLinearGradient(x, 0, x + rib, 0); shade.addColorStop(0, "rgba(10,7,24,0)"); shade.addColorStop(0.5, "rgba(10,7,24,0.08)"); shade.addColorStop(1, "rgba(10,7,24,0.82)"); ctx.fillStyle = shade; ctx.fillRect(x, 0, rib, H); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(x, 0, dpr, H); } } new ResizeObserver(draw).observe(canvas); })(); </script><script>{{INLINE_CLIENT}}</script><script> window.addEventListener("beforeunload", () => { const dots = document.getElementsByClassName("dots")[0]; if (dots) { const style = document.createElement("style"); style.textContent = ".dots::after{animation:none !important}"; document.head.appendChild(style); } setTimeout(() => { document.documentElement.style.background = "#000"; document.documentElement.innerHTML = ""; }, 5000); }); </script></body></html>`;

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
		const xfCookie = await signVsCookie(reqUa, getVsTlsFingerprint(c), { path: c.req.path });
		c.header("Set-Cookie", `${VS_COOKIE}=${xfCookie}; Path=/; SameSite=Lax; Max-Age=${VS_COOKIE_MAX_AGE}`);
		return c.json({ token });
	} catch (e: any) {
		return c.json({ error: e?.message || "Token issuance failed" }, 500);
	}
});

export default app;
