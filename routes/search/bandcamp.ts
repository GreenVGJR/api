import { Hono } from "hono";
const app = new Hono();

import { Bandcamp } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/bandcamp", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const type = c.req.query("type");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (type !== undefined && !["track", "album", "artist", "fan", "all"].includes(type)) {
		return c.json({ error: "type must be track, album, artist, fan or all" }, 202);
	}
	c.header("X-Route", "bandcamp.com");
	return await dispatch(c, async () => postProcessSearchResult(await Bandcamp(query, type), { limit }));
});

export default app;
