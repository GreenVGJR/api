import { Hono } from "hono";
const app = new Hono();

import { TiktokUser } from "../../functions/request.js";
import { dispatch, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/tiktok/users", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(10, Math.max(1, parseInt(limitStr, 10)));
	const sort = c.req.query("sort") || "relevance";
	if (!["relevance", "followers"].includes(sort)) {
		return c.json({ error: "sort must be relevance or followers" }, 202);
	}
	c.header("X-Route", "api-boot.tiktokv.com, www.tiktok.com");
	return await dispatch(c, async () =>
		postProcessSearchResult(await TiktokUser(query, limit), {
			sortValue: sort === "followers" ? (it: any) => Number(it?.stats?.followerCount) || Number(it?.followerCount) || 0 : undefined,
		}),
	);
});

export default app;
