import { Buffer } from "buffer";
import { existsSync } from "fs";
import { dirname, join } from "path";

export interface BloodScreenshotOptions {
	url: string;
	width?: number;
	height?: number;
	scale?: number;
	fullPage?: boolean;
	format?: "png" | "jpeg" | "jpg";
	quality?: number;
	selector?: string;
	waitUntil?: string;
	waitSelector?: string;
	dark?: boolean;
	timeoutMs?: number;
}

export interface BloodScreenshotResult {
	ok: true;
	buffer: Buffer;
	mime: string;
}
export interface BloodScreenshotError {
	ok: false;
	error: string;
	code?: string;
	exitCode?: number;
	detail?: string;
	page?: number;
}

export type BloodScreenshotReturn = BloodScreenshotResult | BloodScreenshotError;

function parseBloodBrowserError(stderrText: string): { code?: string; detail?: string; page?: number; lastLine?: string } {
	const lines = stderrText
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter(Boolean);
	const lastLine = lines.length ? lines[lines.length - 1] : undefined;
	if (!lastLine) return {};
	const mPage = /page\s+(\d+):\s*([a-z][a-z0-9_]*):\s*(.+)$/i.exec(lastLine);
	if (mPage) return { page: parseInt(mPage[1], 10), code: mPage[2], detail: mPage[3].trim(), lastLine };
	const mCode = /:\s*([a-z][a-z0-9_]*):\s*(.+)$/.exec(lastLine);
	if (mCode) return { code: mCode[1], detail: mCode[2].trim(), lastLine };
	return { lastLine };
}

function buildBloodBrowserArgs(opts: BloodScreenshotOptions): string[] {
	const args: string[] = ["screenshot", opts.url, "-o", "-"];
	if (opts.width && opts.width > 0) args.push("--width", String(opts.width));
	if (opts.height && opts.height > 0) args.push("--height", String(opts.height));
	if (opts.scale && opts.scale > 0) args.push("--scale", String(opts.scale));
	if (opts.fullPage) args.push("--full-page");
	if (opts.format) args.push("--format", opts.format === "jpg" ? "jpeg" : opts.format);
	if (opts.quality && opts.quality > 0) args.push("--quality", String(opts.quality));
	if (opts.selector) args.push("--selector", opts.selector);
	if (opts.waitUntil) args.push("--wait-until", opts.waitUntil);
	if (opts.waitSelector) args.push("--wait-for", opts.waitSelector);
	if (opts.dark) args.push("--dark");
	return args;
}

const MAX_CONCURRENT_SCREENSHOTS = 2;
let activeScreenshots = 0;
const screenshotWaiters: Array<() => void> = [];

async function acquireScreenshotSlot(): Promise<boolean> {
	if (activeScreenshots < MAX_CONCURRENT_SCREENSHOTS) {
		activeScreenshots++;
		return true;
	}
	return await new Promise<boolean>((resolve) => {
		const waiter = () => resolve(true);
		screenshotWaiters.push(waiter);
		setTimeout(() => {
			const i = screenshotWaiters.indexOf(waiter);
			if (i >= 0) {
				screenshotWaiters.splice(i, 1);
				resolve(false);
			}
		}, 30_000);
	});
}

function releaseScreenshotSlot() {
	const next = screenshotWaiters.shift();
	if (next) next();
	else activeScreenshots = Math.max(0, activeScreenshots - 1);
}

export async function bloodScreenshot(opts: BloodScreenshotOptions): Promise<BloodScreenshotReturn> {
	if (!(await acquireScreenshotSlot())) {
		return { ok: false, error: "blood-browser busy, try again shortly", code: "busy" };
	}
	try {
		return await bloodScreenshotInner(opts);
	} finally {
		releaseScreenshotSlot();
	}
}

async function bloodScreenshotInner(opts: BloodScreenshotOptions): Promise<BloodScreenshotReturn> {
	const timeoutMs = Math.min(Math.max(opts.timeoutMs ?? 60000, 1000), 120_000);
	if (!opts.scale || opts.scale <= 0) opts = { ...opts, scale: 2 };
	if (opts.dark === undefined) opts = { ...opts, dark: true };
	if (!opts.width || opts.width <= 0) opts = { ...opts, width: 1920 };
	if (!opts.height || opts.height <= 0) opts = { ...opts, height: 1080 };
	if (opts.width !== undefined && opts.width > 2160) opts = { ...opts, width: 2160 };
	if (opts.height !== undefined && opts.height > 2160) opts = { ...opts, height: 2160 };
	if (opts.width && opts.height && opts.scale) {
		const maxScale = Math.sqrt(67_000_000 / (opts.width * opts.height));
		if (opts.scale > maxScale) opts = { ...opts, scale: Math.max(0.1, Math.floor(maxScale * 100) / 100) };
	}

	const args = buildBloodBrowserArgs(opts);

	const npxCmd = ((): string[] => {
		const pkgArgs = ["-y", "@context-dot-dev/blood-browser@0.1.10", ...args];
		if (process.platform === "win32") {
			try {
				const nodePath = (globalThis as any).Bun?.which?.("node") as string | undefined;
				if (nodePath) {
					const npxCli = join(dirname(nodePath), "node_modules", "npm", "bin", "npx-cli.js");
					if (existsSync(npxCli)) return [nodePath, npxCli, ...pkgArgs];
				}
			} catch {}
		}
		return ["npx", ...pkgArgs];
	})();
	const cmd = npxCmd;

	let proc: any;
	try {
		proc = Bun.spawn({
			cmd,
			stdout: "pipe",
			stderr: "pipe",
		});
	} catch (e: any) {
		return { ok: false, error: `blood-browser spawn failed: ${e?.message || String(e)}` };
	}

	const chunks: Uint8Array[] = [];
	const reader = proc.stdout.getReader();
	const collect = (async () => {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			if (value) chunks.push(value);
		}
	})();

	let stderrText = "";
	const errReader = proc.stderr.getReader();
	const collectErr = (async () => {
		const dec = new TextDecoder();
		while (true) {
			const { done, value } = await errReader.read();
			if (done) break;
			if (value) {
				stderrText += dec.decode(value, { stream: true });
				if (stderrText.length > 16384) stderrText = stderrText.slice(-16384);
			}
		}
	})();

	let timedOut = false;
	const timer = setTimeout(() => {
		timedOut = true;
		try {
			proc.kill();
		} catch {}
	}, timeoutMs);

	let exitCode = 0;
	try {
		exitCode = await proc.exited;
	} catch (e: any) {
		clearTimeout(timer);
		return { ok: false, error: `blood-browser spawn failed: ${e?.message || String(e)}` };
	}
	clearTimeout(timer);
	await collect.catch(() => {});
	await collectErr.catch(() => {});

	const parsedErr = parseBloodBrowserError(stderrText);
	if (timedOut) {
		return { ok: false, error: `blood-browser timed out after ${timeoutMs}ms${parsedErr.lastLine ? `: ${parsedErr.lastLine}` : ""}`, code: "timeout", exitCode, detail: parsedErr.lastLine, page: parsedErr.page };
	}

	const buf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
	if (exitCode !== 0 || buf.length === 0) {
		const detail = parsedErr.detail || parsedErr.lastLine || "no output";
		return {
			ok: false,
			error: `blood-browser failed (exit ${exitCode}): ${detail.slice(0, 500)}`,
			code: parsedErr.code,
			exitCode,
			detail: parsedErr.detail,
			page: parsedErr.page,
		};
	}

	const format = (opts.format || "png").toLowerCase();
	const mime = format === "jpeg" || format === "jpg" ? "image/jpeg" : "image/png";
	return { ok: true, buffer: buf, mime };
}

export default bloodScreenshot;
