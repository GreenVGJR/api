import { Hono } from "hono";
const app = new Hono();

import { duckImageSearch, duckSearch, duckVideoSearch } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/duckduckgo", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "duckduckgo.com, links.duckduckgo.com");
	return await dispatch(c, async () => postProcessSearchResult(await duckSearch(query), { limit }));
});

app.get("/duckduckgo/image", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "duckduckgo.com, links.duckduckgo.com");
	return await dispatch(c, async () => postProcessSearchResult(await duckImageSearch(query), { limit }));
});

app.get("/duckduckgo/video", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "duckduckgo.com, links.duckduckgo.com");
	return await dispatch(c, async () => postProcessSearchResult(await duckVideoSearch(query), { limit }));
});

export default app;
