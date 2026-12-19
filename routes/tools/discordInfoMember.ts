import { Hono } from "hono";
const app = new Hono();

import { DiscordInfoMember, DiscordInfoMemberPresence } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

function readDiscordToken(c: any): string | null {
	try {
		const queryToken = c.req.query("token");
		if (queryToken) {
			const checktoken = Number.isInteger(parseInt(atob(queryToken.split(".")[0])));
			if (!checktoken) throw new Error();
			return queryToken;
		}
	} catch {}
	return null;
}

app.get("/discord/infoMember", async (c) => {
	const token = readDiscordToken(c);

	const queryUserId = c.req.query("userId");
	const userId = queryUserId && Number.isInteger(parseInt(queryUserId)) ? queryUserId : null;

	const queryGuildId = c.req.query("guildId");
	const guildId = queryGuildId && Number.isInteger(parseInt(queryGuildId)) ? queryGuildId : undefined;

	if (!token) return c.json({ error: "Missing valid parameter: token" }, 202);
	if (!userId) return c.json({ error: "Missing valid parameter: userId" }, 202);

	c.header("X-Route", "discord.com");
	return await dispatch(c, () => DiscordInfoMember(token!, userId!, guildId));
});

app.get("/discord/infoMember/presence", async (c) => {
	const token = readDiscordToken(c);

	const queryUserId = c.req.query("userId");
	const userId = queryUserId && Number.isInteger(parseInt(queryUserId)) ? queryUserId : null;

	const queryGuildId = c.req.query("guildID") ?? c.req.query("guildId");
	const guildId = queryGuildId && Number.isInteger(parseInt(queryGuildId)) ? queryGuildId : null;

	if (!token) return c.json({ error: "Missing valid parameter: token" }, 202);
	if (!userId) return c.json({ error: "Missing valid parameter: userId" }, 202);
	if (!guildId) return c.json({ error: "Missing valid parameter: guildID" }, 202);

	c.header("X-Route", "gateway.discord.gg");
	return await dispatch(c, () => DiscordInfoMemberPresence(token!, userId!, guildId));
});

export default app;
