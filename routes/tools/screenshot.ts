import { Hono } from "hono";
const app = new Hono();

import { lookup as dnsLookup } from "dns/promises";
import { isIP as netIsIP } from "net";
import { bloodScreenshot } from "../../functions/bloodBrowser.js";
import { applyVsChallenge, rateLimit } from "../../functions/httpRequest.js";
import { proxyRedirect } from "../../functions/imageProxy.js";

function isPrivateIpv4(ip: string): boolean {
	const p = ip.split(".").map(Number);
	if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
	const [a, b] = p;
	return a === 0 || a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
}

function isPrivateIp(ip: string): boolean {
	if (netIsIP(ip) === 4) return isPrivateIpv4(ip);
	if (netIsIP(ip) === 6) {
		const lower = ip.toLowerCase();
		if (lower === "::1" || lower === "::") return true;
		if (/^fe[89ab]/.test(lower)) return true;
		if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
		const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
		if (mapped) return isPrivateIpv4(mapped[1]);
		return false;
	}
	return true;
}

function isLocalHostValue(host: string | undefined): boolean {
	let h = (host || "").toLowerCase().trim();
	if (h.startsWith("[")) h = h.slice(1).split("]")[0] || "";
	else h = h.split(":")[0] || "";
	return h === "localhost" || h.endsWith(".local") || (netIsIP(h) !== 0 && isPrivateIp(h));
}

async function assertPublicScreenshotUrl(parsed: URL): Promise<boolean> {
	if (parsed.username || parsed.password) return false;
	if (parsed.port && !((parsed.protocol === "http:" && parsed.port === "80") || (parsed.protocol === "https:" && parsed.port === "443"))) return false;
	const host = parsed.hostname.toLowerCase();
	if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".lan")) return false;
	if (netIsIP(host)) return !isPrivateIp(host);
	try {
		const addrs = await dnsLookup(host, { all: true });
		return addrs.length > 0 && addrs.every((a) => !isPrivateIp(a.address));
	} catch {
		return false;
	}
}

app.get("/screenshot", async (c) => {
	const url = c.req.query("url");
	if (url === undefined) {
		return c.json({ error: "Missing parameter required: url" }, 202);
	} else if (url.trim() === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}

	let parsed: URL;
	try {
		parsed = new URL(url);
		if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("bad protocol");
	} catch {
		return c.json({ error: "Invalid url" }, 202);
	}

	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;

	if (process.env.SCREENSHOT_ALLOW_LOCAL !== "1" && isLocalHostValue(c.req.header("host"))) {
		return c.json({ error: "Screenshot disabled on this host" }, 202);
	}
	if (!(await assertPublicScreenshotUrl(parsed))) {
		return c.json({ error: "Invalid url" }, 202);
	}

	const width = parseInt(c.req.query("width") || "", 10);
	const height = parseInt(c.req.query("height") || "", 10);
	const scale = parseFloat(c.req.query("scale") || "");
	const quality = parseInt(c.req.query("quality") || "", 10);
	const timeout = parseInt(c.req.query("timeout") || "", 10);

	const waitUntilRaw = c.req.query("waitUntil") || c.req.query("wait_until") || undefined;
	if (waitUntilRaw && !["settled", "settled-virtual", "load", "domcontentloaded", "networkidle", "networkidle0", "networkidle2"].includes(waitUntilRaw)) {
		return c.json({ error: `Invalid waitUntil "${waitUntilRaw}"` }, 202);
	}
	const formatRaw = (c.req.query("format") as any) || undefined;
	if (formatRaw && !["png", "jpeg", "jpg"].includes(String(formatRaw).toLowerCase())) {
		return c.json({ error: `Invalid format "${formatRaw}"` }, 202);
	}
	const selectorRaw = c.req.query("selector") || undefined;
	const waitSelectorRaw = c.req.query("waitSelector") || c.req.query("wait_selector") || c.req.query("wait") || undefined;
	if ((selectorRaw && selectorRaw.length > 500) || (waitSelectorRaw && waitSelectorRaw.length > 500)) {
		return c.json({ error: "Selector too long" }, 202);
	}

	await rateLimit();

	let result;
	try {
		result = await bloodScreenshot({
			url,
			width: Number.isFinite(width) && width > 0 ? width : undefined,
			height: Number.isFinite(height) && height > 0 ? height : undefined,
			scale: Number.isFinite(scale) && scale > 0 ? scale : undefined,
			fullPage: c.req.query("fullPage") === "true" || c.req.query("full_page") === "true",
			format: formatRaw,
			quality: Number.isFinite(quality) && quality > 0 ? Math.min(100, Math.max(1, quality)) : undefined,
			selector: selectorRaw,
			waitUntil: waitUntilRaw,
			waitSelector: waitSelectorRaw,
			dark: c.req.query("dark") === undefined ? undefined : c.req.query("dark") !== "false",
			timeoutMs: Number.isFinite(timeout) && timeout > 0 ? Math.min(timeout, 120_000) : 60000,
		});
	} catch (e: any) {
		return c.json({ error: `Screenshot failed: ${e?.message || String(e)}` }, 202);
	}

	if (!result.ok) {
		return c.json({ error: result.detail || result.error }, 202);
	}

	c.header("X-Route", "blood-browser");
	return await proxyRedirect(c, result.buffer, result.mime);
});

export default app;
