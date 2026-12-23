import { Hono } from "hono";
const app = new Hono();

import { Genius } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

const TYPES = ["song", "artist", "album", "lyric"];

app.get("/genius", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const type = c.req.query("type");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (type !== undefined && !TYPES.includes(type)) {
		return c.json({ error: `type must be one of: ${TYPES.join(", ")}` }, 202);
	}
	c.header("X-Route", "genius.com");
	return await dispatch(c, async () => {
		const result: any = await Genius(query);
		if (!type || !result) return postProcessSearchResult(result, { limit });
		if (type === "song") {
			return postProcessSearchResult({ ...result, sections: (result.sections || []).filter((s: any) => s?.type === "song") }, { limit });
		}
		const sec = (result.sections || []).find((s: any) => s?.type === type);
		return postProcessSearchResult({ data: (sec?.hits || []).map((h: any) => h?.result).filter(Boolean), sections: sec ? [sec] : [] }, { limit });
	});
});

export default app;
