import { Hono } from "hono";
const app = new Hono();

import { StartpageSearch } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/startpage", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "us.startpage.com, www.startpage.com");
	return await dispatch(c, async () => postProcessSearchResult(await StartpageSearch(query), { limit }));
});

export default app;
