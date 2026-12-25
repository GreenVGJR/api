import { Client, GatewayIntentBits, ChannelType, PermissionsBitField, VoiceChannel } from "discord.js";
import { LavalinkManager, Player as LavalinkPlayer, Track } from "lavalink-client";
import { stream } from "hono/streaming";
import zlib from "zlib";

import config from "../config.json" with { type: "json" };
import { zzqfSeal, generateChallenge, verifyChallenge, verifyChallengeHash, verifyMcToken, ipToNumber } from "./musicChallenges.ts";
import { createMusicVsSession, verifyMusicVsToken } from "./musicVsChallenge.ts";
import { createMusicWasmSession, getMusicWasmMode } from "./musicWasmChallenge.ts";
import { recordRequestLog } from "./telemetry.js";
import { radioStreamUrls } from "./radioProxy.js";
import { discordFetch } from "./request.js";
import { rateLimit } from "./httpRequest.js";

/** Disable TLS verification only for a node's WebSocket handshake (avoids setting NODE_TLS_REJECT_UNAUTHORIZED globally). */
function patchNodeTls(node: any) {
	if (!config.disableTLSMusic) return;
	if (node.__tlsPatched) return;
	node.__tlsPatched = true;
	const origConnect = node.connect.bind(node);
	node.connect = (...args: any[]) => {
		const prev = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
		process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
		try {
			return origConnect(...args);
		} finally {
			if (prev === undefined) delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
			else process.env.NODE_TLS_REJECT_UNAUTHORIZED = prev;
		}
	};
}

/** Patch a node to suppress DOMException from invalid WebSocket close code 500 (lavalink-client bug). */
function patchNodeClose(node: any) {
	if (node.__closePatched) return;
	node.__closePatched = true;
	const origError = node.error.bind(node);
	node.error = (error: any) => {
		// lavalink-client calls socket.close(500) from its error handler. If the socket is still
		// CONNECTING, ws aborts the handshake and schedules a second synthetic error
		// ("WebSocket was closed before the connection was established") after our try/catch exits.
		try {
			const sock = node.socket;
			if (sock && sock.readyState === 0 && !sock.__handshakeClosePatched) {
				sock.__handshakeClosePatched = true;
				const origSocketClose = sock.close.bind(sock);
				sock.close = (...args: any[]) => {
					if (sock.readyState === 0) return;
					return origSocketClose(...args);
				};
			}
		} catch {}
		try {
			origError(error);
		} catch {}
	};
}

/** Plain, JSON-safe requester (discord.js User objects carry client refs). Keeps our custom marker fields. */
function plainRequester(requester: any): any {
	if (!requester || typeof requester !== "object") return requester ?? undefined;
	const base: any = requesterFromUser(requester);
	const out: any = base ? { ...base } : { id: requester.id != null ? String(requester.id) : undefined };
	if (typeof requester.guildId === "string") out.guildId = requester.guildId;
	if (typeof requester.voiceChannelId === "string") out.voiceChannelId = requester.voiceChannelId;
	if (typeof requester.isAutoplay === "boolean") out.isAutoplay = requester.isAutoplay;
	for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
	return out;
}

function safePlain(value: any): any {
	if (value === null || typeof value !== "object") return value;
	try {
		const seen = new WeakSet<object>();
		return JSON.parse(
			JSON.stringify(value, (_k, v) => {
				if (v && typeof v === "object") {
					if (seen.has(v)) return undefined;
					seen.add(v);
				}
				return v;
			}),
		);
	} catch {
		return undefined;
	}
}

/** Guilds whose node session just resumed (per manager), so auto-resume doesn't double-play them. */
const resumedGuildsByManager = new WeakMap<object, Map<string, number>>();
function markResumed(manager: any, guildId: string): void {
	let map = resumedGuildsByManager.get(manager);
	if (!map) {
		map = new Map();
		resumedGuildsByManager.set(manager, map);
	}
	map.set(guildId, Date.now());
}
function isRecentlyResumed(manager: any, guildId: string): boolean {
	const ts = resumedGuildsByManager.get(manager)?.get(guildId);
	if (!ts) return false;
	if (Date.now() - ts > 30_000) {
		resumedGuildsByManager.get(manager)?.delete(guildId);
		return false;
	}
	return true;
}

const transientFetchCodes = new Set(["ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "EPIPE", "UND_ERR_SOCKET"]);

/** A node is only usable for playback once its WS `ready` op assigned a sessionId (search over REST works earlier). */
export function isNodeReady(node: any): boolean {
	return !!node?.connected && !!node?.sessionId && !!node?.info;
}

export async function waitForNodeSession(node: any, timeoutMs = 10_000): Promise<boolean> {
	if (!node) return false;
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		if (isNodeReady(node)) return true;
		await sleep(100);
	}
	return isNodeReady(node);
}

export function findReadyNodeId(manager: any): string | null {
	const nodes = [...(manager?.nodeManager?.nodes?.values() || [])];
	const ready = nodes.find((n: any) => isNodeReady(n));
	return ready?.id || null;
}

/** Pick the first node in preferred order that is fully ready (sessionId), connecting if needed. */
export async function chooseReadyNodeId(manager: any, preferredIds: string[], log?: (msg: string) => Promise<void>): Promise<string | null> {
	for (const id of preferredIds) {
		const existingNode = manager.nodeManager.nodes.get(id);
		if (isNodeReady(existingNode)) return id;
	}
	for (const id of preferredIds) {
		const node = await ensureNodeConnected(manager, id, log);
		if (node) {
			await new Promise((r) => setTimeout(r, 50));
			if (isNodeReady(node)) return id;
			if (log) await log(`Lavalink node "${id}" dropped immediately — trying next`);
		}
	}
	return null;
}

function sleep(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Tracks the first Lavalink node that successfully connected during startup fallback. */
let bootstrapNodeId: string | null = null;
export function getBootstrapNodeId(): string | null {
	return bootstrapNodeId;
}

function getFetchErrorCode(err: any): string {
	return String(err?.code || err?.cause?.code || "");
}

function isTransientFetchError(err: any): boolean {
	const code = getFetchErrorCode(err);
	const message = String(err?.message || err || "").toLowerCase();
	return transientFetchCodes.has(code) || message.includes("socket connection was closed") || message.includes("fetch failed");
}

export async function setVoiceStatus(channelId: string, token: string, content: string, retries = 3) {
	for (let i = 0; i < retries; i++) {
		try {
			const res = await discordFetch(`https://discord.com/api/v10/channels/${channelId}/voice-status`, {
				method: "PUT",
				headers: {
					Authorization: `Bot ${token}`,
					"Content-Type": "application/json",
					"User-Agent": "DiscordBot (1.0.0)",
				},
				body: JSON.stringify({ status: content.slice(0, 500) }),
			});

			if (res.status === 429) {
				const retryAfter = Number(res.headers.get("Retry-After")) || 5;
				console.warn(`Voice Status Rate Limited (Attempt ${i + 1}/${retries}). Retrying after ${retryAfter}s...`);
				await sleep(retryAfter * 1000);
				continue;
			}

			if (res.ok) {
				// Proactively wait if bucket is exhausted (prevents next 429)
				const remaining = Number(res.headers.get("X-RateLimit-Remaining"));
				if (remaining === 0) {
					const resetAfter = Number(res.headers.get("X-RateLimit-Reset-After"));
					if (resetAfter > 0) {
						console.warn(`Voice Status rate limit bucket exhausted, waiting ${resetAfter}s for reset`);
						await sleep(resetAfter * 1000);
					}
				}
				return;
			}

			if (res.status >= 500 && i < retries - 1) {
				const retryAfter = Number(res.headers.get("Retry-After"));
				const delay = retryAfter > 0 ? retryAfter * 1000 : 1000 * (i + 1);
				console.warn(`Voice Status Server Error ${res.status} (Attempt ${i + 1}/${retries}), retrying in ${delay}ms`);
				await sleep(delay);
				continue;
			}

			return;
		} catch (err) {
			const canRetry = i < retries - 1 && isTransientFetchError(err);
			if (!canRetry) {
				console.error("Voice Status Fetch Error:", err);
				return;
			}

			const delay = 1000 * (i + 1);
			console.warn(`Voice Status Fetch Retry (${i + 1}/${retries}): ${getFetchErrorCode(err) || "network error"}, retrying in ${delay}ms`);
			await sleep(delay);
		}
	}
}

export async function updateVoiceStatus(player: LavalinkPlayer, token: string, track?: any) {
	const settings = getVoiceStatusSettings(token, player.guildId);
	const isActive = settings.trackStart.status;
	const template = settings.trackStart.content;
	const channelId = player.voiceChannelId || lastVoiceChannel.get(`${token}:${player.guildId}`);

	if (isActive === false || template === undefined || !channelId) return;

	const currentTrack = track || player.queue.current;

	if (template.trim() === "" || !currentTrack) {
		return setVoiceStatus(channelId, token, "").catch(() => {});
	}

	try {
		const content = applyTemplate(template, currentTrack, clientForPlayer(player));
		await setVoiceStatus(channelId, token, content);
	} catch (err) {
		console.error(`[VoiceStatus] Failed to update for guild ${player.guildId}:`, err);
	}
}

// ─── Streaming Helper ────────────────────────────────────────────────────────

export async function createMusicStream(c: any, callback: (log: (msg: string) => Promise<void>, s: any) => Promise<void>) {
	c.header("Content-Type", "application/json");
	c.header("Cache-Control", "public, no-transform, max-age=0, must-revalidate");

	await rateLimit();

	// BDFD UA must match BDFD-..-..-..- plus optional segment; shape only, values unchecked.
	const lookExistChallengeC = /^BDFD-[^-]+-[^-]+-[^-]+-([^-]+)?$/;
	if (!lookExistChallengeC.test(c.req.header("user-agent") || "")) {
		const checkAccept = c.req.header("accept") === "application/json";
		const checkBrowserMode = c.req.header("sec-fetch-mode") === "same-origin";
		const ipLL = ipToNumber(c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || "127.0.0.1");
		const rrmc = c.req.header("x-challenge-codes") || "";
		const challengeHash = c.req.header("x-challenge") || "";
		const mcToken = c.req.header("x-mc-token") || "";
		const checkValidChallenges = !verifyChallengeHash(rrmc, challengeHash) || !(await verifyChallenge(rrmc, ipLL)) || !verifyMcToken(rrmc, mcToken);
		if (!checkAccept || !checkBrowserMode) {
			c.header("X-Player", "lavalink");
			c.header("X-Warning", "This music endpoint only for BDFD users. Beside that, you need to solve this challenge");
			c.header("Content-Type", "application/json");
			c.header("Content-Encoding", "n");
			return c.body(null, 520);
		}
		if (checkValidChallenges || !(await verifyMusicVsToken(c))) {
			c.header("X-Player", "lavalink");
			c.header("X-Warning", "This music endpoint only for BDFD users. Beside that, you need to solve this challenge");
			c.header("Content-Type", "text/event-stream");
			c.header("Cache-Control", "public, no-cache, no-store, no-transform");
			c.status(302);
			const challengeData = generateChallenge(ipLL);
			const ch = challengeData.challenge;
			const parts: string[] = [];
			let i = 0;
			while (i < ch.length) {
				const len = 1 + Math.floor(Math.random() * 8);
				parts.push(ch.slice(i, i + len));
				i += len;
			}
			const session = createMusicVsSession(String(ipLL), c.req.header("user-agent") || "");
			if (getMusicWasmMode() !== "off") createMusicWasmSession(session.id, session.sid, String(ipLL), c.req.header("user-agent") || "");
			const zvPrism = zzqfSeal({
				p: "/music/verify",
				id: session.id,
				sid: session.sid,
			});
			const payload = JSON.stringify({
				_challenge: true,
				c: parts,
				d: challengeData.difficulty,
				vs: { v: zvPrism },
			});
			const gzipData = zlib.deflateSync(Buffer.from(payload));
			return stream(c, async (s: any) => {
				await s.write(gzipData);
			});
		}
	}

	c.header("X-Player", "lavalink");
	c.header("X-Enc-Route", "v4");
	c.header("X-Route", "LIVE");

	return stream(c, async (s: any) => {
		let isAborted = false;
		let dataWritten = false;
		let loggedSuccessfulRequest = false;
		if (s.onAbort) {
			s.onAbort(() => {
				isAborted = true;
			});
		}

		const safeWrite = async (data: string) => {
			if (isAborted) return;
			try {
				await s.write(data);
			} catch {
				isAborted = true;
			}
		};

		const startTime = Date.now();
		let logIndex = 0;

		await safeWrite('{"_logs":[');

		let logPromise = Promise.resolve();
		const log = async (msg: string): Promise<void> => {
			const elapsed = Date.now() - startTime;
			logPromise = logPromise.then(async () => {
				if (isAborted) return;
				const entry = `[${elapsed}ms] ${msg}`;
				const prefix = logIndex > 0 ? "," : "";
				await safeWrite(`${prefix}${JSON.stringify(entry)}`);
				logIndex++;
			});
		};

		const customS = {
			write: async (data: string) => {
				await logPromise;
				// Route callbacks close the log array and append the final data envelope exactly once.
				if (data.includes('"status":') || data.startsWith('],"data":')) {
					dataWritten = true;
				}
				if (!loggedSuccessfulRequest && data.includes('"status":true')) {
					loggedSuccessfulRequest = true;
					recordRequestLog(c, 200);
				}
				await safeWrite(data);
			},
			onAbort: s.onAbort ? s.onAbort.bind(s) : undefined,
			close: s.close ? s.close.bind(s) : undefined,
		};

		try {
			await callback(log, customS);
			await logPromise;
		} catch (err: any) {
			await logPromise;
			// Nothing may be appended once the final envelope is written.
			if (dataWritten) {
				console.error("[music] stream error after final payload:", err);
			} else {
				await log(`Error: ${err?.message || "Failed to process stream"}`);
				await logPromise;
				await safeWrite(`],"data":${JSON.stringify({ status: false, message: err?.message || "Failed to process stream", type: { primary: "error", alt: "critical" } })}}`);
			}
		}
	});
}

// ─── Lavalink Node Config ─────────────────────────────────────────────────────

let LAVALINK_NODES: any[] = [];

function parseLavalinkHostEntry(entry: string): any | null {
	const parts = entry.split(":");
	if (parts.length < 5) return null;
	const id = parts[0];
	const host = parts[1] || "";
	if (!host) return null;
	const port = parseInt(parts[2]);
	if (isNaN(port)) return null;
	const authorization = parts.length >= 4 ? parts.slice(3, parts[parts.length - 1] === "true" || parts[parts.length - 1] === "false" ? -1 : undefined).join(":") : "";
	const secure = parts[parts.length - 1] === "true";

	return {
		id,
		host,
		port,
		authorization,
		secure,
		retryAmount: 100,
		retryDelay: 5000,
		requestSignalTimeoutMS: 30000,
	};
}

function parseLavalinkNodesFromEnv(): any[] {
	const raw = process.env.LAVALINK_HOST || "";
	if (!raw) return [];

	let hosts: string[];
	try {
		hosts = JSON.parse(raw);
		if (!Array.isArray(hosts)) hosts = [];
	} catch {
		hosts = [raw];
	}
	return hosts
		.filter((h: any) => typeof h === "string" && h.length > 0)
		.map(parseLavalinkHostEntry)
		.filter((n: any) => n !== null);
}

export const localNode: {
	id: string | null;
	host: string;
	port: number;
	authorization: string;
	secure: boolean;
} = {
	id: null,
	host: "",
	port: 2333,
	authorization: "youshallnotpass",
	secure: false,
};

const allNodes = parseLavalinkNodesFromEnv();
for (const n of allNodes) {
	if (n.host === "localhost" || n.host === "127.0.0.1" || n.host === "::1") {
		localNode.id = n.id;
		localNode.host = n.host;
		localNode.port = n.port;
		localNode.authorization = n.authorization;
		localNode.secure = n.secure;
		break;
	}
}

LAVALINK_NODES = allNodes;

function lavalinkNodeList(): any[] {
	return LAVALINK_NODES.filter((n) => n.host && n.host.length > 0);
}

/** Node configs in LAVALINK_HOST order; fallback walks the chain top to bottom. */
function orderedNodeList(_preferLocal: boolean): any[] {
	return lavalinkNodeList();
}

export function getLavalinkNodeIds(preferLocal = false): string[] {
	return orderedNodeList(preferLocal).map((n: any) => n.id);
}

function createLavalinkNodes(manager: LavalinkManager, nodeConfigs: any[]) {
	for (const nodeConfig of nodeConfigs) {
		if (nodeConfig.host && !manager.nodeManager.nodes.has(nodeConfig.id)) {
			const node = manager.nodeManager.createNode(nodeConfig);
			patchNodeTls(node);
			patchNodeClose(node);
		}
	}
}

/** Wait for a specific node (by id) to connect, leaving other registered nodes alone. */
// Dedupe in-flight connect() calls: concurrent connects open duplicate WebSockets.
const nodeConnectLocks = new WeakMap<any, Promise<boolean>>();

function waitForSpecificNodeConnection(manager: LavalinkManager, nodeId: string, timeoutMs: number, connectNode: boolean) {
	const node = manager.nodeManager.nodes.get(nodeId);
	if (isNodeReady(node)) return Promise.resolve(true);
	if (!node) return Promise.resolve(false);

	const existingLock = nodeConnectLocks.get(node);
	if (existingLock) return existingLock;

	const promise = (async () => {
		// Never connect() over a handshaking/open socket: it races and nulls node.socket (TypeError).
		const sock: any = (node as any).socket;
		const alreadyHandshaking = !!sock && typeof sock.readyState === "number" && (sock.readyState === 0 || sock.readyState === 1);
		if (connectNode && !node.connected && !alreadyHandshaking) {
			try {
				(node as any).resetReconnectionAttempts?.();
				node.connect();
			} catch {}
		}
		// WS open ("connected") is not enough: playback requires the session
		// assigned by the `ready` op, which can lag — or never arrive on a
		// wedged node. Wait for the session itself.
		return await waitForNodeSession(node, timeoutMs);
	})().finally(() => {
		nodeConnectLocks.delete(node);
	});

	nodeConnectLocks.set(node, promise);
	return promise;
}

/** Register/connect one node by id and wait up to timeoutMs; leaves other nodes untouched. */
export async function ensureNodeConnected(manager: LavalinkManager, nodeId: string, log?: (msg: string) => Promise<void>, timeoutMs = 8000): Promise<any | null> {
	let node = manager.nodeManager.nodes.get(nodeId);
	if (isNodeReady(node)) return node;

	if (!node) {
		const nodeConfig = LAVALINK_NODES.find((n) => n.id === nodeId);
		if (!nodeConfig) {
			if (log) await log(`Lavalink node config not found: "${nodeId}"`);
			return null;
		}
		node = manager.nodeManager.createNode(nodeConfig);
		patchNodeTls(node);
		patchNodeClose(node);
	}

	if (log) await log(`Connecting Lavalink node "${nodeId}"...`);
	const connected = await waitForSpecificNodeConnection(manager, nodeId, timeoutMs, true);
	if (!connected) {
		if (log) await log(`Lavalink node "${nodeId}" failed to connect`);
		return null;
	}
	if (log) await log(`Lavalink node "${nodeId}" connected`);
	return manager.nodeManager.nodes.get(nodeId) ?? null;
}

async function connectLavalinkWithFallback(manager: LavalinkManager, timeoutMs: number, log?: (msg: string) => Promise<void>, preferLocal = true, connectNodes = true) {
	const nodes = orderedNodeList(preferLocal);
	if (nodes.length === 0) return false;

	const nodeList = nodes.map((n: any) => n.id).join(", ");
	if (log) await log(`Connecting to Lavalink node(s): ${nodeList}`);

	// Allow for at least one LavalinkNode auto-reconnect cycle (retryDelay 5s)
	// when a node throttles the first WS attempt (e.g. close 4000 "try again").
	const perNodeTimeout = Math.max(timeoutMs, 10_000);
	const overallTimeout = Math.min(perNodeTimeout * nodes.length, 15_000);

	createLavalinkNodes(manager, nodes);

	const pending = new Set(nodes.map((node) => node.id as string));
	let settled = false;
	let winnerId: string | null = null;
	let resolveResult!: (connected: boolean) => void;
	const result = new Promise<boolean>((resolve) => {
		resolveResult = resolve;
	});
	const succeed = (id: string) => {
		if (settled) return;
		settled = true;
		winnerId = id;
		if (!bootstrapNodeId) bootstrapNodeId = id;
		resolveResult(true);
	};
	const fail = (id: string) => {
		pending.delete(id);
		if (!settled && pending.size === 0) {
			settled = true;
			resolveResult(false);
		}
	};

	for (const nodeConfig of nodes) {
		const id = nodeConfig.id as string;
		const node = manager.nodeManager.nodes.get(id);
		if (node?.connected) {
			void (async () => {
				// WS-open precedes the ready op (sessionId) and the /info fetch;
				// wait for the session itself instead of a fixed 50ms stability window.
				const ready = await waitForNodeSession(manager.nodeManager.nodes.get(id), perNodeTimeout);
				if (ready) succeed(id);
				else fail(id);
			})();
			continue;
		}
		void waitForSpecificNodeConnection(manager, id, perNodeTimeout, connectNodes).then(async (connected) => {
			if (!connected) {
				fail(id);
				return;
			}
			await new Promise((resolve) => setTimeout(resolve, 50));
			const stable = manager.nodeManager.nodes.get(id);
			if (isNodeReady(stable)) succeed(id);
			else fail(id);
		});
	}

	const timeout = setTimeout(() => {
		if (!settled) {
			settled = true;
			resolveResult(false);
		}
	}, overallTimeout);
	const connected = await result;
	clearTimeout(timeout);
	if (!connected) {
		if (log) await log("All Lavalink nodes failed to connect");
		return false;
	}

	const stableNode = manager.nodeManager.nodes.get(winnerId || "");
	if (!isNodeReady(stableNode)) {
		if (log) await log(`Lavalink node "${winnerId}" dropped immediately`);
		return false;
	}
	if (log) await log(`Connected to Lavalink node "${stableNode?.id}"`);
	return true;
}

/** Connect the local node for the radio endpoint; null when unavailable. */
export async function ensureLocalNode(manager: LavalinkManager, log?: (msg: string) => Promise<void>): Promise<any | null> {
	if (!localNode.id) {
		if (log) await log("No localhost Lavalink node is configured in LAVALINK_HOST");
		return null;
	}
	return ensureNodeConnected(manager, localNode.id, log, 8000);
}

// ─── Player Pool ──────────────────────────────────────────────────────────────

const AUTO_DESTROY_DELAY = 1 * 60 * 1000; // 1 minute
const pendingPlayers = new Map<string, Promise<{ client: Client; player: LavalinkManager }>>();

interface ManagedPlayer {
	client: Client;
	player: LavalinkManager; // "player" kept for API compat with routes
	ready: Promise<void>;
	startup?: Promise<void>;
	destroyTimer: ReturnType<typeof setTimeout> | null;
	reconnecting?: Promise<void> | null;
	contextCached?: boolean;
}

const g = globalThis as any;

const players: Map<string, ManagedPlayer> = g.__vgjr_players || (g.__vgjr_players = new Map<string, ManagedPlayer>());
const musicLogCooldowns: Map<string, number> = g.__vgjr_musicLogCooldowns || (g.__vgjr_musicLogCooldowns = new Map<string, number>());

// 24/7 state "token:guildId" → bool; kept separate so it survives player recreation.
const state247: Map<string, boolean> = g.__vgjr_state247 || (g.__vgjr_state247 = new Map<string, boolean>());

// Per-token key index for state247; state247 remains the source of truth.
let state247ByToken: Map<string, Set<string>> = g.__vgjr_state247_by_token;
if (!state247ByToken) {
	state247ByToken = new Map<string, Set<string>>();
	g.__vgjr_state247_by_token = state247ByToken;
	// Rebuild when upgrading from a module instance that did not maintain the index.
	for (const key of state247.keys()) {
		const sep = key.lastIndexOf(":");
		if (sep < 0) continue;
		const token = key.slice(0, sep);
		let guilds = state247ByToken.get(token);
		if (!guilds) state247ByToken.set(token, (guilds = new Set<string>()));
		guilds.add(key);
	}
}

// Last known VC "token:guildId" → voiceChannelId; fallback when playerDestroy clears voiceChannelId.
const lastVoiceChannel: Map<string, string> = g.__vgjr_lastVoiceChannel || (g.__vgjr_lastVoiceChannel = new Map<string, string>());

// Persistent voice status settings: "token:guildId" → { trackStart: { status, content }, ... }
export const voiceStatusStore: Map<string, any> = g.__vgjr_voiceStatusStore || (g.__vgjr_voiceStatusStore = new Map<string, any>());

export function getVoiceStatusSettings(token: string, guildId: string) {
	const key = `${token}:${guildId}`;
	return (
		voiceStatusStore.get(key) || {
			trackStart: { status: false, content: "" },
			queueEnd: { status: false, content: "" },
		}
	);
}

export function setVoiceStatusSetting(token: string, guildId: string, type: string, status: boolean, content: string) {
	const key = `${token}:${guildId}`;
	const current = getVoiceStatusSettings(token, guildId);
	if (type === "trackStart") current.trackStart = { status, content };
	else if (type === "queueEnd") current.queueEnd = { status, content };
	voiceStatusStore.set(key, current);
}

// Persistent message status settings: "token:guildId" → { trackStart: { status, channelId, content }, ... }
export const messageStatusStore: Map<string, any> = g.__vgjr_messageStatusStore || (g.__vgjr_messageStatusStore = new Map());

export function getMessageStatusSettings(token: string, guildId: string) {
	const key = `${token}:${guildId}`;
	return (
		messageStatusStore.get(key) || {
			trackStart: { status: false, channelId: "", content: "" },
			queueEnd: { status: false, channelId: "", content: "" },
		}
	);
}

export function setMessageStatusSetting(token: string, guildId: string, type: string, status: boolean, channelId: string, content: string) {
	const key = `${token}:${guildId}`;
	const current = getMessageStatusSettings(token, guildId);
	if (type === "trackStart") current.trackStart = { status, channelId, content };
	else if (type === "queueEnd") current.queueEnd = { status, channelId, content };
	messageStatusStore.set(key, current);
}

// Vote-skip state: "token:guildId" → { trackId, voters[] } for the current track.
export const voteSkipStore: Map<string, any> = g.__vgjr_voteSkipStore || (g.__vgjr_voteSkipStore = new Map<string, any>());

export function getVoteSkipState(token: string, guildId: string) {
	return voteSkipStore.get(`${token}:${guildId}`) ?? { trackId: null, voters: [] as string[] };
}

export function toggleVoteSkip(token: string, guildId: string, userId: string, trackId: string): { voters: string[]; voted: boolean } {
	const key = `${token}:${guildId}`;
	let current = voteSkipStore.get(key);
	if (!current || current.trackId !== trackId) current = { trackId, voters: [] as string[] };
	const at = current.voters.indexOf(userId);
	let voted: boolean;
	if (at >= 0) {
		current.voters.splice(at, 1);
		voted = false;
	} else {
		current.voters.push(userId);
		voted = true;
	}
	voteSkipStore.set(key, current);
	return { voters: [...current.voters], voted };
}

export function clearVoteSkip(token: string, guildId: string) {
	voteSkipStore.delete(`${token}:${guildId}`);
}

const MESSAGE_FLAGS_COMPONENTS_V2 = 1 << 15;
const COMPONENTS_V2_TYPES = new Set([9, 10, 11, 12, 13, 14, 17]);
const TOP_LEVEL_COMPONENT_TYPES = new Set([1, 9, 10, 12, 13, 14, 17]);

function hasComponentsV2Flag(flags: any): boolean {
	if (typeof flags === "number") return (flags & MESSAGE_FLAGS_COMPONENTS_V2) !== 0;
	if (typeof flags === "string") return flags.split(/[\s,|]+/).includes("IsComponentsV2");
	if (Array.isArray(flags)) return flags.includes("IsComponentsV2");
	return false;
}

export function isComponentsV2Payload(payload: any): boolean {
	const components = Array.isArray(payload?.components) ? payload.components : [];
	return hasComponentsV2Flag(payload?.flags) || components.some((component: any) => COMPONENTS_V2_TYPES.has(Number(component?.type)));
}

function cleanupEmbeds(embeds: any[]): any[] {
	return embeds.map((e: any) => {
		if (!e || typeof e !== "object") return e;
		if (e.footer && (!e.footer.icon_url || e.footer.icon_url === "null" || e.footer.icon_url === "undefined")) {
			delete e.footer.icon_url;
		}
		if (e.footer && !e.footer.text) delete e.footer;
		if (e.author && (!e.author.icon_url || e.author.icon_url === "null" || e.author.icon_url === "undefined")) {
			delete e.author.icon_url;
		}
		if (e.author && !e.author.name) delete e.author;
		if (e.thumbnail && (!e.thumbnail.url || e.thumbnail.url === "null" || e.thumbnail.url === "undefined")) {
			delete e.thumbnail;
		}
		if (e.image && (!e.image.url || e.image.url === "null" || e.image.url === "undefined")) {
			delete e.image;
		}
		return e;
	});
}

export function normalizeMessagePayload(input: any): {
	payload?: any;
	error?: string;
} {
	if (typeof input !== "object" || input === null || Array.isArray(input)) {
		return {
			error: 'Content must be a JSON object (e.g. {"content":"...","embeds":[...]})',
		};
	}

	if (isComponentsV2Payload(input)) {
		if (!Array.isArray(input.components) || input.components.length === 0) {
			return { error: "Components V2 requires a non-empty components array" };
		}
		if (input.content !== undefined && input.content !== "") {
			return { error: "Components V2 does not allow the content field" };
		}
		if (input.embeds !== undefined) {
			return { error: "Components V2 does not allow the embeds field" };
		}
		if (input.poll !== undefined) {
			return { error: "Components V2 does not allow the poll field" };
		}
		if (input.stickers !== undefined) {
			return { error: "Components V2 does not allow the stickers field" };
		}
		for (const component of input.components) {
			if (!component || typeof component !== "object" || Array.isArray(component)) {
				return { error: "Each top-level component must be an object" };
			}
			if (!TOP_LEVEL_COMPONENT_TYPES.has(Number(component.type))) {
				return {
					error: `Component type ${String(component.type)} cannot be sent at the top level`,
				};
			}
		}
		delete input.content;
		input.flags = typeof input.flags === "number" ? input.flags | MESSAGE_FLAGS_COMPONENTS_V2 : MESSAGE_FLAGS_COMPONENTS_V2;
		return { payload: input };
	}

	if (Array.isArray(input.embeds)) input.embeds = cleanupEmbeds(input.embeds);
	if (Array.isArray(input.components)) {
		for (const component of input.components) {
			if (!component || typeof component !== "object" || Array.isArray(component)) {
				return { error: "Each top-level component must be an object" };
			}
			if (Number(component.type) !== 1) {
				return {
					error: "Only action rows can be sent at the top level without Components V2",
				};
			}
		}
	}
	if (typeof input.content === "string") input.content = input.content.slice(0, 2000);
	return { payload: input };
}

async function sendMessageStatus(client: any, token: string, guildId: string, type: string, track?: any) {
	try {
		const settings = getMessageStatusSettings(token, guildId);
		const setting = type === "trackStart" ? settings.trackStart : settings.queueEnd;
		if (!setting.status || !setting.channelId || !setting.content) return;

		let resolved = setting.content;
		if (track && setting.content.includes("{")) {
			resolved = applyTemplate(setting.content, track, client);
		}

		let payload: any;
		try {
			payload = JSON.parse(resolved);
			if (typeof payload !== "object" || payload === null) payload = { content: resolved };
		} catch {
			payload = { content: resolved };
		}

		const prepared = normalizeMessagePayload(payload);
		if (prepared.error) throw new Error(prepared.error);
		payload = prepared.payload;

		const channel = await client.channels.fetch(setting.channelId);
		if (channel && typeof channel.send === "function") {
			await channel.send(payload);
		}
	} catch (err: any) {
		const errMsg = err?.message || "";
		if (["invalid form body", "unknown channel"].includes(errMsg.toLowerCase())) {
			const current = getMessageStatusSettings(token, guildId);
			if (type === "trackStart") current.trackStart = { status: false, channelId: "", content: "" };
			else if (type === "queueEnd") current.queueEnd = { status: false, channelId: "", content: "" };
			messageStatusStore.set(`${token}:${guildId}`, current);
			console.error(`[MessageStatus] Invalid body — disabled ${type} config for guild ${guildId}`);
		} else {
			console.error(`[MessageStatus] Failed to send ${type} message for guild ${guildId}:`, err);
		}
	}
}

export function get247Key(token: string, guildId: string) {
	return `${token}:${guildId}`;
}

function index247Add(token: string, guildId: string) {
	const key = get247Key(token, guildId);
	let guilds = state247ByToken.get(token);
	if (!guilds) state247ByToken.set(token, (guilds = new Set<string>()));
	guilds.add(key);
}

function index247Remove(token: string, guildId: string) {
	const key = get247Key(token, guildId);
	const guilds = state247ByToken.get(token);
	if (!guilds) return;
	guilds.delete(key);
	if (guilds.size === 0) state247ByToken.delete(token);
}

/** True when at least one guild under this token still has 24/7 enabled. */
function hasAny247(token: string): boolean {
	const guilds = state247ByToken.get(token);
	if (!guilds) return false;
	for (const key of guilds) {
		if (state247.get(key)) return true;
	}
	return false;
}

export function set247(token: string, guildId: string, value: boolean) {
	state247.set(get247Key(token, guildId), value);
	index247Add(token, guildId);
}
export function get247(token: string, guildId: string): boolean {
	return state247.get(get247Key(token, guildId)) ?? false;
}
export function clear247(token: string, guildId: string) {
	state247.delete(get247Key(token, guildId));
	index247Remove(token, guildId);
}
// Clear all 24/7 entries for a token so a re-created client never auto-rejoins.
export function clearAll247(token: string) {
	const guilds = state247ByToken.get(token);
	if (guilds) {
		for (const key of guilds) state247.delete(key);
		state247ByToken.delete(token);
	}
}

function musicErrorMessage(err: any): string {
	if (!err) return "Unknown error";
	if (typeof err === "string") return err;
	const msg = err.message || err.name || String(err);
	const path = err.path ? ` (${err.path})` : "";
	return `${msg}${path}`;
}

function isKnownTransientMusicError(err: any): boolean {
	const msg = musicErrorMessage(err);
	return err?.name === "TimeoutError" || err?.code === 23 || err?.code === "ConnectionRefused" || err?.code === "ECONNRESET" || err?.code === "EPIPE" || err?.code === "ETIMEDOUT" || msg.includes("The operation timed out") || msg.includes("Unable to connect") || msg.includes("ConnectionRefused") || msg.includes("The node is not connected") || msg.includes("Node is not connected") || msg.includes("fetch failed") || msg.includes("ECONNREFUSED") || msg.includes("ECONNRESET") || msg.includes("EPIPE") || msg.includes("ETIMEDOUT") || msg.includes("WebSocket was closed before the connection was established") || msg.includes("not ready, or not up to date") || msg.includes("not ready or not up to date");
}

const MUSIC_RETRYABLE_CODES = new Set(["ECONNRESET", "ECONNREFUSED", "EPIPE", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN", "ConnectionRefused"]);

/** True when the error looks like a dropped Lavalink connection (worth one retry after reconnect). */
export function isMusicConnectionError(err: any): boolean {
	if (!err) return false;
	if (MUSIC_RETRYABLE_CODES.has(err?.code)) return true;
	const msg = musicErrorMessage(err);
	return msg.includes("ECONNRESET") || msg.includes("ECONNREFUSED") || msg.includes("EPIPE") || msg.includes("ETIMEDOUT") || msg.includes("fetch failed") || msg.includes("Unable to connect") || msg.includes("The node is not connected") || msg.includes("Node is not connected") || msg.includes("WebSocket was closed before the connection was established") || msg.includes("All Lavalink nodes failed to connect") || msg.includes("not ready, or not up to date") || msg.includes("not ready or not up to date");
}

/** Run a Lavalink player op, retrying once after a node reconnect when the connection drops. Rethrows non-connection errors immediately and the last error if the retry also fails. */
export async function withPlayerNodeRetry<T>(manager: any, guildPlayer: any, log: ((msg: string) => Promise<void>) | undefined, label: string, fn: () => Promise<T>): Promise<T> {
	try {
		return await fn();
	} catch (err: any) {
		if (!isMusicConnectionError(err)) throw err;
		const nodeId = guildPlayer?.node?.id;
		if (log) await log(`${label} hit connection error (${musicErrorMessage(err)}) — reconnecting node and retrying...`);
		try {
			if (nodeId) await ensureNodeConnected(manager, nodeId, log);
		} catch {}
		return await fn();
	}
}

const MUSIC_LOG_COOLDOWN_MAX = 500;
const MUSIC_LOG_COOLDOWN_TTL = 5 * 60 * 1000;

function pruneMusicLogCooldowns(now: number) {
	// Drop stale entries first, then evict the oldest until the map is back under the cap.
	for (const [key, ts] of musicLogCooldowns) {
		if (now - ts > MUSIC_LOG_COOLDOWN_TTL) musicLogCooldowns.delete(key);
	}
	while (musicLogCooldowns.size > MUSIC_LOG_COOLDOWN_MAX) {
		let oldestKey: string | null = null;
		let oldestTs = Infinity;
		for (const [key, ts] of musicLogCooldowns) {
			if (ts < oldestTs) {
				oldestTs = ts;
				oldestKey = key;
			}
		}
		if (oldestKey === null) break;
		musicLogCooldowns.delete(oldestKey);
	}
}

function warnMusicThrottled(key: string, message: string, cooldownMs = 60_000) {
	const now = Date.now();
	const last = musicLogCooldowns.get(key) || 0;
	if (now - last < cooldownMs) return;
	musicLogCooldowns.set(key, now);
	if (musicLogCooldowns.size > MUSIC_LOG_COOLDOWN_MAX) pruneMusicLogCooldowns(now);
	console.warn(message);
}

function safeResumePosition(player: LavalinkPlayer): number | undefined {
	const currentTrack = player.queue.current as any;
	const duration = Number(currentTrack?.info?.duration || 0);
	const position = Number(player.position || 0);

	if (!Number.isFinite(duration) || duration <= 0) return undefined;
	if (!Number.isFinite(position) || position <= 0) return undefined;

	const maxPosition = duration - 1000;
	if (maxPosition <= 0 || position >= maxPosition) return undefined;

	return Math.max(1, Math.floor(position));
}

/** Map of source names to the source-manager string a Lavalink node exposes in info.sourceManagers. */
const SOURCE_MANAGER_NAMES: Record<string, string> = {
	soundcloud: "soundcloud",
	youtube: "youtube",
	youtubemusic: "youtube",
	bandcamp: "bandcamp",
	twitch: "twitch",
	vimeo: "vimeo",
	tiktok: "tiktok",
	mixcloud: "mixcloud",
	spotify: "spotify",
	applemusic: "applemusic",
	deezer: "deezer",
};

/** Pick a connected node that can actually play `track`; fall back to any connected node. */
function findPlayerCapableNode(manager: any, excludedNodeId: string, track: any): any {
	const connectedNodes = [...manager.nodeManager.nodes.values()].filter((n: any) => isNodeReady(n) && n.id !== excludedNodeId);
	if (connectedNodes.length === 0) return null;

	if (!track) return connectedNodes[0];
	if (typeof (track as any).track === "string" && (track as any).track.length > 0) return connectedNodes[0];

	const sourceName = ((track.info as any)?.sourceName || (track.info as any)?.actualSourceName || "").toLowerCase().replace(/\s+/g, "");
	const managerName = SOURCE_MANAGER_NAMES[sourceName];
	if (!managerName) return connectedNodes[0];

	// First priority: nodes where info.sourceManagers explicitly includes managerName
	const confirmed = connectedNodes.filter((n: any) => {
		const managers: string[] | undefined = n?.info?.sourceManagers;
		return Array.isArray(managers) && managers.some((m) => m.toLowerCase() === managerName || m.toLowerCase().includes(managerName));
	});
	if (confirmed.length > 0) return confirmed[0];

	// Second priority: nodes where info is not loaded yet (managers is empty/undefined)
	const unknownInfo = connectedNodes.filter((n: any) => !n?.info?.sourceManagers || !Array.isArray(n.info.sourceManagers) || n.info.sourceManagers.length === 0);
	if (unknownInfo.length > 0) return unknownInfo[0];

	// Last resort: first connected node
	return connectedNodes[0];
}

/** Re-connect voice and resume the current track on a player, used after node switches. */
function autoResumePlayer(player: LavalinkPlayer, reason: string) {
	const manager: any = (player as any).LavalinkManager;
	if (isRecentlyResumed(manager, player.guildId)) return; // node session resumed — playback already ongoing node-side
	// Re-connect voice to send voice state to the new Lavalink session before resuming.
	if (!player.voiceChannelId) return;
	player
		.connect()
		.then(async () => {
			// Wait for voice state updates to reach the node before playing
			await new Promise((r) => setTimeout(r, 2500));

			if (isRecentlyResumed(manager, player.guildId)) return;
			if (player.queue.current) {
				if (!(await waitForNodeSession(player.node, 10_000))) {
					warnMusicThrottled(`resume-node:${player.guildId}`, `Auto-resume (${reason}) skipped for guild ${player.guildId}: Lavalink node "${player.node?.id || "?"}" not ready (no session)`, 30_000);
					return;
				}

				const position = safeResumePosition(player);
				console.log(`Auto-resuming playback for guild ${player.guildId} (${reason})${position ? ` at ${position}ms` : ""}`);
				let playPromise: Promise<any>;
				try {
					playPromise = position === undefined ? player.play() : player.play({ position });
				} catch (err: any) {
					const msg = musicErrorMessage(err);
					if (isKnownTransientMusicError(err) || msg.includes("PlayerOption#position")) {
						warnMusicThrottled(`resume:${player.guildId}`, `Auto-resume (${reason}) skipped for guild ${player.guildId}: ${msg}`, 30_000);
						return;
					}
					console.error(`Failed to auto-resume (${reason}) for guild ${player.guildId}:`, msg);
					return;
				}
				playPromise.catch((err: any) => {
					const msg = musicErrorMessage(err);
					if (isKnownTransientMusicError(err) || msg.includes("PlayerOption#position")) {
						warnMusicThrottled(`resume:${player.guildId}`, `Auto-resume (${reason}) skipped for guild ${player.guildId}: ${msg}`, 30_000);
						return;
					}
					console.error(`Failed to auto-resume (${reason}) for guild ${player.guildId}:`, msg);
				});
			}
		})
		.catch((err) => {
			const msg = musicErrorMessage(err);
			if (isKnownTransientMusicError(err)) {
				warnMusicThrottled(`voice-reconnect:${player.guildId}`, `Voice reconnect (${reason}) skipped for guild ${player.guildId}: ${msg}`, 30_000);
				return;
			}
			console.error(`Failed to re-connect voice (${reason}) for guild ${player.guildId}:`, msg);
		});
}

export function hasActivePlayer(token: string): boolean {
	return players.has(token);
}

/**
 * Returns true if the player for the given guild is a radio player (has `__isRadio` flag).
 */
export async function isRadioActive(token: string, guildId: string, log?: (msg: string) => Promise<void>): Promise<boolean> {
	if (!hasActivePlayer(token)) return false;
	const { player: manager } = await getOrCreatePlayer(token, log);
	const gp = manager.players.get(guildId);
	return !!gp?.get?.("__isRadio");
}

function scheduleAutoDestroy(token: string) {
	const managed = players.get(token);
	if (!managed) return;

	// Never auto-destroy if any guild under this token has 24/7 active
	for (const [, p] of managed.player.players) {
		if (get247(token, p.guildId)) {
			console.log(`⏭  Auto-destroy skipped — 24/7 active for guild ${p.guildId} (token: ...${token.slice(-6)})`);
			return;
		}
	}
	// Also check state247 directly (player may already be destroyed)
	if (hasAny247(token)) {
		console.log(`⏭  Auto-destroy skipped — 24/7 still set in state map (token: ...${token.slice(-6)})`);
		return;
	}

	if (managed.destroyTimer) clearTimeout(managed.destroyTimer);

	managed.destroyTimer = setTimeout(async () => {
		const current = players.get(token);
		if (!current) return;

		// Re-check 24/7 at fire time too
		if (hasAny247(token)) {
			console.log(`⏭  Auto-destroy cancelled at fire time — 24/7 active (token: ...${token.slice(-6)})`);
			return;
		}

		let hasActivity = false;
		for (const [, p] of current.player.players) {
			if (p.playing || p.paused || p.queue.tracks.length > 0) {
				hasActivity = true;
				break;
			}
		}

		if (!hasActivity) {
			console.log(`🧹 Auto-destroying idle music client (token: ...${token.slice(-6)})`);
			await destroyPlayer(token);
		}
	}, AUTO_DESTROY_DELAY);
}

function cancelAutoDestroy(token: string) {
	const managed = players.get(token);
	if (!managed?.destroyTimer) return;
	clearTimeout(managed.destroyTimer);
	managed.destroyTimer = null;
}

// Install global crash handlers once: hot reload can re-evaluate this module.
if (!g.__vgjr_music_process_handlers_installed) {
	g.__vgjr_music_process_handlers_installed = true;

	process.on("uncaughtException", (err) => {
		const msg = musicErrorMessage(err);
		if (msg.includes("Argument 'data.encoded' must be present")) {
			console.error("Caught and suppressed a crash in lavalink-client (trackStuck event):", msg);
			return;
		}
		if (isKnownTransientMusicError(err)) {
			warnMusicThrottled("uncaught", `Suppressed transient music exception: ${msg}`);
			return;
		}
		// Bun throws DOMException TimeoutError when discord.js closes a dead WebSocket.
		if (err.name === "TimeoutError" || (err as any).code === 23) {
			console.warn("Suppressed WebSocket TimeoutError during cleanup:", msg);
			return;
		}
		console.error("[music] Uncaught Exception (unrecognized):", msg, err);
	});

	process.on("unhandledRejection", (reason: any) => {
		const msg = musicErrorMessage(reason);
		// Only known non-fatal WebSocket/network errors from discord.js/lavalink are suppressed.
		const isKnownRejection = isKnownTransientMusicError(reason) || reason?.name === "TimeoutError" || (reason as any)?.code === 23 || msg.includes("The operation timed out") || msg.includes("WebSocket was closed") || msg.includes("Cannot send data") || msg.includes("writableStreamDefaultWriterRelease");
		if (isKnownRejection) {
			warnMusicThrottled("unhandled", `Suppressed transient music rejection: ${msg}`);
			return;
		}
		console.error("[music] Unhandled Rejection (unrecognized):", msg, reason);
	});
}

export async function getOrCreatePlayer(token: string, log?: (msg: string) => Promise<void>, preferLocal = true): Promise<{ client: Client; player: LavalinkManager }> {
	const existing = players.get(token);
	if (existing) {
		if (existing.startup) {
			await existing.startup;
		} else {
			await existing.ready;
		}
		cancelAutoDestroy(token);

		// Safety: Ensure manager has nodes (in case they were lost during a previous cleanup or error)
		if (existing.player.nodeManager.nodes.size === 0 && LAVALINK_NODES.length > 0) {
			if (log) await log(`Recovering lost Lavalink node configurations...`);
			for (const nodeConfig of LAVALINK_NODES) {
				if (nodeConfig.host) {
					const node = existing.player.nodeManager.createNode(nodeConfig);
					patchNodeTls(node);
					patchNodeClose(node);
				}
			}
		}

		// Sanity check: Ensure at least one node is connected
		const allNodes = [...existing.player.nodeManager.nodes.values()];
		const connectedCount = allNodes.filter((n) => n.connected).length;

		if (connectedCount === 0 && allNodes.length > 0) {
			if (existing.reconnecting) {
				if (log) await log(`A reconnection attempt is already in progress, waiting...`);
				await existing.reconnecting;
			} else {
				existing.reconnecting = (async () => {
					if (log) await log(`All Lavalink nodes are disconnected. Reconnecting...`);
					await connectLavalinkWithFallback(existing.player, 8000, log, preferLocal);
				})();

				try {
					await existing.reconnecting;
				} finally {
					existing.reconnecting = null;
				}
			}

			const finalConnectedCount = [...existing.player.nodeManager.nodes.values()].filter((n) => n.connected).length;
			if (finalConnectedCount === 0) {
				await destroyPlayer(token);
				throw new Error("Lavalink reconnection failed. The music client has been reset for a fresh start. Please ensure your Lavalink server is running and try again.");
			}
			if (log) await log(`Successfully reconnected ${finalConnectedCount} Lavalink node(s).`);
		}

		if (!existing.contextCached) ensureContextCached(existing);
		return { client: existing.client, player: existing.player };
	}

	if (pendingPlayers.has(token)) {
		if (log) await log(`Waiting for background client initialization...`);
		const result = await pendingPlayers.get(token)!;

		// After waiting for the pending client, ensure the context is cached
		const managed = players.get(token);
		if (managed && !managed.contextCached) {
			ensureContextCached(managed);
		}
		return result;
	}

	let initResolve: (val: { client: Client; player: LavalinkManager }) => void;
	let initReject: (err: any) => void;
	const initPromise = new Promise<{ client: Client; player: LavalinkManager }>((res, rej) => {
		initResolve = res;
		initReject = rej;
	});

	pendingPlayers.set(token, initPromise);

	(async () => {
		try {
			if (log) await log("Creating Lavalink player...");

			const client: Client = new Client({
				intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMembers],
				presence: { status: "invisible" },
			});

			// Placeholder until the client is ready (id filled in on clientReady)
			const manager = new LavalinkManager({
				nodes: LAVALINK_NODES.filter((n) => n.host && n.host.length > 0),
				sendToShard: (guildId, payload) => {
					try {
						const shard = client.guilds.cache.get(guildId)?.shard;
						if (shard?.status === 0) shard.send(payload); // 0 = READY
					} catch {
						/* shard gone, ignore */
					}
				},
				client: { id: "pending", username: "pending" },
				autoSkip: true,
				playerOptions: {
					defaultSearchPlatform: "ytmsearch",
					requesterTransformer: (requester: any) => plainRequester(requester),
					onDisconnect: {
						autoReconnect: false, // We handle this ourselves in the node connect event
						destroyPlayer: false,
					},
					onEmptyQueue: {
						// Never auto-destroy here; queueEnd handles it so 24/7 mode works.
						destroyAfterMs: undefined,
						autoPlayFunction: async (player, lastPlayedTrack) => {
							await fillAutoplay(player, lastPlayedTrack);
						},
					},
				},
				queueOptions: {
					maxPreviousTracks: 100,
				},
			});

			// Patch all nodes for scoped TLS bypass and close suppression before init() connects them
			for (const node of manager.nodeManager.nodes.values()) {
				patchNodeTls(node);
				patchNodeClose(node);
			}

			// Forward Discord gateway events to Lavalink
			client.on("raw", (d: any) => manager.sendRawData(d));

			// ─ Shared 24/7 Reconnect ───────────────
			const reconnecting247 = new Set<string>(); // dedup concurrent calls per guild

			const reconnect247 = async (guildId: string, voiceChannelId: string, label: string) => {
				// Bail if this token's client was already destroyed
				if (!players.has(token)) {
					console.log(`24/7 reconnect skipped — client already destroyed (token: ...${token.slice(-6)})`);
					return;
				}
				// Dedup: skip if a reconnect is already in-flight for this guild
				if (reconnecting247.has(guildId)) {
					console.log(`24/7 reconnect already in-flight for guild ${guildId}, skipping`);
					return;
				}
				reconnecting247.add(guildId);
				console.log(`24/7 reconnect for guild ${guildId} → VC ${voiceChannelId} (${label})`);
				await new Promise((r) => setTimeout(r, 1500));
				try {
					if (!players.has(token) || client.ws.status !== 0) {
						console.log(`24/7 reconnect aborted — client not ready (token: ...${token.slice(-6)})`);
						return;
					}
					let p = manager.players.get(guildId);
					if (!p) {
						p = await manager.createPlayer({
							guildId,
							voiceChannelId,
							selfDeaf: true,
							selfMute: false,
						});
					}
					if (!p.connected) {
						p.voiceChannelId = voiceChannelId;
						await p.connect();
					}
					set247(token, guildId, true);
					lastVoiceChannel.set(`${token}:${guildId}`, voiceChannelId);
					console.log(`24/7 reconnected to VC ${voiceChannelId} for guild ${guildId}`);

					const settings = getVoiceStatusSettings(token, guildId);
					const currentTrack = p.queue.current;
					const useTrackStart = !!currentTrack;
					const setting = useTrackStart ? settings.trackStart : settings.queueEnd;
					const trackToUse = currentTrack || p.queue.previous[p.queue.previous.length - 1];

					if (setting.status && setting.content && setting.content.trim() !== "") {
						const content = trackToUse ? applyTemplate(setting.content, trackToUse, clientForPlayer(p)) : setting.content;
						setVoiceStatus(voiceChannelId, token, content).catch(() => {});
					}
				} catch (err: any) {
					const msg = musicErrorMessage(err);
					if (isKnownTransientMusicError(err)) {
						warnMusicThrottled(`247-reconnect:${guildId}`, `24/7 reconnect skipped for guild ${guildId}: ${msg}`, 30_000);
					} else {
						console.error(`24/7 reconnect failed for guild ${guildId}: ${msg}`);
					}
				} finally {
					reconnecting247.delete(guildId);
				}
			};

			// After shard resume the manager/node survives but voice server state is lost and must be re-sent.
			const reconnectAllVoiceAfterShardResume = async () => {
				if (!players.has(token)) return;
				// Give the gateway a moment to re-sync guild/voice caches before reconnecting
				await new Promise((r) => setTimeout(r, 1500));
				if (!players.has(token) || client.ws.status !== 0) {
					console.log(`Shard resume voice reconnect aborted — client not ready (token: ...${token.slice(-6)})`);
					return;
				}
				for (const p of manager.players.values()) {
					const guildId = p.guildId;
					const voiceChannelId = p.voiceChannelId ?? lastVoiceChannel.get(`${token}:${guildId}`);
					if (!voiceChannelId) continue;

					if (get247(token, guildId)) {
						reconnect247(guildId, voiceChannelId, "shardResume");
						continue;
					}

					if (!p.connected) {
						try {
							p.voiceChannelId = voiceChannelId;
							await p.connect();
							// Wait for voice state updates to reach the node before playing
							await new Promise((r) => setTimeout(r, 2500));
							if (p.queue.current && p.node?.connected) {
								const position = safeResumePosition(p);
								console.log(`Resuming playback after shard resume for guild ${guildId}${position ? ` at ${position}ms` : ""}`);
								const playPromise = position === undefined ? p.play() : p.play({ position });
								playPromise.catch((err: any) => {
									const msg = musicErrorMessage(err);
									if (!isKnownTransientMusicError(err) && !msg.includes("PlayerOption#position")) {
										console.error(`Failed to resume after shard resume for guild ${guildId}: ${msg}`);
									}
								});
							}
						} catch (err: any) {
							const msg = musicErrorMessage(err);
							if (!isKnownTransientMusicError(err)) {
								console.error(`Failed to re-establish voice after shard resume for guild ${guildId}: ${msg}`);
							}
						}
					}
				}
			};

			// ─ Player State Saves (for session resuming) ──
			// globalThis-backed like the other music state above, so saves survive --hot module reloads.
			const playerSaveAt: Map<string, number> = (g[`__vgjr_playerSaveAt:${token}`] ||= new Map());
			const playerSaves: Map<string, any> = (g[`__vgjr_playerSaves:${token}`] ||= new Map());
			const savePlayerState = (p: any, force = false) => {
				try {
					if (!p?.guildId) return;
					const now = Date.now();
					if (!force && now - (playerSaveAt.get(p.guildId) ?? 0) < 5000) return;
					playerSaveAt.set(p.guildId, now);
					playerSaves.set(p.guildId, {
						guildId: p.guildId,
						voiceChannelId: p.voiceChannelId ?? null,
						options: {
							selfDeaf: p.options?.selfDeaf,
							selfMute: p.options?.selfMute,
							applyVolumeAsFilter: p.options?.applyVolumeAsFilter,
							instaUpdateFiltersFix: p.options?.instaUpdateFiltersFix,
							vcRegion: p.options?.vcRegion,
						},
						volume: p.volume,
						repeatMode: p.repeatMode,
						paused: p.paused,
						playing: p.playing,
						filters: safePlain(p.filterManager?.data),
						equalizer: safePlain(p.filterManager?.equalizerBands),
						custom: { autoplay: !!p.get?.("autoplay"), isRadio: !!p.get?.("__isRadio") },
						nodeId: p.node?.id,
						savedAt: now,
					});
				} catch {}
			};
			manager.on("playerUpdate", (_old: any, p: any) => savePlayerState(p));
			manager.on("playerClientUpdate", (_old: any, p: any) => savePlayerState(p, true));

			// ─ Manager Events ───────────────────
			manager.on("trackStart", (p, track) => {
				clearVoteSkip(token, p.guildId);
				updateVoiceStatus(p, token, track).catch(() => {});
				sendMessageStatus(client, token, p.guildId, "trackStart", track).catch(() => {});
				cancelAutoDestroy(token);
				if (p.get("autoplay") && track) fillAutoplay(p, track);
			});

			manager.on("queueEnd", (p) => {
				clearVoteSkip(token, p.guildId);
				const settings = getVoiceStatusSettings(token, p.guildId);
				const isActive = settings.queueEnd.status;
				const template = settings.queueEnd.content;
				const lastTrack = p.queue.previous[p.queue.previous.length - 1];
				if (isActive !== false && template && template.trim() !== "") {
					const content = lastTrack ? applyTemplate(template, lastTrack, clientForPlayer(p)) : template;
					if (p.voiceChannelId) setVoiceStatus(p.voiceChannelId, token, content).catch(() => {});
				} else {
					if (p.voiceChannelId) setVoiceStatus(p.voiceChannelId, token, "").catch(() => {});
				}
				sendMessageStatus(client, token, p.guildId, "queueEnd", lastTrack).catch(() => {});
				if (get247(token, p.guildId)) {
					console.log(`Queue empty for guild ${p.guildId}, 24/7 mode — staying in VC`);
					reconnect247(p.guildId, p.voiceChannelId!, "queueEnd");
					return;
				}
				if (p.connected && p.voiceChannelId) {
					const voiceChannelId = p.voiceChannelId;
					console.log(`Queue empty for guild ${p.guildId}, disconnecting from VC ${voiceChannelId} (24/7 off)`);
					setVoiceStatus(voiceChannelId, token, "").catch(() => {});
					voiceStatusStore.delete(`${token}:${p.guildId}`);
					lastVoiceChannel.delete(`${token}:${p.guildId}`);
					p.destroy().catch((err: any) => {
						console.error(`Failed to destroy Lavalink player after queueEnd for guild ${p.guildId}:`, err);
					});
				}
				console.log(`Queue empty for guild ${p.guildId}, scheduling auto-destroy (token: ...${token.slice(-6)})`);
				scheduleAutoDestroy(token);
			});

			manager.on("playerDestroy", (p) => {
				clearVoteSkip(token, p.guildId);
				// voiceChannelId may already be null by the time this fires, fall back to last known
				const voiceChannelId = p.voiceChannelId ?? lastVoiceChannel.get(`${token}:${p.guildId}`);
				if (get247(token, p.guildId)) {
					// Keep current voice status (trackStart/queueEnd) through reconnection.
					if (voiceChannelId) {
						console.log(`Player destroyed for guild ${p.guildId} in 24/7 mode — reconnecting`);
						reconnect247(p.guildId, voiceChannelId, "playerDestroy");
					} else {
						console.log(`Player destroyed for guild ${p.guildId} in 24/7 mode — no voiceChannelId to reconnect`);
					}
					return;
				}

				// Not 24/7 - Clear status and reset configs
				playerSaves.delete(p.guildId);
				playerSaveAt.delete(p.guildId);
				if (voiceChannelId) setVoiceStatus(voiceChannelId, token, "").catch(() => {});
				voiceStatusStore.delete(`${token}:${p.guildId}`);

				lastVoiceChannel.delete(`${token}:${p.guildId}`);
				radioStreamUrls.delete(p.guildId);
				console.log(`Lavalink player destroyed for guild ${p.guildId}`);
				scheduleAutoDestroy(token);
			});

			// ─ Session Resuming ─────────────────
			// Track the sessionId into node options so reconnects send the Session-Id header
			// (the library's own reconnect passes no sessionId), and enable node-side resuming.
			manager.nodeManager.on("raw", (node: any, payload: any) => {
				if (payload?.op !== "ready" || !payload.sessionId) return;
				// "raw" fires before the library assigns sessionId from the ready op — set both ids first,
				// otherwise updateSession PATCHes /sessions/undefined and resuming never gets enabled.
				try {
					node.sessionId = payload.sessionId;
					node.options.sessionId = payload.sessionId;
				} catch {}
				Promise.resolve(node.updateSession?.(true, 360)).catch((err: any) => {
					warnMusicThrottled(`update-session:${node.id}`, `[Lavalink] Failed to enable session resuming on "${node.id}": ${musicErrorMessage(err)}`);
				});
			});

			const pendingNodeMoves = new Map<string, ReturnType<typeof setTimeout>>();
			manager.nodeManager.on("resumed", async (node: any, _payload: any, fetchedPlayers: any) => {
				if (!Array.isArray(fetchedPlayers) || !fetchedPlayers.length) return;
				for (const data of fetchedPlayers) {
					try {
						const guildId = data?.guildId;
						if (!guildId) continue;
						const pending = pendingNodeMoves.get(guildId);
						if (pending) {
							clearTimeout(pending);
							pendingNodeMoves.delete(guildId);
						}
						const connected = !!data?.state?.connected;
						const existing: any = manager.players.get(guildId);
						if (existing) {
							existing.paused = !!data.paused;
							existing.playing = connected && !data.paused && !!data.track;
							if (typeof data?.state?.position === "number") {
								existing.lastPosition = data.state.position;
								existing.lastPositionChange = Date.now();
							}
							if (data?.state?.ping) {
								try {
									existing.ping.lavalink = data.state.ping;
								} catch {}
							}
							if (data?.filters && typeof data.filters === "object" && Object.keys(data.filters).length) {
								try {
									existing.filterManager.data = data.filters;
								} catch {}
							}
							if (data?.voice) {
								try {
									existing.voice = data.voice;
								} catch {}
							}
							markResumed(manager, guildId);
							console.log(`[Lavalink] Session resumed for guild ${guildId} on node "${node.id}" (existing player synced)`);
							continue;
						}
						const saved: any = playerSaves.get(guildId);
						const voiceChannelId = saved?.voiceChannelId ?? client.guilds.cache.get(guildId)?.voiceStates.cache.get(client.user!.id)?.channelId ?? null;
						if (!voiceChannelId) {
							console.warn(`[Lavalink] Resumed player for guild ${guildId} has no saved voice channel — skipping rebuild`);
							continue;
						}
						if (!connected) {
							playerSaves.delete(guildId);
							continue;
						}
						const player: any = await manager.createPlayer({
							guildId,
							voiceChannelId,
							selfDeaf: saved?.options?.selfDeaf ?? true,
							selfMute: saved?.options?.selfMute ?? false,
							volume: typeof data.volume === "number" ? data.volume : saved?.volume,
							node: node.id,
							applyVolumeAsFilter: saved?.options?.applyVolumeAsFilter,
							instaUpdateFiltersFix: saved?.options?.instaUpdateFiltersFix,
							vcRegion: saved?.options?.vcRegion,
						});
						if (saved?.custom?.autoplay) player.set("autoplay", true);
						if (saved?.custom?.isRadio) player.set("__isRadio", true);
						await player.connect();
						const filters = data?.filters && typeof data.filters === "object" && Object.keys(data.filters).length ? data.filters : saved?.filters;
						if (filters) {
							try {
								player.filterManager.data = filters;
							} catch {}
						}
						await player.queue.utils.sync(true, false).catch(() => {});
						if (data?.track?.encoded) {
							try {
								player.queue.current = manager.utils.buildTrack(data.track, player.queue.current?.requester || client.user);
							} catch {}
						}
						if (typeof data?.state?.position === "number") {
							player.lastPosition = data.state.position;
							player.lastPositionChange = Date.now();
						}
						if (data?.state?.ping) {
							try {
								player.ping.lavalink = data.state.ping;
							} catch {}
						}
						player.paused = !!data.paused;
						player.playing = connected && !data.paused && !!data.track;
						markResumed(manager, guildId);
						console.log(`[Lavalink] Session resumed for guild ${guildId} on node "${node.id}" (player rebuilt)`);
						savePlayerState(player, true);
					} catch (err) {
						console.error(`[Lavalink] Failed to handle resumed player on node "${node?.id}":`, (err as any)?.message || err);
					}
				}
			});

			// Log a node error only after every configured node has failed.
			const failedNodeIds = new Set<string>();

			// Proactive reconnect: idle 24/7 guilds get no new requests to trigger
			// getOrCreatePlayer sanity reconnect, so retry here when all nodes are down.
			let nodeReconnectRunning = false;
			const ensureAnyNodeConnected = () => {
				if (nodeReconnectRunning) return;
				if ([...manager.nodeManager.nodes.values()].some((n) => n.connected)) return;
				nodeReconnectRunning = true;
				void connectLavalinkWithFallback(manager, 8000, undefined, true, true)
					.catch(() => false)
					.finally(() => {
						nodeReconnectRunning = false;
					});
			};

			manager.nodeManager.on("error", (node, err) => {
				const hasConnected = [...manager.nodeManager.nodes.values()].some((n) => n.connected);
				if (hasConnected) return;
				failedNodeIds.add(node.id);
				const total = manager.nodeManager.nodes.size;
				if (failedNodeIds.size >= total) {
					warnMusicThrottled(`node-error-final`, `[Lavalink] All Lavalink nodes failed to connect. Last error on "${node.id}": ${musicErrorMessage(err)}`, 30_000);
					ensureAnyNodeConnected();
				}
			});

			// Track dropped node ids to tell genuine reconnects (resume) from first-time connects.
			const droppedNodeIds = new Set<string>();
			const lastConnectLog = new Map<string, number>();

			manager.nodeManager.on("connect", (node) => {
				if (!players.has(token)) {
					try {
						(node as any).destroy?.("Zombie client destroyed", true);
					} catch {}
					return;
				}

				failedNodeIds.clear();

				const now = Date.now();
				const lastLog = lastConnectLog.get(node.id) ?? 0;
				const isReconnect = droppedNodeIds.has(node.id);
				droppedNodeIds.delete(node.id);

				if (!isReconnect) {
					console.log(`Lavalink node connected: ${node.id}`);
					lastConnectLog.set(node.id, now);
				} else if (now - lastLog > 300_000) {
					console.log(`Lavalink node reconnected: ${node.id}`);
					lastConnectLog.set(node.id, now);
				}

				if (!isReconnect) return; // first-time connect — nothing was playing before, skip auto-resume

				// Auto-resume: Find any players that were on this node and should be playing
				for (const player of manager.players.values()) {
					if (player.node && player.node.id === node.id) {
						autoResumePlayer(player, "node reconnect");
					}
				}
			});

			manager.nodeManager.on("disconnect", (node) => {
				if (!players.has(token)) return;
				droppedNodeIds.add(node.id);

				// Auto-switch: move any players stranded on this disconnected node to another connected node.
				// Grace period first: the node may reconnect + resume its session (retryDelay is 5s).
				const connectedNodes = [...manager.nodeManager.nodes.values()].filter((n) => isNodeReady(n) && n.id !== node.id);
				if (connectedNodes.length > 0) {
					for (const player of manager.players.values()) {
						if (player.node && player.node.id === node.id && !pendingNodeMoves.has(player.guildId)) {
							const moveTimer = setTimeout(() => {
								pendingNodeMoves.delete(player.guildId);
								(async () => {
									try {
										if (isNodeReady(node)) return; // reconnected/resumed on the same node
										if (player.node?.id !== node.id) return;
										const fallbackNode = findPlayerCapableNode(manager, node.id, player.queue.current);
										if (!fallbackNode) return;
										// Skip changeNode for dead contexts/nodes or missing voice data (throws); event can race destroy.
										if (!players.has(token)) return;
										if (manager.players.get(player.guildId) !== player) return;
										if (!isNodeReady(fallbackNode)) return;
										const voice = (player as any).voice;
										if (!voice?.endpoint || !voice?.sessionId || !voice?.token) return;
										warnMusicThrottled(`node-switch:${player.guildId}`, `Switched guild ${player.guildId} from "${node.id}" to "${fallbackNode.id}"`, 10_000);
										await player.changeNode(fallbackNode, false);
										await new Promise((resolve) => setTimeout(resolve, 1000));
										if (!players.has(token)) return;
										if (manager.players.get(player.guildId) !== player) return;
										if (player.queue.current && !player.playing && !player.paused) {
											autoResumePlayer(player, `node switch to ${fallbackNode.id}`);
										}
									} catch (err) {
										console.error(`Failed to change node for guild ${player.guildId}:`, (err as any)?.message || err);
									}
								})();
							}, 8000);
							moveTimer.unref?.();
							pendingNodeMoves.set(player.guildId, moveTimer);
						}
					}
				}

				const hasConnected = [...manager.nodeManager.nodes.values()].some((n) => n.connected);
				if (hasConnected) return;
				failedNodeIds.add(node.id);
				const total = manager.nodeManager.nodes.size;
				if (failedNodeIds.size >= total) {
					warnMusicThrottled(`node-disconnect-final`, `[Lavalink] All Lavalink nodes disconnected (last: "${node.id}")`, 30_000);
					ensureAnyNodeConnected();
				}
			});

			// ─ Discord Events ───────────────────
			client.on("voiceStateUpdate", (oldState: any, newState: any) => {
				if (oldState.member?.id !== client.user?.id) return;
				// Track last known VC whenever bot joins/moves
				if (newState.channelId) {
					lastVoiceChannel.set(`${token}:${newState.guild.id}`, newState.channelId);
				}
				if (oldState.channel && !newState.channel) {
					const is247 = get247(token, oldState.guild.id);

					if (is247) {
						// Keep current voice status (trackStart/queueEnd) through reconnection.
						reconnect247(oldState.guild.id, oldState.channelId!, "voiceStateUpdate");
						return;
					}

					// Not 24/7 - Clear status and reset configs
					setVoiceStatus(oldState.channelId!, token, "").catch(() => {});
					voiceStatusStore.delete(`${token}:${oldState.guild.id}`);

					console.log(`Bot removed from voice channel "${oldState.channel.name}", scheduling auto-destroy (token: ...${token.slice(-6)})`);
					scheduleAutoDestroy(token);
				}
			});

			client.on("shardDisconnect", (_closeEvent: any, id: number) => {
				console.log(`Client shard ${id} disconnected — keeping player alive, waiting for auto-reconnect (token: ...${token.slice(-6)})`);
				cancelAutoDestroy(token);
			});

			client.on("shardResume", (id: number) => {
				console.log(`Client shard ${id} resumed — re-establishing voice connections (token: ...${token.slice(-6)})`);
				reconnectAllVoiceAfterShardResume().catch((err: any) => {
					console.error(`Failed to re-establish voice after shard resume (token: ...${token.slice(-6)}):`, musicErrorMessage(err));
				});
			});

			// ─ Login & Init ───────────────────

			let startupResolve: () => void;
			let startupReject: (err: any) => void;
			const startupPromise = new Promise<void>((res, rej) => {
				startupResolve = res;
				startupReject = rej;
			});

			const managed: ManagedPlayer = {
				client,
				player: manager,
				ready: Promise.resolve(),
				startup: startupPromise,
				destroyTimer: null,
			};
			players.set(token, managed);

			try {
				// Login to Discord
				await client.login(token);

				// Wait for clientReady
				const readyClient: any = await new Promise((resolve, reject) => {
					const timeout = setTimeout(() => reject(new Error("Timed out waiting for Discord ready")), 15_000);
					client.once("clientReady", (rc: any) => {
						clearTimeout(timeout);
						resolve(rc);
					});
					client.once("error", (err: any) => {
						clearTimeout(timeout);
						reject(err);
					});
				});
				console.log(`Music client ready: ${readyClient.user.tag}`);

				// Init Lavalink manager (this starts node connections in the background)
				await manager.init({
					id: readyClient.user.id,
					username: readyClient.user.username,
				});

				// connectNodes=false: manager.init() already connects in background; extra connect() corrupts socket state.
				const nodeConnected = await connectLavalinkWithFallback(manager, config.nodeConnectTimeout ?? 4000, log, preferLocal, false);

				if (!nodeConnected) {
					throw new Error("Timed out waiting for Lavalink node connection");
				}

				// Verify at least one node is actually connected and usable
				const connectedNodes = [...managed.player.nodeManager.nodes.values()].filter((n) => n.connected);
				if (connectedNodes.length === 0) {
					throw new Error("No Lavalink nodes available after connection");
				}

				ensureContextCached(managed);
				startupResolve!();
				initResolve!({ client, player: manager });
			} catch (err) {
				players.delete(token);

				// Remove nodes from map FIRST so close() can't re-trigger reconnect().
				const nodesToKill = [...manager.nodeManager.nodes.values()];
				for (const node of nodesToKill) {
					try {
						(node as any).resetReconnectionAttempts?.();
					} catch {}
					try {
						manager.nodeManager.nodes.delete(node.id);
					} catch {}
					try {
						node.disconnect();
					} catch {}
				}

				try {
					client.destroy();
				} catch {}
				startupReject!(err);
				initReject!(err);
			}
		} catch (outerErr) {
			initReject!(outerErr);
		}
	})();

	try {
		const result = await initPromise;
		pendingPlayers.delete(token);
		return result;
	} catch (e) {
		pendingPlayers.delete(token);
		throw e;
	}
}

export async function destroyPlayer(token: string): Promise<boolean> {
	const managed = players.get(token);
	if (!managed) return false;

	// Remove from map first to prevent 24/7 reconnect from re-creating
	players.delete(token);
	pendingPlayers.delete(token);

	// Clean up last known voice channels and voice status settings for this token
	for (const [key] of lastVoiceChannel) {
		if (key.startsWith(token + ":")) lastVoiceChannel.delete(key);
	}
	for (const [key] of voiceStatusStore) {
		if (key.startsWith(token + ":")) voiceStatusStore.delete(key);
	}
	for (const [key] of messageStatusStore) {
		if (key.startsWith(token + ":")) messageStatusStore.delete(key);
	}
	for (const [key] of voteSkipStore) {
		if (key.startsWith(token + ":")) voteSkipStore.delete(key);
	}

	if (managed.destroyTimer) {
		clearTimeout(managed.destroyTimer);
		managed.destroyTimer = null;
	}

	// Clear voice status for all active players before destroying the client
	try {
		const statusClears: Promise<void>[] = [];
		for (const p of managed.player.players.values()) {
			const voiceChannelId = p.voiceChannelId || lastVoiceChannel.get(`${token}:${p.guildId}`);
			if (voiceChannelId) {
				statusClears.push(setVoiceStatus(voiceChannelId, token, ""));
			}
		}
		if (statusClears.length > 0) {
			await Promise.all(statusClears).catch(() => {});
		}
	} catch (err) {
		console.error("Error clearing voice status during destroy:", err);
	}

	// Destroy all guild players concurrently; allSettled so one failure can't block teardown.
	try {
		const guildPlayers = [...managed.player.players.values()];
		await Promise.allSettled(
			guildPlayers.map((p) =>
				p.destroy().catch(() => {
					/* already destroyed / node gone */
				}),
			),
		);
	} catch {}

	try {
		// Use node.destroy() (not disconnect()): emits "destroy" not "disconnect" so auto-switch never fires during teardown.
		const nodesToKill = [...managed.player.nodeManager.nodes.values()];
		for (const node of nodesToKill) {
			try {
				const socket: any = (node as any).socket;
				if (socket?.readyState === 0) {
					if (socket.on) socket.on("error", () => {});
					try {
						socket.terminate();
					} catch {}
					(node as any).socket = null;
					(node as any).resetReconnectionAttempts?.();
					managed.player.nodeManager.nodes.delete(node.id);
					continue;
				}
				node.destroy("discord client destroyed", true, false);
			} catch {}
		}
		await managed.client.destroy().catch(() => {});
	} catch {}

	pendingPlayers.delete(token);
	return true;
}

export async function destroyAllPlayers(): Promise<void> {
	const tokens = [...players.keys()];
	await Promise.allSettled(tokens.map((t) => destroyPlayer(t)));
}

async function ensureContextCached(managed: ManagedPlayer) {
	if (managed.contextCached) return;
	managed.contextCached = true;

	(async () => {
		try {
			const guilds = await managed.client.guilds.fetch();
			await Promise.allSettled(
				guilds.map(async (g) => {
					try {
						const guild = await g.fetch();
						await guild.channels.fetch();
					} catch {}
				}),
			);
		} catch (err) {
			console.error("Context caching failed:", err);
		}
	})();
}

export function checkVoicePermissions(channel: any, botUser: any) {
	const permissions = channel.permissionsFor(botUser);
	if (!permissions?.has(PermissionsBitField.Flags.Connect)) {
		throw new Error(`I do not have permission to connect to the voice channel: ${channel.name}`);
	}
	if (!permissions?.has(PermissionsBitField.Flags.Speak)) {
		throw new Error(`I do not have permission to speak in the voice channel: ${channel.name}`);
	}
}

export async function resolveVoiceChannel(client: Client, voiceId: string) {
	let channel: any = client.channels.cache.get(voiceId);
	if (!channel) {
		channel = await client.channels.fetch(voiceId, { force: true }).catch(() => null);
	}
	if (!channel || (channel.type !== ChannelType.GuildVoice && channel.type !== ChannelType.GuildStageVoice)) {
		throw new Error("Invalid voice channel ID or not a voice channel");
	}

	checkVoicePermissions(channel, client.user!);

	return channel;
}

export function getQueue(manager: LavalinkManager, guildId: string): LavalinkPlayer | null {
	return manager.players.get(guildId) ?? null;
}

export function formatDuration(ms: number): string {
	if (!ms || ms <= 0) return "0:00";
	const s = Math.floor(ms / 1000);
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = s % 60;
	if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
	return `${m}:${String(sec).padStart(2, "0")}`;
}

export function formatTrack(track: Track | any, client?: any, guildPlayer?: any, activeFilters?: string[], is247?: boolean, onQueue?: boolean) {
	const totalPlaylistTrack = (track as any)?.playlist?.tracks?.reduce((acc: number, track: any) => acc + (track?.duration ?? 0), 0);
	const requester = track.requester || null;
	const requestedId = requester ? String((requester as any).id ?? requester) : null;
	const cachedRequester = requestedId ? client?.users?.cache?.get(requestedId) : null;
	const requesterData: any = typeof requester === "object" ? { ...requester } : { id: requestedId };
	if (cachedRequester) {
		requesterData.id = cachedRequester.id;
		requesterData.username = cachedRequester.username;
		requesterData.globalName = cachedRequester.globalName;
		requesterData.tag = cachedRequester.tag;
		requesterData.avatar = cachedRequester.displayAvatarURL({ size: 4096 });
		requesterData.bot = cachedRequester.bot;
	} else if (requestedId && requesterData.avatar && typeof requesterData.avatar === "string" && !requesterData.avatar.startsWith("http")) {
		const hash = requesterData.avatar;
		const ext = hash.startsWith("a_") ? "gif" : "png";
		requesterData.avatar = `https://cdn.discordapp.com/avatars/${requestedId}/${hash}.${ext}?size=4096`;
	} else if (requestedId && requesterData.username == null) {
		requesterData.username = "Discord User";
	}
	delete requesterData.guildId;
	delete requesterData.voiceChannelId;

	let voiceInfo: { isInVC: boolean; _warning?: string } | null = null;
	if (requestedId && !isNaN(Number(requestedId))) {
		const guild = client?.guilds?.cache?.get(guildPlayer?.guildId);
		const voiceState = guild?.voiceStates?.cache?.get(requestedId);
		const channel = client?.channels?.cache?.get(guildPlayer?.voiceChannelId) as VoiceChannel | null;

		if (voiceState) {
			voiceInfo = {
				isInVC: voiceState.channelId === guildPlayer?.voiceChannelId,
			};
		} else if (channel?.members?.has(requestedId)) {
			const isInVC = channel.members.has(requestedId);
			voiceInfo = { isInVC };
		} else {
			voiceInfo = {
				isInVC: false,
			};
		}
	}

	const filters = activeFilters ?? [];
	const totalQueueDuration = guildPlayer?.queue?.tracks?.reduce((acc: number, t: any) => acc + (t?.info?.duration ?? 0), 0) ?? 0;

	const clientUser = (client as any)?.user;
	const clientData = clientUser
		? {
				id: clientUser.id,
				username: clientUser.username,
				globalName: clientUser.globalName,
				tag: clientUser.tag,
				displayName: clientUser.displayName,
				avatar: clientUser.displayAvatarURL?.({ size: 4096 }) ?? null,
				discriminator: clientUser.discriminator,
				banner: clientUser.bannerURL?.({ size: 4096 }) ?? null,
				accentColor: clientUser.accentColor ?? null,
				avatarDecoration: clientUser.avatarDecorationURL?.({ size: 4096 }) ?? null,
				node: guildPlayer?.node?.id ?? null,
			}
		: null;

	const result: { data: any } = {
		data: {
			client: clientData ?? (guildPlayer?.options ? guildPlayer.options : null),
			id: track.info.identifier,
			title: track.info.title,
			author: track.info.author,
			url: track.info.uri,
			source: (track.info as any).sourceName || "",
			actualSource: (track.info as any).actualSourceName || (track.info as any).sourceName || "",
			thumbnail: track.info.artworkUrl ?? "",
			duration: formatDuration(track.info.duration),
			durationMS: String(track.info.duration),
			isSeekable: track.info.isSeekable,
			isStream: track.info.isStream,
			requestedBy: requestedId,
			requester: requester ? { ...requesterData, ...(voiceInfo ?? {}) } : null,
			playlist: (track as any).playlist
				? {
						name: (track as any).playlist.name,
						size: (track as any).playlist.tracks?.length,
						elapsedTime: {
							label: formatDuration(totalPlaylistTrack),
							value: String(totalPlaylistTrack),
						},
					}
				: null,
			is247: is247 ?? false,
			playing: guildPlayer?.playing ?? false,
			paused: guildPlayer?.paused ?? false,
			volume: guildPlayer?.volume ?? 100,
			loop: guildPlayer?.get?.("autoplay") ? "autoplay" : (guildPlayer?.repeatMode ?? "off"),
			filters: {
				array: filters,
				string: filters.length > 0 ? filters.join(", ") : "",
			},
			queueSize: guildPlayer?.queue?.tracks?.length ?? 0,
			queueElapsedTime: {
				label: formatDuration(totalQueueDuration),
				value: String(totalQueueDuration),
			},
			progress: {
				current: {
					label: formatDuration(guildPlayer?.position ?? 0),
					value: String(guildPlayer?.position ?? 0),
				},
				total: {
					label: formatDuration(track.info.duration),
					value: String(track.info.duration),
				},
			},
		},
	};

	if (onQueue) {
		const { is247: _a, playing: _b, paused: _c, volume: _d, loop: _e, filters: _f, queueSize: _g, queueElapsedTime: _h, progress: _i, ...rest } = result.data;
		result.data = rest;
	}

	return result;
}

export function applyTemplate(template: string, track: any, client?: any): string {
	const data = formatTrack(track, client).data;
	return template.replace(/{([\w.]+)}/g, (_match, path) => {
		if (path === "currentTimestamp") return new Date().toISOString();
		const parts = path.split(".");
		const value = parts.reduce((obj: any, key: string) => obj?.[key], data);
		if (value === undefined || value === null) return "";
		if (typeof value === "boolean") return value ? "✅" : "❌";
		if (Array.isArray(value)) return value.join(", ");
		if (typeof value === "object") {
			if (typeof value.string === "string") return value.string;
			if (typeof value.tag === "string") return value.tag;
			if (typeof value.label === "string") return value.label;
			return JSON.stringify(value);
		}
		return String(value);
	});
}

/** Maps platform names → Lavalink search prefixes. */
export const PLATFORM_SEARCH: Record<string, string> = {
	soundcloud: "scsearch",
	spotify: "spsearch",
	applemusic: "amsearch",
	youtube: "ytsearch",
	youtubemusic: "ytmsearch",
	deezer: "dzsearch",
	tidal: "tdsearch",
};

export async function autoInit(): Promise<void> {
	const raw = process.env.DISCORD_TOKENS || "";
	const tokens = raw
		.split(",")
		.map((t) => t.trim())
		.filter(Boolean);

	if (tokens.length === 0) {
		console.log("autoInit: No DISCORD_TOKENS set, skipping pre-warm");
		return;
	}

	console.log(`autoInit: Pre-warming ${tokens.length} Discord client(s)...`);

	await Promise.allSettled(
		tokens.map(async (token) => {
			try {
				await getOrCreatePlayer(token);
			} catch (err: any) {
				console.error(`❌ autoInit: Failed for token ...${token.slice(-6)}: ${err.message}`);
			}
		}),
	);
}

function requesterFromUser(user: any) {
	if (!user?.id) return null;
	return {
		id: user.id,
		username: user.username,
		globalName: user.globalName,
		tag: user.tag,
		avatar: user.avatar,
		bot: user.bot,
	};
}

function clientForPlayer(player: LavalinkPlayer) {
	const manager = (player as any)?.LavalinkManager;
	if (!manager) return null;
	return [...players.values()].find((entry) => entry.player === manager)?.client ?? null;
}

function clientRequesterForPlayer(player: LavalinkPlayer) {
	const client = clientForPlayer(player);
	const requester = requesterFromUser(client?.user);
	if (requester) return requester;

	const clientInfo = (player as any)?.LavalinkManager?.options?.client;
	if (!clientInfo?.id) return null;
	return {
		id: clientInfo.id,
		username: clientInfo.username,
		bot: true,
	};
}

export /** Build recommendation search queries for a seed track, best source first with ytmsearch fallback last. */
function recommendationQueries(seed: any): string[] {
	const info = seed?.info || {};
	const source = info.sourceName;
	const id = String(info.identifier || "").trim() || null;
	const meta = ((info.author || "") + " " + (info.title || "")).trim();
	const queries: string[] = [];
	if (source === "spotify" && id) queries.push("sprec:" + id);
	else if (source === "applemusic" && id) queries.push("amrec:" + id);
	else if (source === "deezer" && id) queries.push("dzrec:" + id);
	else if ((source === "youtube" || source === "youtubemusic") && id) queries.push("ytrec:" + id);
	if (meta) queries.push("ytmsearch:" + meta);
	return queries;
}

/** Fetch recommendation tracks for a seed track. Tries true rec sources first (sprec/amrec/dzrec/ytrec), falls back to ytmsearch similarity. Tracks come back untagged - the caller sets requester flags. */
/** Strip lone surrogates (JSON.stringify emits them raw, breaking strict parsers). Paired emoji survive. */
function cleanRecText(s: any): string {
	return String(s ?? "").replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "");
}

/** Score a candidate against the anchor track: same artist/label, shared title words, similar length, same source. Higher = closer atmosphere. Automix order breaks ties (sort is stable). */
function scoreRecCandidate(anchor: any, t: any): number {
	let s = 0;
	const anchorAuthor = String(anchor?.info?.author || "")
		.toLowerCase()
		.trim();
	const candAuthor = String(t?.info?.author || "")
		.toLowerCase()
		.trim();
	if (anchorAuthor && candAuthor && (anchorAuthor === candAuthor || anchorAuthor.indexOf(candAuthor) >= 0 || candAuthor.indexOf(anchorAuthor) >= 0)) s += 4;
	const words = (x: any) =>
		String(x || "")
			.toLowerCase()
			.split(/[^a-z0-9]+/)
			.filter((w: string) => w.length > 2);
	const anchorWords: Record<string, boolean> = {};
	for (const w of words(anchor?.info?.title)) anchorWords[w] = true;
	let overlap = 0;
	for (const w of words(t?.info?.title)) if (anchorWords[w]) overlap++;
	s += Math.min(overlap, 4);
	const anchorDur = Number(anchor?.info?.duration) || 0;
	const candDur = Number(t?.info?.duration) || 0;
	if (anchorDur > 0 && candDur > 0) {
		const ratio = candDur / anchorDur;
		if (ratio >= 0.6 && ratio <= 1.67) s += 2;
	}
	if (anchor?.info?.sourceName && anchor.info.sourceName === t?.info?.sourceName) s += 1;
	return s;
}

/** True when a result is junk metadata (video-ID title, missing author, live stream). */
function isJunkRec(t: any): boolean {
	const author = String(t?.info?.author || "").trim();
	if (!author) return true;
	if (/^[A-Za-z0-9_-]{11}$/.test(String(t?.info?.title || "").trim())) return true;
	if (t?.info?.isStream) return true;
	return false;
}

/** Fetch recommendation tracks for a seed track, ranked by atmosphere. Pulls a pool from true rec sources first (sprec/amrec/dzrec/ytrec), falls back to ytmsearch similarity, then keeps the closest matches. Also seeds from the next queued track so results follow the queue vibe, not just one song. Tracks come back untagged - the caller sets requester flags. */
export async function fetchRecommendedTracks(player: any, seedTrack: any, count: number, log?: (msg: string) => Promise<void>): Promise<any[]> {
	const out: any[] = [];
	if (!seedTrack || !(count > 0)) return out;
	const anchor = seedTrack;
	const seeds: any[] = [seedTrack];
	const nextUp = player?.queue?.tracks?.[0];
	if (nextUp && nextUp?.info?.identifier && nextUp.info.identifier !== seedTrack?.info?.identifier) seeds.push(nextUp);
	const previousIds = new Set((player?.queue?.previous || []).map((t: any) => t?.info?.identifier).filter(Boolean));
	const queuedIds = new Set((player?.queue?.tracks || []).map((t: any) => t?.info?.identifier).filter(Boolean));
	const anchorTitle = String(anchor?.info?.title || "").toLowerCase();
	const seen = new Set<string>();
	const pool: { t: any; s: number }[] = [];
	const poolCap = Math.min(Math.max(count * 4, 10), 25);
	const seedRequester = (seedTrack.requester as any)?.isAutoplay ? undefined : seedTrack.requester;
	for (const sd of seeds) {
		for (const q of recommendationQueries(sd)) {
			if (pool.length >= poolCap) break;
			if (!player?.node?.connected) {
				try {
					await player.moveNode();
				} catch {
					break;
				}
			}
			let res: any = null;
			try {
				if (log) await log("Recommendations: trying " + q + " ...");
				res = await player.search({ query: q }, seedRequester);
			} catch (err: any) {
				if (log) await log("Recommendation source failed (" + musicErrorMessage(err) + ") - trying next...");
				continue;
			}
			for (const t of res?.tracks || []) {
				if (pool.length >= poolCap) break;
				const tid = t?.info?.identifier;
				if (!tid || seen.has(tid)) continue;
				if (previousIds.has(tid) || queuedIds.has(tid)) continue;
				if (isJunkRec(t)) continue;
				const tTitle = String(t?.info?.title || "").toLowerCase();
				if (anchorTitle && (tTitle.indexOf(anchorTitle) >= 0 || anchorTitle.indexOf(tTitle) >= 0)) continue;
				seen.add(tid);
				pool.push({ t: t, s: scoreRecCandidate(anchor, t) });
			}
		}
	}
	pool.sort((a, b) => b.s - a.s);
	for (let k = 0; k < count && k < pool.length; k++) out.push(pool[k].t);
	if (log) await log("Recommendations: picked " + out.length + " from " + pool.length + " candidates");
	return out;
}
export async function fillAutoplay(player: LavalinkPlayer, baseTrack?: Track) {
	if (!player.get("autoplay")) return;

	if (player.get("isFillingAutoplay")) return;
	player.set("isFillingAutoplay", true);

	try {
		let currentAutoplayCount = player.queue.tracks.filter((t) => (t.requester as any)?.isAutoplay).length;
		const TARGET = 20;
		const REFETCH_THRESHOLD = 10;

		if (currentAutoplayCount < REFETCH_THRESHOLD) {
			let attempts = 0;

			while (currentAutoplayCount < TARGET && attempts < 3) {
				attempts++;

				const track = player.queue.tracks[player.queue.tracks.length - 1] || player.queue.current || baseTrack;
				if (!track) break;

				const needed = TARGET - currentAutoplayCount;
				const toAdd = await fetchRecommendedTracks(player, track, needed);
				if (toAdd.length === 0) break;

				for (const t of toAdd) {
					t.requester = {
						...((track.requester as any) || clientRequesterForPlayer(player) || {}),
						isAutoplay: true,
					};
					await player.queue.add(t);
				}

				currentAutoplayCount = player.queue.tracks.filter((t) => (t.requester as any)?.isAutoplay).length;
				if (!player.playing && !player.paused) {
					if (!(await waitForNodeSession(player.node, 5_000))) break;
					await player.play();
				}
			}
		}
	} catch (err) {
		const msg = musicErrorMessage(err);
		if (isKnownTransientMusicError(err)) {
			warnMusicThrottled(`autoplay:${player.guildId}`, `Autoplay skipped for guild ${player.guildId}: ${msg}`, 60_000);
		} else {
			console.error(`Autoplay failed for guild ${player.guildId}:`, msg);
		}
	} finally {
		player.set("isFillingAutoplay", false);
	}
}
