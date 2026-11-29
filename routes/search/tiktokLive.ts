import { Hono } from "hono";
const app = new Hono();

import { TiktokSearchLive } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

app.get("/tiktok/live", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(20, Math.max(1, parseInt(limitStr, 10)));
	const cursorStr: any = c.req.query("cursor");
	const cursor = isNaN(cursorStr) ? 0 : Math.max(0, parseInt(cursorStr, 10));
	c.header("X-Route", "www.tiktok.com");
	return await dispatch(c, () => TiktokSearchLive(query, limit, cursor));
});

export default app;
