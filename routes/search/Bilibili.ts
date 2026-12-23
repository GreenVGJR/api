import { Hono } from "hono";
const app = new Hono();

import { Bilibili } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/bilibili", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "api.bilibili.tv");
	return await dispatch(c, async () => postProcessSearchResult(await Bilibili(query), { limit }));
});

export default app;
