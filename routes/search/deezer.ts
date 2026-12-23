import { Hono } from "hono";
const app = new Hono();

import { Deezer, DeezerWeb } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/deezer", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const type = c.req.query("type");
	if (type !== undefined && !["track", "album", "artist", "playlist"].includes(type)) {
		return c.json({ error: "type must be track, album, artist or playlist" }, 202);
	}
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(20, Math.max(1, parseInt(limitStr, 10)));
	c.header("X-Route", "api.deezer.com");
	return await dispatch(c, () => Deezer(query, limit, type));
});

app.get("/deezer/web", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const limit = parseSearchLimit(c.req.query("limit"));
	c.header("X-Route", "www.deezer.com");
	return await dispatch(c, async () => postProcessSearchResult(await DeezerWeb(query), { limit }));
});

export default app;
