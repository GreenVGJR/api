import { Hono } from "hono";
const app = new Hono();

import { googleImgWebSearch } from "../../functions/request.js";
import { dispatch, parseSearchLimit, postProcessSearchResult } from "../../functions/httpRequest.js";

const SIZE_MAP: Record<string, string> = { large: "isz:l", medium: "isz:m", small: "isz:lt" };
const COLOR_MAP: Record<string, string> = { color: "ic:color", gray: "ic:gray", transparent: "ic:trans", clipart: "ic:clipart" };
const IMGTYPE_MAP: Record<string, string> = { photo: "itp:photo", face: "itp:face", clipart: "itp:clipart", lineart: "itp:lineart", animated: "itp:animated" };
const TIME_MAP: Record<string, string> = { day: "qdr:d", week: "qdr:w", month: "qdr:m", year: "qdr:y" };

app.get("/googleImage/web", async (c) => {
	const query = c.req.query("q");
	const limit = parseSearchLimit(c.req.query("limit"));
	const size = c.req.query("size");
	const color = c.req.query("color");
	const imgtype = c.req.query("imgtype");
	const time = c.req.query("time");

	if (query === undefined) {
		return c.json({ error: "Missing parameter required" }, 202);
	} else if (query === "") {
		return c.json({ error: "Nothing to do" }, 202);
	}
	if (size !== undefined && !(size in SIZE_MAP)) {
		return c.json({ error: `size must be one of: ${Object.keys(SIZE_MAP).join(", ")}` }, 202);
	}
	if (color !== undefined && !(color in COLOR_MAP)) {
		return c.json({ error: `color must be one of: ${Object.keys(COLOR_MAP).join(", ")}` }, 202);
	}
	if (imgtype !== undefined && !(imgtype in IMGTYPE_MAP)) {
		return c.json({ error: `imgtype must be one of: ${Object.keys(IMGTYPE_MAP).join(", ")}` }, 202);
	}
	if (time !== undefined && !(time in TIME_MAP)) {
		return c.json({ error: `time must be one of: ${Object.keys(TIME_MAP).join(", ")}` }, 202);
	}
	c.header("X-Route", "www.google.com");
	return await dispatch(c, async () =>
		postProcessSearchResult(
			await googleImgWebSearch(query, {
				size: size ? SIZE_MAP[size] : undefined,
				color: color ? COLOR_MAP[color] : undefined,
				imgtype: imgtype ? IMGTYPE_MAP[imgtype] : undefined,
				time: time ? TIME_MAP[time] : undefined,
			}),
			{ limit },
		),
	);
});

export default app;
