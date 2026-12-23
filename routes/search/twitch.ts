import { Hono } from "hono";
const app = new Hono();

import { Twitch } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

const TYPE_KEYS: Record<string, string> = {
	channel: "channels",
	game: "games",
	stream: "streams",
};

app.get("/twitch", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const type = c.req.query("type");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (type !== undefined && !(type in TYPE_KEYS)) {
		return c.json({ error: "type must be channel, game or stream" }, 202);
	}
	c.header("X-Route", "gql.twitch.tv");
	return await dispatch(c, async () => {
		const result: any = await postProcessSearchResult(await Twitch(query), { limit });
		if (type && result?.data && typeof result.data === "object") {
			const key = TYPE_KEYS[type]!;
			if (key in result.data) return { ...result, data: { [key]: result.data[key] } };
		}
		return result;
	});
});

export default app;
