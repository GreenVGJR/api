import { Hono } from "hono";
const app = new Hono();

import { dispatch } from "../../functions/httpRequest.js";
import { loadChatConversation } from "../../functions/cfPlayground.js";
import { duckChat } from "../../functions/request.js";

const DUCK_ENDPOINTS: Record<string, { model: string; reasoning: string[] }> = {
	"/chat/gpt/luna": { model: "gpt-6-luna", reasoning: ["none", "low"] },
	"/chat/gpt/mini": { model: "gpt-5.4-mini", reasoning: ["none", "low"] },
	"/chat/haiku": { model: "claude-haiku-5-5", reasoning: ["none", "low"] },
	"/chat/mistral": { model: "mistral-small-2603", reasoning: [] },
};

for (const [path, spec] of Object.entries(DUCK_ENDPOINTS)) {
	app.get(path, async (c) => {
		const prompt = c.req.query("prompt");
		if (prompt === undefined) {
			return c.json({ error: "Missing parameter required" }, 202);
		} else if (prompt.trim() === "") {
			return c.json({ error: "Nothing to do" }, 202);
		}

		const reasoning = (c.req.query("reasoning") || "").toLowerCase();
		if (reasoning !== "" && reasoning !== "none") {
			if (spec.reasoning.length === 0) {
				return c.json({ error: "This model does not support reasoning mode" }, 202);
			}
			if (spec.reasoning.indexOf(reasoning) < 0) {
				return c.json(
					{
						error: `Invalid reasoning mode. This model supports: ${spec.reasoning.join(", ")}`,
					},
					202,
				);
			}
		}

		const loaded = loadChatConversation(c.req.query("conversation"));
		if ("error" in loaded) {
			return c.json({ error: loaded.error }, 202);
		}

		c.header("X-Route", "duck.ai");
		return await dispatch(c, () => duckChat(spec.model, prompt, loaded.conversation.id, loaded.conversation.turns, reasoning || "none"));
	});
}

export default app;
