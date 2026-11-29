import { Hono } from "hono";
const app = new Hono();

import { TiktokSearchVideo } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

app.get("/tiktok/video", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(10, Math.max(1, parseInt(limitStr, 10)));
	const sortStr = c.req.query("sort_type");
	if (sortStr !== undefined && sortStr !== "relevance" && sortStr !== "likes") {
		return c.json({ error: "sort_type must be relevance or likes" }, 202);
	}
	const sortType = sortStr === "likes" ? 1 : 0;
	c.header("X-Route", "www.tiktok.com");
	return await dispatch(c, () => TiktokSearchVideo(query, limit, sortType));
});

export default app;
