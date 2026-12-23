import { Hono } from "hono";
const app = new Hono();

import { RadioSearch } from "../../functions/request.js";
import { dispatch, parseSearchLimit } from "../../functions/httpRequest.js";

app.get("/radio", async (c) => {
	const query = c.req.query("q");
	const tag = c.req.query("tag");
	const codec = c.req.query("codec");
	const bitrateMinRaw = c.req.query("bitrate_min");
	const bitrateMin = bitrateMinRaw === undefined ? undefined : parseInt(bitrateMinRaw, 10);
	const limit = parseSearchLimit(c.req.query("limit"), 100);

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (bitrateMinRaw !== undefined && (bitrateMin === undefined || Number.isNaN(bitrateMin) || bitrateMin < 0)) {
		return c.json({ error: "bitrate_min must be a non-negative number" }, 202);
	}
	c.header("X-Route", "all.api.radio-browser.info");

	return await dispatch(c, () => RadioSearch(query, { tag, codec, bitrateMin, limit }));
});

export default app;
