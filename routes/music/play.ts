import { Hono } from "hono";
const app = new Hono();

import { getOrCreatePlayer, resolveVoiceChannel, formatTrack, hasActivePlayer, set247, get247, clear247, createMusicStream, checkVoicePermissions, formatDuration, setVoiceStatus, voiceStatusStore, PLATFORM_SEARCH, localNode, getLavalinkNodeIds, ensureNodeConnected, waitForNodeSession, findReadyNodeId, isNodeReady, chooseReadyNodeId } from "../../functions/musicPlayer.js";
import { SCMusic, SPMusic, YTMusic, YTVideo, Deezer, Tidal, infoYoutube, infoSpotify, infoITunes, infoSoundcloud, infoSoundcloudStreams, commonHeaders } from "../../functions/request.js";
import { getActiveFilters } from "./filters.js";
import { parseYtInitial } from "../../functions/request.ts";

export interface CustomSearchResult {
	id?: string;
	url: string;

	title?: string;
	author?: string;
	thumbnail?: string;
	sourceName?: string;
	duration?: number;
}

export const CUSTOM_SEARCH_TIMEOUT_MS = 5_000;
const CUSTOM_SEARCH_DECISION_MS = 1_200;
const CUSTOM_SEARCH_LATE_MS = 150;
const NODE_PROBE_TIMEOUT_MS = 3_000;
const NODE_CACHE_TTL_MS = 15_000;
const NODE_CACHE_MAX = 1_000;
const NODE_COOLDOWN_MS = 30_000;
const METADATA_CACHE_MAX = 500;
const METADATA_TTL_MS = 5 * 60 * 1000;
const METADATA_FAILURE_TTL_MS = 30 * 1000;

const connectedNodeCache = new Map<string, { id: string; exp: number }>();
const nodeCooldowns = new Map<string, number>();
const metadataCache = new Map<string, { value: CustomSearchResult | null; exp: number }>();

const setConnectedNode = (token: string, id: string): void => {
	const now = Date.now();
	for (const [key, entry] of connectedNodeCache) {
		if (entry.exp <= now) connectedNodeCache.delete(key);
	}
	connectedNodeCache.delete(token);
	connectedNodeCache.set(token, { id, exp: now + NODE_CACHE_TTL_MS });
	while (connectedNodeCache.size > NODE_CACHE_MAX) {
		const oldest = connectedNodeCache.keys().next().value;
		if (oldest === undefined) break;
		connectedNodeCache.delete(oldest);
	}
};

const raceWithTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T | null> => {
	let timeoutId: ReturnType<typeof setTimeout> | undefined;
	return Promise.race([
		promise,
		new Promise<null>((resolve) => {
			timeoutId = setTimeout(() => resolve(null), timeoutMs);
		}),
	]).finally(() => {
		if (timeoutId) clearTimeout(timeoutId);
	});
};

const getCachedMetadata = (key: string): CustomSearchResult | null | undefined => {
	const entry = metadataCache.get(key);
	if (!entry) return undefined;
	if (entry.exp <= Date.now()) {
		metadataCache.delete(key);
		return undefined;
	}
	metadataCache.delete(key);
	metadataCache.set(key, entry);
	return entry.value;
};

const setCachedMetadata = (key: string, value: CustomSearchResult | null): void => {
	metadataCache.delete(key);
	metadataCache.set(key, {
		value,
		exp: Date.now() + (value ? METADATA_TTL_MS : METADATA_FAILURE_TTL_MS),
	});
	while (metadataCache.size > METADATA_CACHE_MAX) {
		const oldest = metadataCache.keys().next().value;
		if (oldest === undefined) break;
		metadataCache.delete(oldest);
	}
};

export function normalizeUrl(url: string): string {
	if (!url) return url;
	if (url.startsWith("http://www.tidal.com")) {
		return url.replace("http://", "https://");
	}
	return url;
}

/** Extract the playlist-only URL from a YouTube URL with list=... (null if none). */
function extractYouTubePlaylistUrl(url: string): string | null {
	if (!url.includes("youtube.com") && !url.includes("youtu.be")) return null;
	try {
		const urlObj = new URL(url);
		const listParam = urlObj.searchParams.get("list");
		if (listParam) {
			// RD* lists are YouTube Mixes, not loadable /playlist URLs: handled via fetchYouTubeMixTracks.
			if (listParam.startsWith("RD")) return null;
			urlObj.pathname = "/playlist";
			for (const key of [...urlObj.searchParams.keys()]) {
				if (key !== "list") {
					urlObj.searchParams.delete(key);
				}
			}
			return urlObj.toString();
		}
	} catch {}
	return null;
}

/** Extract the video-only URL from a YouTube URL carrying both v and list params. */
function extractYouTubeVideoUrl(url: string): string | null {
	if (!url.includes("youtube.com") && !url.includes("youtu.be")) return null;
	try {
		const urlObj = new URL(url);
		const listParam = urlObj.searchParams.get("list");
		if (listParam && urlObj.searchParams.has("v")) {
			urlObj.searchParams.delete("list");
			urlObj.searchParams.delete("index");
			urlObj.searchParams.delete("start_radio");
			return urlObj.toString();
		}
	} catch {}
	return null;
}

/** Fetch a YouTube mix page and return its video URLs from the ytInitialData playlist panel. */
interface YtMixResult {
	title: string;
	list: string[];
}

async function fetchYouTubeMixTracks(url: string): Promise<YtMixResult | null> {
	try {
		const res = await fetch(url, {
			headers: { ...commonHeaders },
		});
		const html = await res.text();
		const ytInitialData = parseYtInitial(html);
		if (!ytInitialData) return null;
		const contents: any[] = ytInitialData?.contents?.twoColumnWatchNextResults?.playlist?.playlist?.contents;
		if (!Array.isArray(contents) || contents.length === 0) return null;
		return {
			title: ytInitialData?.contents?.twoColumnWatchNextResults?.playlist?.playlist?.title ?? "YouTube Mix",
			list: contents
				.map((item: any) => item?.playlistPanelVideoRenderer?.videoId)
				.filter(Boolean)
				.map((id: string) => `https://www.youtube.com/watch?v=${id}`),
		};
	} catch {
		return null;
	}
}

export function getPlatformFromUrl(url: string): string | null {
	if (url.includes("spotify.com")) return "spotify";
	if (url.includes("soundcloud.com")) return "soundcloud";
	if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtubemusic";
	if (url.includes("apple.com")) return "applemusic";
	if (url.includes("deezer.com")) return "deezer";
	if (url.includes("tidal.com")) return "tidal";
	return null;
}

function isSoundCloudTrack(track: any): boolean {
	const info = track?.info || {};
	const sourceName = String(info.sourceName || "").toLowerCase();
	const actualSourceName = String(info.actualSourceName || "").toLowerCase();
	const uri = String(info.uri || "").toLowerCase();
	return sourceName === "soundcloud" || actualSourceName === "soundcloud" || uri.includes("soundcloud.com");
}

async function getUrlMetadata(url: string): Promise<CustomSearchResult | null> {
	try {
		if (url.includes("youtube.com") || url.includes("youtu.be")) {
			const info: any = await infoYoutube(url, { allowPartial: true });
			if (info?.data?.title) {
				return {
					url,
					title: info.data.title,
					author: info.data.owners?.name,
					thumbnail: info.data.thumbnail,
					sourceName: "youtube",
				};
			}
		}

		if (url.includes("spotify.com")) {
			const info: any = await infoSpotify(url);
			if (info?.data?.name) {
				return {
					url,
					title: info.data.name,
					author: info.data.artists?.[0]?.name,
					thumbnail: info.data.album?.images?.[0]?.url,
					sourceName: "spotify",
				};
			}
		}

		if (url.includes("music.apple.com")) {
			const info: any = await infoITunes(url);
			if (info?.data?.target?.attributes) {
				return {
					url,
					title: info.data.target.attributes.name,
					author: info.data.target.attributes.artistName,
					sourceName: "applemusic",
				};
			}
		}

		if (url.includes("soundcloud.com")) {
			const info: any = await infoSoundcloud(url);
			const track = info?.data?.[0];
			if (track?.title) {
				return {
					url,
					title: track.title,
					author: track.user?.username,
					thumbnail: track.artwork_url,
					sourceName: "soundcloud",
				};
			}
		}

		let endpoint = "";
		if (url.includes("soundcloud.com")) {
			endpoint = `https://soundcloud.com/oembed?url=${encodeURIComponent(url)}&format=json`;
		} else if (url.includes("youtube.com") || url.includes("youtu.be")) {
			endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
		} else if (url.includes("spotify.com")) {
			endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`;
		}

		if (endpoint) {
			const res = await fetch(endpoint, { headers: commonHeaders });
			const data: any = await res.json().catch(() => null);
			if (data && data.title) {
				return {
					url,
					title: data.title,
					author: data.author_name,
					thumbnail: data.thumbnail_url,
					sourceName: getPlatformFromUrl(url) || undefined,
				};
			}
		}

		return null;
	} catch {
		return null;
	}
}

async function customSearchUncached(platform: string, query: string): Promise<CustomSearchResult | null> {
	try {
		const isUrl = query.startsWith("http://") || query.startsWith("https://");

		if (isUrl) {
			const metadata = await getUrlMetadata(query);
			if (metadata) return metadata;
		}
		switch (platform) {
			case "soundcloud": {
				const res = await SCMusic(query, undefined, 1);
				const track = res?.data?.[0]?.[0];
				if (!track?.permalink_url) return null;
				return {
					id: String(track.id),
					url: track.permalink_url,
					title: track.title,
					author: track.user?.username || track.publisher_metadata?.artist,
					thumbnail: track.artwork_url?.replace("-large", "-t500x500") || track.user?.avatar_url,
					sourceName: "soundcloud",
					duration: track.duration,
				};
			}
			case "spotify": {
				const res = await SPMusic(query, undefined, 1);
				const track = res?.data?.tracks?.[0];
				if (!track?.id) return null;
				return {
					id: track.id,
					url: `https://open.spotify.com/track/${track.id}`,
					title: track.name,
					author: track.artists?.items?.map((a: any) => a.profile?.name).join(", "),
					thumbnail: track.albumOfTrack?.coverArt?.sources?.sort((a: any, b: any) => (b.width || 0) - (a.width || 0))?.[0]?.url,
					sourceName: "spotify",
					duration: track.duration?.totalMilliseconds,
				};
			}
			case "youtube": {
				const res = await YTVideo(query, false);
				const track = res?.data?.[0];
				if (!track?.url) return null;
				return {
					id: track.videoId,
					url: track.url,
					title: track.title,
					author: track.author,
					thumbnail: track.thumbnail,
					sourceName: "youtube",
				};
			}
			case "youtubemusic": {
				const res = await YTMusic(query, false);
				const track = res?.data?.[0];
				if (!track?.url) return null;
				return {
					id: track.videoId,
					url: track.url,
					title: track.title,
					author:
						track.author ||
						track.artists
							?.map((a: any) => a.name)
							.filter(Boolean)
							.join(", "),
					thumbnail: track.thumbnail,
					sourceName: "youtube",
				};
			}
			case "applemusic": {
				const amRes = await fetch(`https://itunes.apple.com/search?media=music&limit=1&country=US&term=${encodeURIComponent(query)}`, { method: "GET", headers: commonHeaders });
				const parsed: any = await amRes.json();
				const track = parsed?.results?.[0];
				if (!track) return null;
				return {
					id: String(track.trackId),
					url: track.trackViewUrl,
					title: track.trackName,
					author: track.artistName,
					thumbnail: track.artworkUrl100?.replace("100x100", "600x600"),
					sourceName: "applemusic",
					duration: track.trackTimeMillis,
				};
			}
			case "deezer": {
				const res = await Deezer(query);
				const track = res?.data?.[0];
				if (!track?.link) return null;
				return {
					id: String(track.id),
					url: track.link,
					title: track.title,
					author: track.artist?.name,
					thumbnail: track.album?.cover_big || track.album?.cover_medium,
					sourceName: "deezer",
					duration: track.duration ? track.duration * 1000 : undefined,
				};
			}
			case "tidal": {
				const res = await Tidal(query);
				const track = res?.data?.[0];
				if (!track?.url) return null;
				return {
					id: String(track.id),
					url: track.url.startsWith("http://") ? track.url.replace("http://", "https://") : track.url,
					title: track.title,
					author: track.artist?.name || track.artists?.[0]?.name,
					thumbnail: track.album?.cover ? `https://resources.tidal.com/images/${track.album.cover.replace(/-/g, "/")}/640x640.jpg` : undefined,
					sourceName: "tidal",
					duration: track.duration ? track.duration * 1000 : undefined,
				};
			}
			default:
				return null;
		}
	} catch {
		return null;
	}
}

async function customSearch(platform: string, query: string): Promise<CustomSearchResult | null> {
	const key = `${platform}:${query}`;
	const cached = getCachedMetadata(key);
	if (cached !== undefined) return cached;
	const result = await customSearchUncached(platform, query);
	setCachedMetadata(key, result);
	return result;
}

export async function customSearchWithTimeout(platform: string, query: string, timeoutMs: number, log?: (msg: string) => Promise<void>, label = `Custom ${platform} search`): Promise<CustomSearchResult | null> {
	let timeoutId: ReturnType<typeof setTimeout> | undefined;
	let timedOut = false;
	const timeout = new Promise<null>((resolve) => {
		timeoutId = setTimeout(() => {
			timedOut = true;
			resolve(null);
		}, timeoutMs);
	});

	const result = await Promise.race([customSearch(platform, query).catch(() => null), timeout]);

	if (timeoutId) clearTimeout(timeoutId);
	if (timedOut && log) await log(`${label} timed out after ${timeoutMs}ms`);
	return result;
}

app.get("/play", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const query = c.req.query("q");
		const platform = (c.req.query("platform") || "youtubemusic").toLowerCase().replace(/\s+/g, "");
		const voiceId = c.req.query("voiceId");
		const reqGuildId = c.req.query("guildId");
		const authorId = c.req.query("authorId");
		const isDeaf = c.req.query("isDeaf") !== "false";
		const req247 = c.req.query("247");
		const allowFallback = c.req.query("fallback") !== "false";

		if (!token || !query || (!voiceId && (!reqGuildId || !authorId))) {
			await s.write(`],"data":${JSON.stringify({ status: false, message: "Missing required params: token, q, and either voiceId OR (guildId and authorId)", type: { primary: "error", alt: "invalid_query" } })}}`);
			return;
		}

		let queryStr = query as string;
		if (queryStr.startsWith("http://") || queryStr.startsWith("https://")) {
			if (queryStr.includes("youtube.com") || queryStr.includes("youtu.be")) {
				try {
					const urlObj = new URL(queryStr);
					const topLevelList = c.req.query("list");
					if (topLevelList && !urlObj.searchParams.has("list")) {
						urlObj.searchParams.set("list", topLevelList);
						const topLevelIndex = c.req.query("index");
						if (topLevelIndex) {
							urlObj.searchParams.set("index", topLevelIndex);
						}
						queryStr = urlObj.toString();
					}
				} catch {}
			}
		}
		const isUrl = queryStr.startsWith("http://") || queryStr.startsWith("https://");

		const supportedPlatforms = ["youtube", "youtubemusic", "soundcloud", "spotify", "applemusic", "deezer", "tidal"];
		if (!isUrl && !supportedPlatforms.includes(platform)) {
			await log(`Unsupported search platform: "${platform}"`);
			await s.write(`],"data":${JSON.stringify({ status: false, message: `Search engine "${platform}" is not supported.`, list: supportedPlatforms.join(", "), type: { primary: "error", alt: "invalid_query" } })}}`);
			return;
		}

		const isNew = !hasActivePlayer(token);
		await log(isNew ? "Creating new discord.js client..." : "Reusing existing discord.js client");

		const effectivePlatform = isUrl ? getPlatformFromUrl(queryStr) || platform : platform;

		if (!isUrl) await log(`Custom ${platform} search: "${queryStr}"`);
		const pCustom = customSearchWithTimeout(effectivePlatform, queryStr, CUSTOM_SEARCH_TIMEOUT_MS, log, isUrl ? "URL metadata lookup" : `Custom ${platform} search`);
		const { client, player: manager } = await getOrCreatePlayer(token, log, false);

		await log(isNew ? "Discord.js client ready" : "Client retrieved");
		await log("Lavalink manager active");

		const applyOverlay = (result: any, customResult: CustomSearchResult | null) => {
			if (result?.tracks?.[0] && customResult) {
				const t = result.tracks[0];
				t.info = {
					...t.info,
					...(customResult.id ? { identifier: customResult.id } : {}),
					...(customResult.title ? { title: customResult.title } : {}),
					...(customResult.author ? { author: customResult.author } : {}),
					...(customResult.url ? { uri: customResult.url } : {}),
					...(customResult.thumbnail ? { artworkUrl: customResult.thumbnail } : {}),
					actualSourceName: t.info.sourceName,
					...(customResult.sourceName ? { sourceName: customResult.sourceName } : {}),
					...(customResult.duration ? { duration: customResult.duration } : {}),
				};
			}
		};

		const pRequester: Promise<any> = authorId
			? client.users
					.fetch(authorId as string)
					.then((user) => user)
					.catch(() => ({ id: authorId, username: "Discord User" }))
			: Promise.resolve(client.user);
		const requesterVoiceContext: { guildId?: string; voiceChannelId?: string } = {};

		const pVoice = (async () => {
			let channel: any = null;
			if (voiceId) {
				await log(`Resolving voice channel: ${voiceId}`);
				channel = await resolveVoiceChannel(client, voiceId);
				if (authorId && channel) {
					requesterVoiceContext.guildId = channel.guild.id;
					requesterVoiceContext.voiceChannelId = channel.id;
				}
				await log("Voice channel resolved");
			} else if (authorId && reqGuildId) {
				await log(`Looking for author's voice connection (${authorId}) in guild ${reqGuildId}...`);
				let guild = client.guilds.cache.get(reqGuildId as string);
				if (!guild) {
					guild = await client.guilds.fetch(reqGuildId as string).catch(() => undefined);
				}
				if (guild) {
					const voiceState = guild.voiceStates.cache.get(authorId as string);
					if (voiceState?.channel) channel = voiceState.channel;
				}
				if (channel) {
					requesterVoiceContext.guildId = channel.guild.id;
					requesterVoiceContext.voiceChannelId = channel.id;
					await log(`Found target in voice channel: ${channel.name}`);
					checkVoicePermissions(channel, client.user!);
				}
			}
			return channel;
		})();

		const pGP = (async () => {
			const channel = await pVoice;
			if (!channel) return null;

			const guildId = channel.guild.id;
			let gp = manager.players.get(guildId);

			// Force disconnect existing player if it's playing radio
			if (gp && gp.get("__isRadio")) {
				await log("Active radio player found, performing force disconnect...");
				if (gp.queue.previous.length > 0) {
					gp.queue.previous.splice(0, gp.queue.previous.length);
				}
				if (gp.queue.tracks.length > 0) {
					gp.queue.tracks.splice(0, gp.queue.tracks.length);
				}
				clear247(token, guildId);
				const radioVcId = gp.voiceChannelId;
				if (radioVcId) {
					await setVoiceStatus(radioVcId, token, "").catch(() => {});
				}
				voiceStatusStore.delete(`${token}:${guildId}`);
				await gp.destroy();
				await log("Radio player disconnected");

				try {
					if (localNode.id) manager.nodeManager.nodes.delete(localNode.id);
				} catch {}
				gp = undefined;
			}

			const isNewGP = !gp || (!gp.playing && !gp.paused && gp.queue.tracks.length === 0 && !gp.queue.current);

			if (!gp) {
				await log("Creating Lavalink player...");
				// Prefer a remote node over local (vgjr); pick a fully ready node (WS session) so the player doesn't land on a wedged node.
				const preferredNodeIds = getLavalinkNodeIds(false);
				const chosenNodeId = await chooseReadyNodeId(manager, preferredNodeIds, log);
				if (!chosenNodeId) throw new Error("No Lavalink node is currently reachable");
				await log(`Using Lavalink node "${chosenNodeId}"`);
				gp = await manager.createPlayer({
					guildId,
					voiceChannelId: channel.id,
					selfDeaf: isDeaf,
					selfMute: false,
					node: chosenNodeId as any,
				});
			} else {
				gp.options.selfDeaf = isDeaf;
			}

			return { gp, isNewGP };
		})();

		const pConnect = (async () => {
			const setup = await pGP;
			if (!setup) return;
			const { gp } = setup;
			if (!gp.connected) {
				await Promise.all([gp.connect(), log("Connecting to voice channel...")]);
				await log("Connected");
			}
		})();

		const pSearch = (async () => {
			const [setup, requester] = await Promise.all([pGP, pRequester]);
			if (!setup) throw new Error("No voice channel found");
			const { gp } = setup;
			if (authorId && requester && typeof requester === "object") {
				requester.guildId = requesterVoiceContext.guildId;
				requester.voiceChannelId = requesterVoiceContext.voiceChannelId;
			}

			const doSearch = async (q: string, src: string) => {
				const normalizedQ = normalizeUrl(q);
				const nodeIds = getLavalinkNodeIds(false);
				let lastErr: any = null;
				const now = Date.now();
				const allNodeIds = [...new Set([gp.node?.id, ...nodeIds].filter(Boolean))] as string[];
				const eligibleIds = allNodeIds.filter((id) => (nodeCooldowns.get(id) ?? 0) <= now);
				const probeIds = eligibleIds.length ? eligibleIds : allNodeIds;
				const cached = connectedNodeCache.get(token);
				const preferredId = gp.node?.id || (cached && cached.exp > now ? cached.id : undefined);
				if (preferredId) probeIds.sort((a, b) => Number(b === preferredId) - Number(a === preferredId));
				const connectedQueue: any[] = [];
				const queueWaiters: Array<(node: any | null) => void> = [];
				let pendingProbes = probeIds.length;
				const pushConnected = (node: any) => {
					const waiter = queueWaiters.shift();
					if (waiter) waiter(node);
					else connectedQueue.push(node);
				};
				const waitForConnected = (): Promise<any | null> => {
					const node = connectedQueue.shift();
					if (node) return Promise.resolve(node);
					if (pendingProbes === 0) return Promise.resolve(null);
					return new Promise((resolve) => queueWaiters.push(resolve));
				};
				for (const id of probeIds) {
					ensureNodeConnected(manager, id, undefined, NODE_PROBE_TIMEOUT_MS)
						.then((node) => {
							if (isNodeReady(node)) pushConnected(node);
							else nodeCooldowns.set(id, Date.now() + NODE_COOLDOWN_MS);
						})
						.catch(() => nodeCooldowns.set(id, Date.now() + NODE_COOLDOWN_MS))
						.finally(() => {
							pendingProbes--;
							if (pendingProbes === 0) {
								while (queueWaiters.length > 0) {
									const waiter = queueWaiters.shift();
									if (waiter) waiter(null);
								}
							}
						});
				}

				let targetNode = await waitForConnected();
				while (targetNode) {
					const nodeId = targetNode.id;
					try {
						await log(`Searching for "${q}" on Lavalink node "${nodeId}"...`);
						const res = await targetNode.search(
							{
								query: normalizedQ,
								source: (src === "url" ? undefined : src) as any,
							},
							requester,
						);
						if (res?.tracks?.length) {
							setConnectedNode(token, nodeId);
							return res;
						}
						await log(`Lavalink node "${nodeId}" returned no tracks for "${q}"`);
						lastErr = new Error(`No results for "${normalizedQ}" due unavailable or geo-restriction`);
					} catch (err: any) {
						lastErr = err;
						const msg = err?.message || String(err);
						if (/not connected|Failed to parse JSON|422|timeout|ECONN|fetch failed/i.test(msg)) {
							nodeCooldowns.set(nodeId, Date.now() + NODE_COOLDOWN_MS);
							connectedNodeCache.delete(token);
							await log(`Lavalink search failed on "${nodeId}": ${msg} — trying next node...`);
						}
					}
					targetNode = await waitForConnected();
				}

				throw lastErr || new Error(`No results for "${normalizedQ}" due unavailable or geo-restriction`);
			};

			const startLavalinkPlatformSearch = (searchPlatform: string, q: string) => {
				const lavalinkSource = PLATFORM_SEARCH[searchPlatform];
				if (!lavalinkSource) return Promise.resolve({ result: null, error: null });

				return doSearch(q, lavalinkSource)
					.then((result) => ({ result, error: null }))
					.catch((error) => ({ result: null, error }));
			};

			const useLavalinkPlatformSearch = async (label: string, searchPlatform: string, q: string, searchPromise = startLavalinkPlatformSearch(searchPlatform, q)) => {
				if (!PLATFORM_SEARCH[searchPlatform]) return null;

				await log(`Lavalink ${label} search: "${q}"`);
				const { result: lavalinkResult, error } = await searchPromise;
				if (lavalinkResult) {
					await log(`Lavalink ${label} search succeeded`);
					return lavalinkResult;
				}

				await log(`Lavalink ${label} search failed (${error?.message || "No results"})`);
				return null;
			};

			const pPrimaryLavalink = !isUrl && allowFallback ? startLavalinkPlatformSearch(platform, queryStr) : null;
			let customResult = await raceWithTimeout(pCustom, CUSTOM_SEARCH_DECISION_MS);

			let result: any = null;
			const loadSoundCloudManual = async (sourceUrl: string, overlaySource: CustomSearchResult | null): Promise<boolean> => {
				const streams = await infoSoundcloudStreams(sourceUrl);
				if (streams.length === 0) {
					await log(`No SoundCloud manual streams found`);
					return false;
				}

				for (const stream of streams) {
					const protocol = stream.protocol === "progressive" ? "progressive/legacy" : stream.protocol;
					const mime = stream.mimeType ? ` (${stream.mimeType})` : "";
					await log(`Manual ${protocol}${mime} stream resolved — loading via Lavalink`);
					try {
						result = await doSearch(stream.url, "url");
						applyOverlay(result, overlaySource);
						await log(`"SoundCloud Manual ${protocol}" succeeded`);
						return true;
					} catch (err: any) {
						await log(`"SoundCloud Manual ${protocol}" failed: ${err?.message || err}`);
					}
				}

				return false;
			};
			const ytListParam = isUrl
				? (() => {
						try {
							return new URL(queryStr).searchParams.get("list");
						} catch {
							return null;
						}
					})()
				: null;
			const isYtMix = ytListParam?.startsWith("RD") ?? false;
			const ytPlaylistUrl = isUrl ? extractYouTubePlaylistUrl(queryStr) : null; // returns null for RD lists
			const ytVideoUrl = isUrl ? extractYouTubeVideoUrl(queryStr) : null;

			if (isUrl) {
				await log(`Loading URL directly: "${queryStr}"`);
				try {
					if (isYtMix) {
						await log(`YouTube Mix (list=${ytListParam}) detected — fetching track list from watch page...`);
						const splitqueryStr = new URL(queryStr);
						const mixTrackUrls = await fetchYouTubeMixTracks(`https://youtube.com/watch?v=&list=${splitqueryStr.searchParams.get("list")}`);
						if (mixTrackUrls?.list?.length) {
							await log(`Fetched ${mixTrackUrls.list.length} tracks from mix — loading individually...`);
							const trackResults = await Promise.allSettled(mixTrackUrls.list.map((u) => doSearch(u, "url")));
							const tracks = trackResults.filter((r): r is PromiseFulfilledResult<any> => r.status === "fulfilled").flatMap((r) => r.value.tracks ?? []);
							if (tracks.length > 0) {
								result = {
									loadType: "playlist",
									tracks,
									playlist: { name: mixTrackUrls.title, uri: queryStr },
								};
								await log(`Mix loaded: ${tracks.length}/${mixTrackUrls.list.length} tracks`);
							} else {
								throw new Error("No tracks could be loaded from YouTube Mix");
							}
						} else {
							throw new Error("Failed to extract tracks from YouTube Mix page");
						}
					} else if (ytPlaylistUrl) {
						await log(`YouTube playlist detected. Trying playlist first: "${ytPlaylistUrl}"`);
						result = await doSearch(ytPlaylistUrl, "url");
					} else {
						result = await doSearch(queryStr, "url");
						applyOverlay(result, customResult);
					}
				} catch (e: any) {
					if (effectivePlatform === "soundcloud") {
						await log(`SoundCloud direct load failed — attempting manual stream resolution`);
						await loadSoundCloudManual(queryStr, customResult);
					}

					// Playlist URL fallback: if playlist load failed, try the video-only URL
					if (!result && ytVideoUrl) {
						await log(`YouTube playlist load failed (${e?.message}) — falling back to video-only URL`);
						try {
							await log(`Loading video-only URL: "${ytVideoUrl}"`);
							result = await doSearch(ytVideoUrl, "url");
							applyOverlay(result, customResult);
							await log(`Video-only fallback succeeded`);
						} catch (e2: any) {
							await log(`Video-only fallback also failed (${e2?.message}) — giving up`);
						}
					}
				}
			}

			// Skip the cross-platform fallback chain for YouTube playlist/mix URLs — if playlist and video-only failed, stop
			if (isUrl && !result && allowFallback && !ytPlaylistUrl && !isYtMix) {
				if (!customResult) customResult = await pCustom;
				const metaQuery = customResult?.title ? (customResult.author ? `${customResult.title} ${customResult.author}` : customResult.title) : null;

				if (!metaQuery || !result) {
					await log(`Could not extract track title from URL — skipping fallback search`);
					throw new Error(`Direct load failed and no metadata found for "${queryStr}"`);
				}

				await log(`Extracted metadata: "${metaQuery}" — starting fallback search`);
				const urlFallbackQuery = metaQuery;
				const urlFallbacks: Array<{
					label: string;
					searchPlatform: string;
					query: string;
				}> = [];

				if (effectivePlatform !== "youtubemusic") {
					urlFallbacks.push({
						label: "YouTube Music",
						searchPlatform: "youtubemusic",
						query: urlFallbackQuery,
					});
				}
				if (effectivePlatform !== "spotify") {
					urlFallbacks.push({
						label: "Spotify",
						searchPlatform: "spotify",
						query: urlFallbackQuery,
					});
				}
				if (effectivePlatform !== "applemusic") {
					urlFallbacks.push({
						label: "Apple Music",
						searchPlatform: "applemusic",
						query: urlFallbackQuery,
					});
				}
				if (effectivePlatform !== "soundcloud") {
					urlFallbacks.push({
						label: "SoundCloud",
						searchPlatform: "soundcloud",
						query: urlFallbackQuery,
					});
				}
				if (effectivePlatform !== "deezer") {
					urlFallbacks.push({
						label: "Deezer",
						searchPlatform: "deezer",
						query: urlFallbackQuery,
					});
				}
				if (effectivePlatform !== "tidal") {
					urlFallbacks.push({
						label: "Tidal",
						searchPlatform: "tidal",
						query: urlFallbackQuery,
					});
				}

				let currentAttempt = 2;
				for (const attempt of urlFallbacks) {
					const pFallbackLavalink = startLavalinkPlatformSearch(attempt.searchPlatform, attempt.query);
					await log(`Custom ${attempt.label} search: "${attempt.query}"`);
					try {
						const fallbackResult = await customSearchWithTimeout(attempt.searchPlatform, attempt.query, CUSTOM_SEARCH_TIMEOUT_MS, log, `"${attempt.label}" search`);
						if (!fallbackResult?.url) {
							await log(`"${attempt.label}" returned no results`);
						} else {
							await log(`Got URL: "${fallbackResult.url}" — loading via Lavalink`);
							try {
								result = await doSearch(fallbackResult.url, "url");
								applyOverlay(result, customResult ?? fallbackResult);
								await log(`"${attempt.label}" succeeded`);
								break;
							} catch (err: any) {
								if (attempt.searchPlatform === "soundcloud" && fallbackResult.url) {
									await log(`SoundCloud direct load failed — attempting manual stream resolution`);
									if (await loadSoundCloudManual(fallbackResult.url, customResult ?? fallbackResult)) break;
								}
								await log(`"${attempt.label}" failed: ${err?.message}`);
							}
						}
					} catch (err: any) {
						await log(`"${attempt.label}" failed: ${err?.message}`);
					}

					currentAttempt++;
					result = await useLavalinkPlatformSearch(attempt.label, attempt.searchPlatform, attempt.query, pFallbackLavalink);
					if (result) applyOverlay(result, customResult);
					if (result) break;

					currentAttempt++;
				}
			} else if (!isUrl) {
				let currentAttempt = 2;

				if (customResult) {
					await log(`Got URL: "${customResult.url}" — loading via Lavalink`);
					try {
						result = await doSearch(customResult.url, "url");
						applyOverlay(result, customResult);
					} catch (e: any) {
						if (platform === "soundcloud" && customResult?.url) {
							await log(`SoundCloud direct load failed (${e?.message || e}) — attempting manual stream resolution`);
							currentAttempt++;
							await loadSoundCloudManual(customResult.url, customResult);
						} else {
							await log(`${platform} direct URL load failed (${e?.message || e})${allowFallback ? " — falling back to Lavalink search" : ""}`);
						}
					}
				} else {
					await log(`No URL returned${allowFallback ? " — falling back to Lavalink search" : " — fallback disabled"}`);
				}

				if (!result && allowFallback) {
					result = await useLavalinkPlatformSearch(platform, platform, queryStr, pPrimaryLavalink || undefined);
					if (result) applyOverlay(result, customResult);
					currentAttempt++;
				}

				if (!result && allowFallback) {
					const hasMeta = customResult?.title && customResult?.author;
					const metaQuery = hasMeta ? `${customResult!.title} ${customResult!.author}` : null;

					const fallbacks: Array<{
						label: string;
						searchPlatform: string;
						query: string;
					}> = [];

					if (metaQuery) {
						fallbacks.push({
							label: "YouTube Music (metadata)",
							searchPlatform: "youtubemusic",
							query: metaQuery,
						});
					}
					if (!metaQuery && platform !== "youtubemusic") {
						fallbacks.push({
							label: "YouTube Music",
							searchPlatform: "youtubemusic",
							query: queryStr,
						});
					}
					if (platform !== "spotify")
						fallbacks.push({
							label: "Spotify",
							searchPlatform: "spotify",
							query: queryStr,
						});
					if (platform !== "applemusic")
						fallbacks.push({
							label: "Apple Music",
							searchPlatform: "applemusic",
							query: queryStr,
						});
					if (platform !== "soundcloud")
						fallbacks.push({
							label: "SoundCloud",
							searchPlatform: "soundcloud",
							query: queryStr,
						});
					if (platform !== "deezer")
						fallbacks.push({
							label: "Deezer",
							searchPlatform: "deezer",
							query: queryStr,
						});
					if (platform !== "tidal")
						fallbacks.push({
							label: "Tidal",
							searchPlatform: "tidal",
							query: queryStr,
						});

					for (const attempt of fallbacks) {
						const pFallbackLavalink = startLavalinkPlatformSearch(attempt.searchPlatform, attempt.query);
						await log(`Custom ${attempt.label} search: "${attempt.query}"`);
						try {
							const fallbackResult = await customSearchWithTimeout(attempt.searchPlatform, attempt.query, CUSTOM_SEARCH_TIMEOUT_MS, log, `"${attempt.label}" search`);
							if (!fallbackResult?.url) {
								await log(`"${attempt.label}" returned no results`);
							} else {
								await log(`Got URL: "${fallbackResult.url}" — loading via Lavalink`);
								try {
									result = await doSearch(fallbackResult.url, "url");
									applyOverlay(result, customResult ?? fallbackResult);
									await log(`"${attempt.label}" succeeded`);
									break;
								} catch (err: any) {
									if (attempt.searchPlatform === "soundcloud" && fallbackResult.url) {
										await log(`SoundCloud direct load failed — attempting manual stream resolution`);
										if (await loadSoundCloudManual(fallbackResult.url, customResult ?? fallbackResult)) break;
									}
									await log(`"${attempt.label}" failed: ${err?.message}`);
								}
							}
						} catch (err: any) {
							await log(`"${attempt.label}" failed: ${err?.message}`);
						}

						currentAttempt++;
						result = await useLavalinkPlatformSearch(attempt.label, attempt.searchPlatform, attempt.query, pFallbackLavalink);
						if (result) applyOverlay(result, customResult);
						if (result) break;

						currentAttempt++;
					}
				}
			}
			if (!customResult && result) {
				customResult = await raceWithTimeout(pCustom, CUSTOM_SEARCH_LATE_MS);
				if (customResult) applyOverlay(result, customResult);
			}
			if (!result) throw new Error("All search methods failed");
			return result;
		})();

		const [searchResult, setup, _] = await Promise.allSettled([pSearch, pGP, pConnect]);

		if (searchResult.status === "rejected") {
			await s.write(`],"data":${JSON.stringify({ status: false, message: searchResult.reason?.message || "Search failed", type: { primary: "error", alt: "critical" } })}}`);
			return;
		}

		if (setup.status === "rejected" || !setup.value) {
			await log(setup.status === "rejected" ? `Voice setup failed: ${setup.reason?.message}` : "No voice channel found");
			await s.write(`],"data":${JSON.stringify({ status: false, message: setup.status === "rejected" ? setup.reason?.message : "Cant find a voice channel", type: { primary: "error", alt: "unknown_voice" } })}}`);
			return;
		}

		let { gp: guildPlayer, isNewGP: isNewGuildPlayer } = setup.value;
		const tracks = searchResult.value.tracks;
		const isPlaylist = searchResult.value.loadType === "playlist";
		let responseTrack = tracks[0];

		const guildId = guildPlayer.guildId;
		let is247 = get247(token!, guildId);
		if (req247 !== undefined) {
			is247 = req247 === "true";
			set247(token!, guildId, is247);
		}

		if (isPlaylist) {
			const playlistName = searchResult.value.playlist?.name || "Unknown Playlist";
			const playlistUrl = searchResult.value.playlist?.uri || searchResult.value.playlist?.url || "";
			const playlistTracks = tracks.map((t: any) => ({ ...t.info }));

			tracks.forEach((t: any) => {
				t.playlist = {
					name: playlistName,
					url: playlistUrl,
					tracks: playlistTracks,
				};
			});

			const filteredTracks = tracks.filter((t: any) => !t.info.isStream || isSoundCloudTrack(t));
			if (filteredTracks.length === 0) {
				await log("No non-live tracks found in playlist");
				await s.write(`],"data":${JSON.stringify({ status: false, message: "Playlist contains only live tracks, which are not allowed", type: { primary: "error", alt: "invalid_query" } })}}`);
				return;
			}
			responseTrack = filteredTracks[0];

			if (guildPlayer.get("autoplay")) {
				const autoplayIndex = guildPlayer.queue.tracks.findIndex((t) => (t.requester as any)?.isAutoplay);
				if (autoplayIndex !== -1) {
					await guildPlayer.queue.add(filteredTracks, autoplayIndex);
				} else {
					await guildPlayer.queue.add(filteredTracks);
				}
			} else {
				await guildPlayer.queue.add(filteredTracks);
			}
		} else {
			const track = tracks[0];
			if (track.info.isStream && !isSoundCloudTrack(track)) {
				await log(`Live track blocked: "${track.info.title}"`);
				await s.write(`],"data":${JSON.stringify({ status: false, message: "Live tracks (streams) are not allowed", type: { primary: "error", alt: "invalid_query" } })}}`);
				return;
			}
			responseTrack = track;
			if (guildPlayer.get("autoplay")) {
				const autoplayIndex = guildPlayer.queue.tracks.findIndex((t) => (t.requester as any)?.isAutoplay);
				if (autoplayIndex !== -1) {
					await guildPlayer.queue.add(track, autoplayIndex);
				} else {
					await guildPlayer.queue.add(track);
				}
			} else {
				await guildPlayer.queue.add(track);
			}
		}

		if (!guildPlayer.playing && !guildPlayer.paused) {
			try {
				// Playback requires the node's WS session (ready op); search over
				// REST can succeed before that arrives. Wait for it, and move to
				// a ready node if this one never becomes ready (e.g. wedged node).
				let nodeReady = await waitForNodeSession(guildPlayer.node, 10_000);
				if (!nodeReady) {
					const readyNodeId = findReadyNodeId((guildPlayer as any).LavalinkManager);
					if (readyNodeId && readyNodeId !== guildPlayer.node?.id) {
						await log(`Lavalink node "${guildPlayer.node?.id}" not ready (no session) — moving player to ready node "${readyNodeId}"`);
						try {
							await guildPlayer.moveNode(readyNodeId);
						} catch (moveErr: any) {
							const moveMsg = String(moveErr?.message || moveErr || "");
							if (!moveMsg.includes("Voice Data is missing")) throw moveErr;
							// moveNode needs voice state held by the old node; when the old
							// node never had a session there is none. Recreate on the ready node.
							await log(`Node move failed (${moveMsg}) — recreating player on ready node "${readyNodeId}"`);
							const oldPlayer = guildPlayer;
							const currentTrack = oldPlayer.queue.current;
							const queuedTracks = [...oldPlayer.queue.tracks];
							const vcId = oldPlayer.voiceChannelId || (oldPlayer as any).options?.voiceChannelId;
							if (!vcId) throw moveErr;
							await oldPlayer.destroy();
							guildPlayer = await manager.createPlayer({
								guildId,
								voiceChannelId: vcId,
								selfDeaf: isDeaf,
								selfMute: false,
								node: readyNodeId as any,
							});
							await guildPlayer.connect();
							if (currentTrack) guildPlayer.queue.current = currentTrack as any;
							if (queuedTracks.length) (guildPlayer.queue as any).tracks = queuedTracks;
							await guildPlayer.queue.utils.save().catch(() => {});
						}
						nodeReady = await waitForNodeSession(guildPlayer.node, 10_000);
					}
				}
				if (!nodeReady) throw new Error(`Lavalink node "${guildPlayer.node?.id || "?"}" is not ready (no session)`);
				await Promise.race([guildPlayer.play(), new Promise((_, reject) => setTimeout(() => reject(new Error("Play request timed out after 30s")), 30_000))]);
			} catch (err: any) {
				await log(`Play failed: ${err?.message || err}`);
				await s.write(`],"data":${JSON.stringify({ status: false, message: err?.message || "Failed to play track", type: { primary: "error", alt: "critical" } })}}`);
				return;
			}
		}

		const totalQueueDuration = guildPlayer.queue.tracks.reduce((acc, track) => acc + (track.info.duration ?? 0), 0);
		const activeFilters = getActiveFilters(guildPlayer);
		const formattedTrack = formatTrack(responseTrack, client, guildPlayer, activeFilters, is247);
		const queueTracks = guildPlayer.queue.tracks.slice(0, 3).map((t) => {
			const track = t as any;
			return track.info?.identifier === responseTrack.info?.identifier ? formattedTrack.data : formatTrack(track, client, guildPlayer, activeFilters, is247).data;
		});

		await s.write(
			`],"data":${JSON.stringify({
				status: true,
				data: {
					isNewPlayer: isNewGuildPlayer,
					...formattedTrack.data,
					platform,
					queue: {
						size: guildPlayer.queue.tracks.length,
						limit_size: 3,
						tracks: queueTracks,
						elapsedTime: {
							label: formatDuration(totalQueueDuration),
							value: String(totalQueueDuration),
						},
					},
				},
				type: { primary: "final", alt: "success" },
			})}}`,
		);
	});
});

export default app;
