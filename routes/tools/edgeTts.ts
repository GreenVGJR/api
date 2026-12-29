import { Hono } from "hono";
const app = new Hono();

import { edgeTTS } from "../../functions/request.js";
import { blobDispatch, rateLimit } from "../../functions/httpRequest.js";

app.get("/tts/edge", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const voice = c.req.query("voice") || "en-US-ChristopherNeural";
	if (!/^[\w-]+$/.test(voice)) {
		return c.json({ error: "Invalid voice" }, 202);
	}
	await rateLimit();
	const audio = await edgeTTS(query, voice);
	if (!audio) return c.json({ error: "Failed to synthesize speech" }, 202);

	c.header("X-Route", "speech.platform.bing.com");
	return await blobDispatch(c, audio, { "content-type": "audio/mpeg" });
});

export default app;
