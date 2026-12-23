import { Hono } from "hono";
const app = new Hono();

import { Pixiv } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

const SORT_MAP: Record<string, string> = { date: "date_d", popular: "popular_d" };

app.get("/pixiv", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const sort = c.req.query("sort") || "date";
	const mode = c.req.query("mode") || "all";
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!(sort in SORT_MAP)) {
		return c.json({ error: "sort must be date or popular" }, 202);
	}
	if (!["all", "safe", "r18"].includes(mode)) {
		return c.json({ error: "mode must be all, safe or r18" }, 202);
	}
	c.header("X-Route", "www.pixiv.net");
	return await dispatch(c, async () => postProcessSearchResult(await Pixiv(query, { order: SORT_MAP[sort], mode }), { limit }));
});

export default app;
