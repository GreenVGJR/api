import { Hono } from "hono";
const app = new Hono();

import { Translate } from "../../functions/request.js";
import { dispatch } from "../../functions/httpRequest.js";

app.get("/translate", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	const from = c.req.query("from");
	const to = c.req.query("to");
	c.header("X-Route", "translate.googleapis.com, translate.google.com, clients5.google.com, translation.googleapis.com");
	return await dispatch(c, () => Translate(query, from, to));
});

export default app;
