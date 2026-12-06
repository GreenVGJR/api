import { Hono } from "hono";
const app = new Hono();

import { dispatch } from "../../functions/httpRequest.js";
import { QQLyrics } from "../../functions/request.js";

app.get("/qq", async (c) => {
	const query = c.req.query("q");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	c.header("X-Route", "u.y.qq.com, c.y.qq.com");
	return await dispatch(c, () => QQLyrics(query!));
});

export default app;
