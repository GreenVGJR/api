import { Hono } from "hono";
const app = new Hono();

import { TidalOpen } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

const TYPE_KEYS: Record<string, string> = {
	track: "tracks",
	album: "albums",
	artist: "artists",
	playlist: "playlists",
	video: "videos",
};

app.get("/tidal/v2", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const type = c.req.query("type");
	if (type !== undefined && !(type in TYPE_KEYS)) {
		return c.json({ error: "type must be track, album, artist, playlist or video" }, 202);
	}
	c.header("X-Route", "tidal.com, auth.tidal.com, embed.tidal.com");
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(20, Math.max(1, parseInt(limitStr, 10)));
	return await dispatch(c, async () => {
		const result: any = await TidalOpen(query, false, limit);
		if (type && result?.data && typeof result.data === "object" && !Array.isArray(result.data)) {
			const key = TYPE_KEYS[type]!;
			return { ...result, data: { [key]: result.data[key] ?? null } };
		}
		return result;
	});
});

export default app;
