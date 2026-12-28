import { Hono } from "hono";
const app = new Hono();

import { bloodScreenshot } from "../../functions/bloodBrowser.js";
import { applyVsChallenge } from "../../functions/httpRequest.js";
import { proxyRedirect } from "../../functions/imageProxy.js";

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

	const width = parseInt(c.req.query("width") || "", 10);
	const height = parseInt(c.req.query("height") || "", 10);
	const scale = parseFloat(c.req.query("scale") || "");
	const quality = parseInt(c.req.query("quality") || "", 10);
	const timeout = parseInt(c.req.query("timeout") || "", 10);

	let result;
	try {
		result = await bloodScreenshot({
			url,
			width: Number.isFinite(width) && width > 0 ? width : undefined,
			height: Number.isFinite(height) && height > 0 ? height : undefined,
			scale: Number.isFinite(scale) && scale > 0 ? scale : undefined,
			fullPage: c.req.query("fullPage") === "true" || c.req.query("full_page") === "true",
			format: (c.req.query("format") as any) || undefined,
			quality: Number.isFinite(quality) && quality > 0 ? quality : undefined,
			selector: c.req.query("selector") || undefined,
			waitUntil: c.req.query("waitUntil") || c.req.query("wait_until") || undefined,
			waitSelector: c.req.query("waitSelector") || c.req.query("wait_selector") || c.req.query("wait") || undefined,
			dark: c.req.query("dark") === undefined ? undefined : c.req.query("dark") !== "false",
			timeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : 60000,
		});
	} catch (e: any) {
		return c.json({ error: `Screenshot failed: ${e?.message || String(e)}` }, 502);
	}

	if (!result.ok) {
		return c.json({ error: result.detail || result.error }, 502);
	}

	c.header("X-Route", "blood-browser");
	return await proxyRedirect(c, result.buffer, result.mime);
});

export default app;
