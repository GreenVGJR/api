import { Hono } from "hono";
const app = new Hono();

import { Danbooru } from "../../functions/request.js";
import { dispatch, parseSearchLimit, parseSearchPage, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/danbooru", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const page = parseSearchPage(c.req.query("page"));
	const sort = c.req.query("sort") || "date";
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!["date", "score", "favcount"].includes(sort)) {
		return c.json({ error: "sort must be date, score or favcount" }, 202);
	}
	c.header("X-Route", "danbooru.donmai.us");
	return await dispatch(c, async () => postProcessSearchResult(await Danbooru(query, { page, order: sort }), { limit }));
});

export default app;
