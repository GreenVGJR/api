import { Hono } from "hono";
const app = new Hono();

import { robloxGames } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

app.get("/roblox/games", async (c) => {
	const query = c.req.query("q");
	const sort = c.req.query("sort") || "relevance";
	const limit = parseSearchLimit(c.req.query("limit"));
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (!["relevance", "players", "visits", "favorites"].includes(sort)) {
		return c.json({ error: "sort must be relevance, players, visits or favorites" }, 202);
	}
	c.header("X-Route", "apis.roblox.com, games.roblox.com");
	const sortValue = sort === "players" ? (it: any) => Number(it?.details?.playing ?? it?.details?.playerCount ?? it?.playing) || 0 : sort === "visits" ? (it: any) => Number(it?.details?.visits) || 0 : sort === "favorites" ? (it: any) => Number(it?.details?.favoritedCount ?? it?.details?.favorites) || 0 : undefined;
	return await dispatch(c, async () => postProcessSearchResult(await robloxGames(query), { limit, sortValue }));
});

export default app;
