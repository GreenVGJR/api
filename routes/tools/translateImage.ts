import { Hono } from "hono";
const app = new Hono();

import { translateImage } from "../../functions/translateImage.js";
import { findLangCode } from "../../functions/request.js";
import { getIpHash, getProxyImage, getQueryImageId, mimeExtension, queryKey, setQueryImage, storeProxyImage } from "../../functions/imageProxy.js";
import { applyVsChallenge, dispatch, rateLimit } from "../../functions/httpRequest.js";
import { commonHeaders } from "../../functions/types/headers.js";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

type OverlayResult = { ok: true; id: string; mime: string; raw: Record<string, any> } | { ok: false; error: string };

function parseImageUrl(url: string): URL | null {
	try {
		const parsed = new URL(url);
		return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed : null;
	} catch {
		return null;
	}
}

async function generateOverlay(url: string, from: string, to: string, sourcePath?: string): Promise<OverlayResult> {
	const parsed = parseImageUrl(url);
	if (!parsed) return { ok: false, error: "Invalid image URL" };

	let res: Response;
	try {
		res = await fetch(parsed.toString(), {
			headers: { ...commonHeaders, Accept: "image/*,*/*;q=0.8" },
			redirect: "follow",
			signal: AbortSignal.timeout(20000),
		});
	} catch {
		return { ok: false, error: "Failed to fetch image" };
	}
	if (!res.ok) {
		return { ok: false, error: `Image fetch returned ${res.status}` };
	}

	const declared = Number(res.headers.get("content-length") || 0);
	if (declared > MAX_IMAGE_BYTES) {
		return { ok: false, error: "Image too large (max 10MB)" };
	}

	let bytes: Uint8Array;
	try {
		bytes = new Uint8Array(await res.arrayBuffer());
	} catch {
		return { ok: false, error: "Failed to read image" };
	}
	if (bytes.length === 0) {
		return { ok: false, error: "Empty image" };
	}
	if (bytes.length > MAX_IMAGE_BYTES) {
		return { ok: false, error: "Image too large (max 10MB)" };
	}

	const mime = res.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() || "";
	if (!mime.startsWith("image/")) {
		return { ok: false, error: "URL is not an image" };
	}
	const b64 = Buffer.from(bytes).toString("base64");

	let result;
	try {
		result = await translateImage(b64, mime, from, to);
	} catch (e) {
		let msg = (e as any)?.message || String(e);
		if (/cannot identify image file|BytesIO/i.test(msg)) msg = "Invalid image data";
		return { ok: false, error: `Translation bridge failed: ${msg}` };
	}

	if (!result?.ok) {
		let msg = result?.error || "Translation failed";
		if (/cannot identify image file|BytesIO/i.test(msg)) msg = "Invalid image data";
		return { ok: false, error: msg };
	}

	const { request_id: _requestId, ok: _ok, ...raw } = result;
	const overlayB64 = typeof raw.overlay_image === "string" ? raw.overlay_image : "";
	if (!overlayB64) {
		return { ok: false, error: "No overlay image returned" };
	}

	const overlayMime = typeof raw.overlay_mime_type === "string" ? raw.overlay_mime_type : "image/png";
	const id = storeProxyImage(Buffer.from(overlayB64, "base64"), overlayMime, sourcePath);
	setQueryImage(queryKey(url, from, to), id);
	delete raw.overlay_image;

	return { ok: true, id, mime: overlayMime, raw };
}

function requestOrigin(c: any): string {
	const fwdProto = (c.req.header("x-forwarded-proto") || "").split(",")[0].trim();
	const proto = fwdProto || new URL(c.req.url).protocol.replace(":", "");
	const host = c.req.header("host") || new URL(c.req.url).host;
	return `${proto}://${host}`;
}

function clientIpHash(c: any): string {
	const ip = c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "";
	return getIpHash(ip);
}

app.get("/translateImage", async (c) => {
	const url = c.req.query("url");
	if (url === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (url === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}

	if (!parseImageUrl(url)) return c.json({ error: "Invalid image URL" }, 202);

	const from = findLangCode(c.req.query("from")) || "auto";
	const to = findLangCode(c.req.query("to")) || "en";

	return dispatch(c, async () => {
		const result = await generateOverlay(url, from, to, c.req.path);
		if (!result.ok) {
			return { error: result.error };
		}

		const origin = requestOrigin(c);
		const overlayUrl = `${origin}/tools/translateImage/img?url=${encodeURIComponent(url)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;

		return { data: { ...result.raw, overlay_image: overlayUrl } };
	});
});

app.get("/translateImage/img", async (c) => {
	const url = c.req.query("url");
	if (url === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (url === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!parseImageUrl(url)) return c.json({ error: "Invalid image URL" }, 202);

	const from = findLangCode(c.req.query("from")) || "auto";
	const to = findLangCode(c.req.query("to")) || "en";
	const key = queryKey(url, from, to);

	await rateLimit();

	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;

	let id = getQueryImageId(key);
	if (!id) {
		const result = await generateOverlay(url, from, to, c.req.path);
		if (!result.ok) {
			return c.body(null, 404);
		}
		id = result.id;
	}

	const entry = getProxyImage(id);
	if (!entry) {
		return c.body(null, 404);
	}

	const location = `${requestOrigin(c)}/a/g/${clientIpHash(c)}/img/${id}.${mimeExtension(entry.mime)}`;
	return c.redirect(location, 302);
});

export default app;
