import { Hono } from "hono";
const app = new Hono();

import { SPMusic } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

const TYPE_KEYS: Record<string, string> = {
	track: "tracks",
	artist: "artists",
	album: "albums",
	playlist: "playlists",
	user: "users",
	podcast: "podcasts",
	episode: "episodes",
	audiobook: "audiobooks",
	genre: "genres",
	featured: "featured",
};

app.get("/spotify", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const type = c.req.query("type");
	if (type !== undefined && !(type in TYPE_KEYS)) {
		return c.json({ error: `type must be one of: ${Object.keys(TYPE_KEYS).join(", ")}` }, 202);
	}
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(20, Math.max(1, parseInt(limitStr, 10)));
	c.header("X-Route", "api-partner.spotify.com, open.spotify.com, clienttoken.spotify.com, embed.spotify.com");
	return await dispatch(c, async () => {
		const result: any = await SPMusic(query, false, limit);
		if (type && result?.data && typeof result.data === "object") {
			const key = TYPE_KEYS[type]!;
			return { ...result, data: { [key]: result.data[key] ?? null } };
		}
		return result;
	});
});

export default app;
