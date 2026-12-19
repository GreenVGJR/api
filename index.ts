const port = 3000;
const g = globalThis as any;

g.__vgjr_refresh_count = (g.__vgjr_refresh_count || 0) + 1;
g.__vgjr_last_reload = Date.now();

const firstBoot = !g.__vgjr_initialized;
if (firstBoot) {
	g.__vgjr_starttime = Date.now();
	g.__vgjr_initialized = true;
}

const bootAt = Date.now();
const appPromise = import("./app.js");
const routesPromise = appPromise.then(async (mod: any) => {
	if (firstBoot) await mod.warmRoutes();
	return mod.default;
});

const warmupSteps: Array<[string, () => Promise<unknown>]> = [
	["PoToken", () => import("./functions/request.js").then(({ warmPoToken }) => warmPoToken())],
	["Browser", () => import("./functions/browserRequest.js").then(({ warmBrowser }) => warmBrowser())],
	["GoogleTrust", () => import("./functions/googleTrust.js").then(({ warmGoogleTrust }) => warmGoogleTrust())],
	["Bing cookies", () => import("./functions/request.js").then(({ warmBingCookies }) => warmBingCookies())],
];
if ((process.env.DISCORD_TOKENS || "").trim()) {
	warmupSteps.splice(1, 0, ["Music client", () => import("./functions/musicPlayer.js").then(({ autoInit }) => autoInit())]);
}

const warmupPromise = firstBoot ? routesPromise.then(() => Promise.allSettled(warmupSteps.map(([label, step]) => step().catch((e) => console.error(`🔥 ${label} warmup failed:`, e))))) : Promise.resolve();

routesPromise.then(() => console.log(`✅ App ready in ${Date.now() - bootAt}ms`)).catch((e) => console.error("❌ App failed to load:", e));
if (firstBoot) warmupPromise.then(() => console.log("✅ Warmup complete"));

if (firstBoot) {
	console.log(`\n🚀 Bun Server is running!`);
	console.log(`🏠 Local:    http://localhost:${port}/playground`);
	console.log("App is loading, please wait...");
	g.__vgjr_refresh_count = 0;
} else {
	console.log("🔄 Routes hot-reloaded!");
}

export default {
	port,
	hostname: "[::1]",
	idleTimeout: 255,
	async fetch(req: Request) {
		try {
			const app = await routesPromise;
			return app.fetch(req);
		} catch (e) {
			console.error("App not ready:", e);
			return new Response("Service unavailable", {
				status: 503,
				headers: { "Retry-After": "2" },
			});
		}
	},
};
