import { Hono } from "hono";
const app = new Hono();

import { Tumblr } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/tumblr", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const sort = c.req.query("sort") || "latest";
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!["latest", "top"].includes(sort)) {
		return c.json({ error: "sort must be latest or top" }, 202);
	}
	c.header("X-Route", "api.tumblr.com");
	return await dispatch(c, async () => postProcessSearchResult(await Tumblr(query, sort), { limit }));
});

export default app;
