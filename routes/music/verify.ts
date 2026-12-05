import { Hono } from "hono";
import type { Context } from "hono";
import crypto from "crypto";
import config from "../../config.json" with { type: "json" };
import { obfuscate } from "altcha-lib/obfuscation";
import { deriveKey } from "altcha-lib/algorithms/scrypt";
import { verifyAltchaCookie } from "../../functions/altchaChallenge.js";
import { zzqfUnseal, ipToNumber } from "../../functions/musicChallenges.js";
import { consumeMusicVsSession, hasMusicVsSession, MUSIC_VS_CHANNEL, signMusicVsToken } from "../../functions/musicVsChallenge.js";

const app = new Hono();

const ac: any = (config as any).altcha ?? {};

const REVEAL_TICKET_TTL = 60_000;
const REVEAL_TICKET_MAX = 1000;
const revealTickets = new Map<string, number>();

const ticketKey = (s: string): string => crypto.createHash("sha256").update(s).digest("hex");

const pruneRevealTickets = (): void => {
	const now = Date.now();
	for (const [key, exp] of revealTickets) if (exp <= now) revealTickets.delete(key);
};

/** Issue a one-time ticket for an obfuscated blob, valid only for the reveal iframe. */
const issueRevealTicket = (s: string): void => {
	pruneRevealTickets();
	if (revealTickets.size >= REVEAL_TICKET_MAX) {
		const oldest = revealTickets.keys().next().value;
		if (oldest !== undefined) revealTickets.delete(oldest);
	}
	revealTickets.set(ticketKey(s), Date.now() + REVEAL_TICKET_TTL);
};

/** Consume a reveal ticket: only a blob actually issued by /verify/token gets the page, once. */
const consumeRevealTicket = (s: string): boolean => {
	pruneRevealTickets();
	const key = ticketKey(s);
	const exp = revealTickets.get(key);
	if (!exp) return false;
	revealTickets.delete(key);
	return exp > Date.now();
};

const VERIFY_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><meta name="color-scheme" content="dark" /><title>Browser verification</title><script>window.opener=null</script><link rel="modulepreload" href="/altcha.js" /><style>*{box-sizing:border-box}html,body{height:100%}body{margin:0;min-height:100dvh;display:flex;align-items:flex-start;padding:clamp(24px,6vw,40px);background:#0b0704;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#fff}main{max-width:420px}h1{margin:0 0 12px;font-size:19px}p{font-size:13px;line-height:1.4;color:#d8d2cc}altcha-widget{display:block;margin-top:16px}</style></head><body><main><h1>Verifying your browser</h1><p hidden></p><altcha-widget challenge="/altcha/challenge" auto="onload" display="standard" workers="2" hide-logo></altcha-widget></main><script type="module" src="/altcha.js"></script><script type="module">const w=document.querySelector("altcha-widget");const msg=document.querySelector("p");const heading=document.querySelector("h1");const params=new URLSearchParams(location.search);const suffix="?id={{KVZQ}}&sid={{KSZQ}}";let done=false;const fail=(text)=>{if(done)return;done=true;if(msg){msg.hidden=false;msg.textContent=text}};const go=async()=>{if(done)return;done=true;try{const res=await fetch("/music/verify/token"+suffix,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});const data=await res.json();if(!res.ok||!data.s)throw new Error(data.error||"Verification failed");if(heading)heading.textContent="Just a moment...";const frame=document.createElement("iframe");frame.src="/music/verify/reveal?s="+encodeURIComponent(data.s);frame.style.display="none";document.body.appendChild(frame);const reveal=await new Promise((resolve,reject)=>{const cleanup=()=>{window.removeEventListener("message",onMessage);frame.remove();};const onMessage=(e)=>{if(e.origin!==location.origin)return;if(e.data&&e.data.type==="music-token-revealed"){cleanup();resolve(e.data.token);}else if(e.data&&e.data.type==="music-reveal-error"){cleanup();reject(new Error(e.data.error||"Reveal failed"));}};window.addEventListener("message",onMessage);setTimeout(()=>{cleanup();reject(new Error("Token reveal timed out"))},60000);});if(heading)heading.textContent="Verified";const channel=new BroadcastChannel(${JSON.stringify(MUSIC_VS_CHANNEL)});channel.postMessage({type:"music-vs-verified",token:reveal});window.close();if(msg){msg.hidden=false;msg.textContent="Verified. You can close this tab."}}catch(e){fail((e&&e.message)||"Verification failed. Close this tab and retry.")}};const attach=()=>{if(!w)return;w.addEventListener("verified",go);w.addEventListener("error",()=>fail("Verification failed. Close this tab and retry."));if(typeof w.getState==="function"&&w.getState()==="verified")go()};if(document.readyState==="complete")attach();else window.addEventListener("load",attach);</script></body></html>`;

const REVEAL_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Token reveal</title><script src="/altcha/obfuscation.js"></script><script type="module" src="/altcha.js"></script></head><body><altcha-widget id="zzOb" data-obfuscated="" hide-logo><button>Reveal token</button></altcha-widget><script type="module">const host=document.querySelector("#zzOb");const s=new URLSearchParams(location.search).get("s")||"";const send=(type,extra)=>window.parent.postMessage({type,...extra},location.origin);if(!s){send("music-reveal-error",{error:"Missing obfuscated data"});}else{const obs=new MutationObserver(()=>{const m=(host.innerText||"").match(/eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+/);if(m){obs.disconnect();send("music-token-revealed",{token:m[0]});}});obs.observe(host,{childList:true,subtree:true,characterData:true});host.setAttribute("data-obfuscated",s);host.verify().catch(e=>send("music-reveal-error",{error:String(e)}));setTimeout(()=>{obs.disconnect();send("music-reveal-error",{error:"Token reveal timed out"})},60000);}</script></body></html>`;

app.get("/verify/reveal", (c: Context) => {
	const s = c.req.query("s");
	if (!s || !consumeRevealTicket(s)) return c.body(null, 404);
	c.header("Cache-Control", "no-store");
	c.header("Content-Type", "text/html; charset=utf-8");
	return c.body(REVEAL_PAGE);
});

app.get("/verify", (c) => {
	const payloadRaw = c.req.query("v");
	const payload = payloadRaw ? (zzqfUnseal(payloadRaw) as { p?: unknown; id?: unknown; sid?: unknown } | null) : null;
	const id = typeof payload?.id === "string" ? payload.id : undefined;
	const sid = typeof payload?.sid === "string" ? payload.sid : undefined;
	if (payload?.p !== "/music/verify" || !id || !sid || !hasMusicVsSession(id, sid)) return c.body(null, 404);
	c.header("Cache-Control", "no-store");
	c.header("Content-Type", "text/html; charset=utf-8");
	const rendered = VERIFY_PAGE.replace("{{KVZQ}}", encodeURIComponent(id)).replace("{{KSZQ}}", encodeURIComponent(sid));
	return c.body(rendered);
});

app.get("/verify/token", async (c) => {
	c.header("Cache-Control", "no-store");
	if (!consumeMusicVsSession(c, c.req.query("id"), c.req.query("sid"))) return c.body(null, 404);
	if (!(await verifyAltchaCookie(c))) return c.json({ error: "Verification required" }, 403);
	try {
		const ua = c.req.header("user-agent") ?? "";
		const ip = ipToNumber(c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || "127.0.0.1");
		const token = await signMusicVsToken(ua, ip);
		const obfuscated = await obfuscate(token, {
			algorithm: ac.algorithm ?? "SCRYPT",
			cost: ac.cost ?? 4,
			memoryCost: ac.memoryCost ?? 4,
			parallelism: ac.parallelism ?? 1,
			keyLength: ac.keyLength ?? 32,
			counterMin: ac.counterMin ?? 20,
			counterMax: ac.counterMax ?? 200,
			deriveKey,
		});
		issueRevealTicket(obfuscated);
		return c.json({ s: obfuscated });
	} catch (e: any) {
		return c.json({ error: e?.message || "Token issuance failed" }, 500);
	}
});

export default app;
