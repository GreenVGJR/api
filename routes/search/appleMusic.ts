import { Hono } from "hono";
const app = new Hono();

import { AppleMusicSearch } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

const DIRECT_KEYS = ["musicVideo", "podcast", "audiobook", "tvShow"];
const TYPES = ["song", "album", "artist", ...DIRECT_KEYS];

app.get("/applemusic", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const type = c.req.query("type");
	if (type !== undefined && !TYPES.includes(type)) {
		return c.json({ error: `type must be one of: ${TYPES.join(", ")}` }, 202);
	}
	const limitStr: any = c.req.query("limit");
	const limit = isNaN(limitStr) ? 1 : Math.min(30, Math.max(1, parseInt(limitStr, 10)));
	c.header("X-Route", "itunes.apple.com, music.apple.com");

	return await dispatch(c, async () => {
		const result: any = await AppleMusicSearch(query, limit);
		if (!type || !result?.data?.[0]) return result;
		const head = result.data[0];
		const music: any[] = Array.isArray(head.music) ? head.music : [];
		let filtered: any;
		if (type === "song") filtered = { music: music.filter((it: any) => it?.kind === "song") };
		else if (type === "album") filtered = { music: music.filter((it: any) => it?.collectionType === "Album" || it?.wrapperType === "collection") };
		else if (type === "artist") filtered = { music: music.filter((it: any) => it?.wrapperType === "artist") };
		else filtered = { [type]: head[type] ?? null };
		return { ...result, data: [filtered, result.data[1] ?? null] };
	});
});

export default app;
