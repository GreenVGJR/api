import { Hono } from "hono";
const app = new Hono();

import { Flickr } from "../../functions/request.js";
import { dispatch, parseSearchLimit } from "../../functions/httpRequest.js";

const SORTS = ["relevance", "date-posted-asc", "date-posted-desc", "date-taken-asc", "date-taken-desc", "interestingness-asc", "interestingness-desc"];

app.get("/flickr", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const sort = c.req.query("sort");
	if (sort !== undefined && !SORTS.includes(sort)) {
		return c.json({ error: `sort must be one of: ${SORTS.join(", ")}` }, 202);
	}
	const safe = c.req.query("safe");
	if (safe !== undefined && !["1", "2", "3"].includes(safe)) {
		return c.json({ error: "safe must be 1, 2 or 3" }, 202);
	}
	const limit = parseSearchLimit(c.req.query("limit")) ?? 10;
	c.header("X-Route", "api.flickr.com, flickr.com");
	return await dispatch(c, () => Flickr(query, false, limit, { sort, safe }));
});

export default app;
