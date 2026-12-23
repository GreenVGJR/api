import { Hono } from "hono";
const app = new Hono();

import { BilibiliGlobal } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/bilibili/global", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const type = c.req.query("type") || "video";
	const order = c.req.query("order");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!["video", "user", "bangumi", "movie", "tv", "variety"].includes(type)) {
		return c.json({ error: "type must be video, user, bangumi, movie, tv or variety" }, 202);
	}
	if (order !== undefined && !["totalrank", "pubdate", "click", "stow"].includes(order)) {
		return c.json({ error: "order must be totalrank, pubdate, click or stow" }, 202);
	}
	c.header("X-Route", "api.bilibili.com");
	return await dispatch(c, async () => postProcessSearchResult(await BilibiliGlobal(query, type, order), { limit }));
});

export default app;
