import { Hono } from "hono";
const app = new Hono();

import { SafeBooru } from "../../functions/request.js";
import { dispatch, parseSearchLimit, parseSearchPage, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/safebooru", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const page = parseSearchPage(c.req.query("page"));
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "safebooru.org");
	return await dispatch(c, async () => postProcessSearchResult(await SafeBooru(query, page), { limit }));
});

export default app;
