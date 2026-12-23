import { Hono } from "hono";
const app = new Hono();

import { YTVideo } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/youtube/video", async (c) => {
	const query = c.req.query("q");
	const mix = c.req.query("mix") === "true";
	const sort = c.req.query("sort") || "relevance";
	const type = c.req.query("type");
	const verified = c.req.query("verified") === "true";
	const limit = parseSearchLimit(c.req.query("limit"));
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!["relevance", "views"].includes(sort)) {
		return c.json({ error: "sort must be relevance or views" }, 202);
	}
	if (type !== undefined && !["video", "shorts"].includes(type)) {
		return c.json({ error: "type must be video or shorts" }, 202);
	}
	c.header("X-Route", "www.youtube.com, m.youtube.com, jnn-pa.googleapis.com");
	return await dispatch(c, async () =>
		postProcessSearchResult(await YTVideo(query, mix), {
			limit,
			sortValue: sort === "views" ? (it: any) => Number(it?.viewCount) || 0 : undefined,
			filter: (it: any) => (type === "shorts" ? it?.isShorts === true : type === "video" ? it?.isShorts !== true : true) && (!verified || it?.verified === true),
		}),
	);
});

export default app;
