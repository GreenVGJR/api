import { Hono } from "hono";
import type { Context } from "hono";
const app = new Hono();

import { applyVsChallenge, rateLimit } from "../../functions/httpRequest.js";
import { getIpHash, mimeExtension, storeProxyImage } from "../../functions/imageProxy.js";
import { duckImage } from "../../functions/request.js";

function proxyImageUrl(c: Context, buffer: Buffer, mime: string): string {
	const id = storeProxyImage(buffer, mime, c.req.path);
	const ip = c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "";
	const ipHash = getIpHash(ip);
	const fwdProto = (c.req.header("x-forwarded-proto") || "").split(",")[0].trim();
	const url = new URL(c.req.url);
	const proto = fwdProto || url.protocol.replace(":", "");
	const host = c.req.header("host") || url.host;
	return `${proto}://${host}/a/g/${ipHash}/img/${id}.${mimeExtension(mime)}`;
}

app.get("/ai-image/gpt", async (c) => {
	const prompt = c.req.query("prompt");
	if (prompt === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (prompt.trim() === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}

	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;

	await rateLimit();
	c.header("X-Route", "duck.ai");

	const partial: any[] = [];
	try {
		const result = await duckImage(prompt, (image) => {
			partial.push({
				url: proxyImageUrl(c, image.buffer, image.mime),
				width: image.width,
				height: image.height,
				format: image.format,
				mime: image.mime,
			});
		});

		if ("error" in result) {
			return c.json({ error: result.error }, 202);
		}

		return c.json({
			data: {
				partial,
				final: {
					url: proxyImageUrl(c, result.buffer, result.mime),
					width: result.width,
					height: result.height,
					format: result.format,
					mime: result.mime,
					generationDurationMs: result.generationDurationMs,
					imageModelDisplayName: result.imageModelDisplayName,
					title: result.title,
				},
			},
		});
	} catch (error) {
		return c.json({ error: error instanceof Error ? error.message : String(error) }, 202);
	}
});

export default app;
