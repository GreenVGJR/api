import { Hono } from "hono";
const app = new Hono();

import { applyVsChallenge, dispatch } from "../../functions/httpRequest.js";
import { webLookup } from "../../functions/request.js";

const MAX_URL = 2048;

app.get("/weblookup", async (c) => {
	const raw = c.req.query("url");
	if (raw === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (raw === "") {
		return c.json({ error: "Nothing to do" }, 202);
	} else if (raw.length > MAX_URL) {
		return c.json({ error: `URL too long (max ${MAX_URL} characters)` }, 202);
	}

	let target: URL;
	try {
		target = new URL(raw);
	} catch {
		return c.json({ error: "Invalid URL" }, 202);
	}
	if (target.protocol !== "http:" && target.protocol !== "https:") {
		return c.json({ error: "Invalid URL (http/https only)" }, 202);
	}

	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;

	c.header("X-Route", "www.google.com");
	return await dispatch(c, () => webLookup(raw));
});

export default app;
