import { Hono } from "hono";
const app = new Hono();

import { dispatch } from "../../functions/httpRequest.js";
import { loadChatConversation, clearChatCache } from "../../functions/cfPlayground.js";
import { chatConversations } from "../../functions/database.js";

app.get("/chat/history", async (c) => {
	const conversation = c.req.query("conversation");
	if (conversation === undefined || conversation === "") {
		return c.json({ error: "Missing parameter required" }, 202);
	}

	const del = (c.req.query("delete") || "").toLowerCase();
	const loaded = loadChatConversation(conversation);
	if ("error" in loaded) {
		return c.json({ error: loaded.error }, 202);
	}

	c.header("X-Route", "database");
	if (del === "true") {
		clearChatCache(loaded.conversation.id);
		const removed = chatConversations.delete(loaded.conversation.id);
		if ("error" in removed) {
			return c.json({ error: removed.error }, 202);
		}
		return await dispatch(c, () => ({
			conversation: loaded.conversation.id,
			deleted: removed.success,
			turns: [],
		}));
	}

	return await dispatch(c, () => ({
		conversation: loaded.conversation.id,
		turns: loaded.conversation.turns,
	}));
});

export default app;
