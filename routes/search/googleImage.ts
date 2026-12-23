import { Hono } from "hono";
const app = new Hono();

import { googleImgSearch } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

app.get("/googleImage", async (c) => {
	const query = c.req.query("q");
	const sort = c.req.query("sort") || "relevance";
	const safe = c.req.query("safe");
	if (sort !== "relevance" && sort !== "latest") {
		return c.json({ error: "Only 'relevance' or 'latest' are supported" }, 202);
	}
	if (safe !== undefined && safe !== "active" && safe !== "off") {
		return c.json({ error: "safe must be active or off" }, 202);
	}

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "www.googleapis.com");
	return await dispatch(c, () => googleImgSearch(query, sort, safe));
});

export default app;
