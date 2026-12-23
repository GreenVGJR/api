import { Hono } from "hono";
const app = new Hono();

import { redditMedia } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/reddit/media", async (c) => {
	const query = c.req.query("q");
	const sort = c.req.query("sort") || "relevance";
	const limit = parseSearchLimit(c.req.query("limit"));
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!["relevance", "score", "comments", "date"].includes(sort)) {
		return c.json({ error: "sort must be relevance, score, comments or date" }, 202);
	}
	c.header("X-Route", "www.reddit.com");
	const sortValue = sort === "score" ? (it: any) => Number(it?.score) || 0 : sort === "comments" ? (it: any) => Number(it?.comments) || 0 : sort === "date" ? (it: any) => Date.parse(it?.created || "") || 0 : undefined;
	return await dispatch(c, async () => postProcessSearchResult(await redditMedia(query), { limit, sortValue }));
});

export default app;
