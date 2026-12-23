import { Hono } from "hono";
const app = new Hono();

import { Pixabay } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

const ORDER_MAP: Record<string, string> = { latest: "latest", trending: "trending" };

app.get("/pixabay", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const orientation = c.req.query("orientation");
	const sort = c.req.query("sort");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (orientation !== undefined && !["horizontal", "vertical"].includes(orientation)) {
		return c.json({ error: "orientation must be horizontal or vertical" }, 202);
	}
	if (sort !== undefined && !(sort in ORDER_MAP)) {
		return c.json({ error: "sort must be latest or trending" }, 202);
	}
	c.header("X-Route", "pixabay.com");
	return await dispatch(c, async () => postProcessSearchResult(await Pixabay(query, { orientation, order: sort ? ORDER_MAP[sort] : undefined }), { limit }));
});

export default app;
