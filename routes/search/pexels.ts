import { Hono } from "hono";
const app = new Hono();

import { Pexels } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

const COLORS = ["red", "orange", "yellow", "green", "turquoise", "blue", "purple", "pink", "brown", "black", "gray", "white"];

app.get("/pexels", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const orientation = c.req.query("orientation");
	const size = c.req.query("size");
	const color = c.req.query("color");
	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (orientation !== undefined && !["landscape", "portrait", "square"].includes(orientation)) {
		return c.json({ error: "orientation must be landscape, portrait or square" }, 202);
	}
	if (size !== undefined && !["large", "medium", "small"].includes(size)) {
		return c.json({ error: "size must be large, medium or small" }, 202);
	}
	if (color !== undefined && !COLORS.includes(color)) {
		return c.json({ error: `color must be one of: ${COLORS.join(", ")}` }, 202);
	}
	c.header("X-Route", "www.pexels.com");
	return await dispatch(c, async () => postProcessSearchResult(await Pexels(query, { orientation, size, color }), { limit }));
});

export default app;
