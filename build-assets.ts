import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Minify main.js while keeping {{SSR_STATE}} byte-exact for app.ts to replace.
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "html", "main.js");
const OUT = path.join(ROOT, "html", "main.min.js");
const PLACEHOLDER = "{{SSR_STATE}}";
// Undeclared globals are never renamed by the minifier, so this sentinel is safe.
const SENTINEL = "__VGJR_SSR_STATE_SENTINEL_9F3A__";

const source = fs.readFileSync(SRC, "utf-8");
if (!source.includes(PLACEHOLDER)) {
	throw new Error(`Expected ${PLACEHOLDER} to be present in ${SRC}`);
}

const result = await Bun.build({
	entrypoints: [SRC],
	target: "browser",
	minify: true,
	plugins: [
		{
			name: "ssr-state-sentinel",
			setup(build) {
				build.onLoad({ filter: /main\.js$/ }, () => ({
					contents: source.replaceAll(PLACEHOLDER, SENTINEL),
					loader: "js",
				}));
			},
		},
	],
});

if (!result.success) {
	for (const log of result.logs) {
		console.error(log);
	}
	throw new Error(`Failed to build ${SRC}`);
}

const output = (await result.outputs[0].text()).replaceAll(SENTINEL, PLACEHOLDER);
if (!output.includes(PLACEHOLDER)) {
	throw new Error(`Failed to preserve ${PLACEHOLDER} in minified output`);
}

fs.writeFileSync(OUT, output);
console.log(`Wrote ${OUT} (${Buffer.byteLength(output)} bytes, placeholder preserved)`);
