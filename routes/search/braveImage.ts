import { Hono } from "hono";
const app = new Hono();

import { braveImageSearch } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

app.get("/braveImage", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "search.brave.com");
	return await dispatch(c, () => braveImageSearch(query));
});

export default app;
