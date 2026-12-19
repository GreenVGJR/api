import { Hono } from "hono";
const app = new Hono();

import { dispatch } from "../../functions/httpRequest.js";
import { loadChatConversation } from "../../functions/cfPlayground.js";
import { deepseekChat } from "../../functions/request.js";

const REASONING_MODES = ["none", "minimal", "low", "medium", "high", "xhigh", "max"];

app.get("/chat/deepseek", async (c) => {
	const prompt = c.req.query("prompt");
	if (prompt === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (prompt.trim() === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}

	const reasoning = (c.req.query("reasoning") || "").toLowerCase();
	if (reasoning !== "" && REASONING_MODES.indexOf(reasoning) < 0) {
		return c.json(
			{
				error: "Invalid reasoning mode. Use: none, minimal, low, medium, high, xhigh, max",
			},
			202,
		);
	}

	const loaded = loadChatConversation(c.req.query("conversation"));
	if ("error" in loaded) {
		return c.json({ error: loaded.error }, 202);
	}

	c.header("X-Route", "api.deeprelay.ai");
	return await dispatch(c, () => deepseekChat(prompt, loaded.conversation.id, loaded.conversation.turns, reasoning));
});

export default app;
