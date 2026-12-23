import { Hono } from "hono";
const app = new Hono();

import { Unsplash } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/unsplash", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const orientation = c.req.query("orientation");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (orientation !== undefined && !["landscape", "portrait", "square"].includes(orientation)) {
		return c.json({ error: "orientation must be landscape, portrait or square" }, 202);
	}
	c.header("X-Route", "unsplash.com");
	return await dispatch(c, async () => postProcessSearchResult(await Unsplash(query, orientation), { limit }));
});

export default app;
