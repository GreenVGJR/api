import { Hono } from "hono";
const app = new Hono();

import { yahooWebSearch } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/yahoo", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "search.yahoo.com, r.search.yahoo.com");
	return await dispatch(c, async () => postProcessSearchResult(await yahooWebSearch(query), { limit }));
});

export default app;
