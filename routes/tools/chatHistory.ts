import { Hono } from "hono";
const app = new Hono();

import { dispatch } from "../../functions/httpRequest.js";
import { loadChatConversation } from "../../functions/cfPlayground.js";

app.get("/chat/history", async (c) => {
	const conversation = c.req.query("conversation");
	if (conversation === undefined || conversation === "") {
		return c.json({ error: "Missing parameter required" }, 202);
	}

	const loaded = loadChatConversation(conversation);
	if ("error" in loaded) {
		return c.json({ error: loaded.error }, 202);
	}

	c.header("X-Route", "database");
	return await dispatch(c, () => ({
		conversation: loaded.conversation.id,
		turns: loaded.conversation.turns,
	}));
});

export default app;
