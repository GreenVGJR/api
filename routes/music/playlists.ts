import { Hono } from "hono";
import crypto from "crypto";
const app = new Hono();

import { getOrCreatePlayer, resolveVoiceChannel, formatTrack, createMusicStream, PLATFORM_SEARCH, getLavalinkNodeIds, chooseReadyNodeId, ensureNodeConnected, isNodeReady, waitForNodeSession, isRadioActive } from "../../functions/musicPlayer.js";
import { musicPlaylists, type MusicPlaylistEntry } from "../../functions/database.js";
import { customSearchWithTimeout, getPlatformFromUrl, normalizeUrl, CUSTOM_SEARCH_TIMEOUT_MS, type CustomSearchResult } from "./play.js";

const SUPPORTED_PLATFORMS = ["youtube", "youtubemusic", "soundcloud", "spotify", "applemusic", "deezer", "tidal"];

type StreamWriter = { write: (data: string) => Promise<void> };

const fail = async (s: StreamWriter, message: string, alt: string) => {
	await s.write(`],"data":${JSON.stringify({ status: false, message, type: { primary: "error", alt } })}}`);
};

const ok = async (s: StreamWriter, data: any) => {
	await s.write(`],"data":${JSON.stringify({ status: true, data, type: { primary: "final", alt: "success" } })}}`);
};

const parseName = (raw: string | undefined): string | null => {
	const name = (raw || "").trim();
	if (!name || name.length > 100) return null;
	return name;
};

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

const isSoundCloudTrack = (track: any): boolean => {
	const info = track?.info || {};
	const sourceName = String(info.sourceName || "").toLowerCase();
	const actualSourceName = String(info.actualSourceName || "").toLowerCase();
	const uri = String(info.uri || "").toLowerCase();
	return sourceName === "soundcloud" || actualSourceName === "soundcloud" || uri.includes("soundcloud.com");
};

const isLiveBlocked = (track: any): boolean => !!(track?.info?.isStream && !isSoundCloudTrack(track));

const loadTracks = async (manager: any, log: (msg: string) => Promise<void>, q: string, source: string, requester: any): Promise<any> => {
	const nodeId = await chooseReadyNodeId(manager, getLavalinkNodeIds(false), log);
	if (!nodeId) throw new Error("No Lavalink node is currently reachable");
	const node: any = await ensureNodeConnected(manager, nodeId, undefined, 3000);
	if (!node || !isNodeReady(node)) throw new Error(`Lavalink node "${nodeId}" is not ready`);
	await log(`Searching for "${q}" on Lavalink node "${nodeId}"...`);
	return node.search(
		{
			query: normalizeUrl(q),
			source: (source === "url" ? undefined : source) as any,
		},
		requester,
	);
};

const entryFromTrack = (track: any, query: string, platform: string, custom: CustomSearchResult | null): MusicPlaylistEntry => ({
	query,
	platform,
	url: track?.info?.uri || custom?.url || query,
	title: track?.info?.title || custom?.title,
	author: track?.info?.author || custom?.author,
	durationMs: track?.info?.duration ?? custom?.duration,
	thumbnail: track?.info?.artworkUrl || custom?.thumbnail,
});

const resolveEntries = async (manager: any, log: (msg: string) => Promise<void>, rawQuery: string, platformParam: string, requester: any): Promise<MusicPlaylistEntry[]> => {
	const query = rawQuery.trim();
	const isUrl = query.startsWith("http://") || query.startsWith("https://");
	const effectivePlatform = isUrl ? getPlatformFromUrl(query) || platformParam : platformParam;
	const custom = await customSearchWithTimeout(effectivePlatform, query, CUSTOM_SEARCH_TIMEOUT_MS, log).catch(() => null);

	let result: any = null;
	if (isUrl) {
		await log(`Loading URL directly: "${query}"`);
		result = await loadTracks(manager, log, query, "url", requester).catch(() => null);
		if (result) applyOverlay(result, custom);
	} else if (custom?.url) {
		await log(`Got URL: "${custom.url}" — loading via Lavalink`);
		result = await loadTracks(manager, log, custom.url, "url", requester).catch(() => null);
		if (result) applyOverlay(result, custom);
	}
	if (!result?.tracks?.length && !isUrl) {
		const src = PLATFORM_SEARCH[effectivePlatform];
		if (src) {
			await log(`Lavalink ${effectivePlatform} search: "${query}"`);
			result = await loadTracks(manager, log, query, src, requester).catch(() => null);
			if (result) applyOverlay(result, custom);
		}
	}
	if (!result?.tracks?.length) throw new Error(`No results for "${query}" due unavailable or geo-restriction`);

	const entries = (result.tracks as any[]).filter((t: any) => !isLiveBlocked(t)).map((t: any) => entryFromTrack(t, query, effectivePlatform, custom));
	if (!entries.length) throw new Error("No playable (non-live) tracks found");
	return entries;
};

const resolveEntryTrack = async (manager: any, log: (msg: string) => Promise<void>, entry: MusicPlaylistEntry, requester: any): Promise<any | null> => {
	const overlay: CustomSearchResult | null = entry?.url
		? {
				url: entry.url,
				title: entry.title,
				author: entry.author,
				thumbnail: entry.thumbnail,
				duration: entry.durationMs,
			}
		: null;
	if (entry?.url) {
		const byUrl = await loadTracks(manager, log, entry.url, "url", requester).catch(() => null);
		if (byUrl?.tracks?.length) {
			applyOverlay(byUrl, overlay);
			return byUrl.tracks[0];
		}
	}
	const src = PLATFORM_SEARCH[entry?.platform || "youtubemusic"];
	if (entry?.query && src) {
		const byQuery = await loadTracks(manager, log, entry.query, src, requester).catch(() => null);
		if (byQuery?.tracks?.length) {
			applyOverlay(byQuery, overlay);
			return byQuery.tracks[0];
		}
	}
	return null;
};

const getRequester = async (client: any, authorId?: string): Promise<any> => {
	if (!authorId) return client.user;
	return client.users
		.fetch(authorId)
		.then((user: any) => user)
		.catch(() => ({ id: authorId, username: "Discord User" }));
};

app.get("/playlists", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const hash = c.req.query("hash") || "";
		if (!token) {
			await fail(s, "Missing required params: token", "invalid_query");
			return;
		}
		const playlists = musicPlaylists.list(token, hash);
		await log(`Loaded ${playlists.length} playlists`);
		await ok(s, { playlists });
	});
});

app.get("/playlist", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const hash = c.req.query("hash") || "";
		const name = parseName(c.req.query("name"));
		if (!token || !name) {
			await fail(s, "Missing required params: token, name", "invalid_query");
			return;
		}
		const playlist = musicPlaylists.get(token, hash, name);
		if (!playlist) {
			await fail(s, `Playlist "${name}" not found`, "playlist_not_found");
			return;
		}
		await log(`Loaded playlist "${name}" (${playlist.tracks.length} tracks)`);
		await ok(s, {
			name: playlist.name,
			hash: playlist.hash,
			updatedAt: playlist.updatedAt,
			tracks: playlist.tracks.map((t, index) => ({ index, ...t })),
		});
	});
});

app.get("/playlist/create", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const name = parseName(c.req.query("name"));
		const hash = c.req.query("hash") || crypto.randomBytes(8).toString("hex");
		if (!token || !name) {
			await fail(s, "Missing required params: token, name", "invalid_query");
			return;
		}
		const created = musicPlaylists.create(token, hash, name);
		if (!created) {
			await fail(s, `Playlist "${name}" already exists`, "playlist_exists");
			return;
		}
		await log(`Created playlist "${name}"`);
		await ok(s, { action: "created", playlist: name, hash });
	});
});

app.get("/playlist/add", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const hash = c.req.query("hash") || "";
		const name = parseName(c.req.query("name"));
		const q = c.req.query("q");
		const platform = (c.req.query("platform") || "youtubemusic").toLowerCase().replace(/\s+/g, "");
		const authorId = c.req.query("authorId");

		if (!token || !name || !q) {
			await fail(s, "Missing required params: token, name, q", "invalid_query");
			return;
		}
		const isUrl = q.startsWith("http://") || q.startsWith("https://");
		if (!isUrl && !SUPPORTED_PLATFORMS.includes(platform)) {
			await fail(s, `Search engine "${platform}" is not supported.`, "invalid_query");
			return;
		}

		const { client, player: manager } = await getOrCreatePlayer(token, log, false);
		await log("Client retrieved");
		const requester = await getRequester(client, authorId);

		let entries: MusicPlaylistEntry[];
		try {
			entries = await resolveEntries(manager, log, q, platform, requester);
		} catch (err: any) {
			await fail(s, err?.message || "Search failed", "no_results");
			return;
		}

		const existing = musicPlaylists.get(token, hash, name);
		const startIndex = existing?.tracks.length ?? 0;
		musicPlaylists.add(token, hash, name, entries);
		await log(`Added ${entries.length} track(s) to "${name}" at index ${startIndex}`);
		await ok(s, {
			action: "added",
			playlist: name,
			hash,
			index: startIndex,
			added: entries.length,
			track: entries[0],
			...(entries.length > 1 ? { tracks: entries } : {}),
		});
	});
});

app.get("/playlist/remove", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const hash = c.req.query("hash") || "";
		const name = parseName(c.req.query("name"));
		const index = parseInt(c.req.query("index") || "", 10);

		if (!token || !name || Number.isNaN(index)) {
			await fail(s, "Missing required params: token, name, index", "invalid_query");
			return;
		}
		const playlist = musicPlaylists.get(token, hash, name);
		if (!playlist) {
			await fail(s, `Playlist "${name}" not found`, "playlist_not_found");
			return;
		}
		const removed = musicPlaylists.removeAt(token, hash, name, index);
		if (!removed) {
			await fail(s, playlist.tracks.length ? `Index ${index} is out of bounds (0-${playlist.tracks.length - 1})` : `Playlist "${name}" is empty`, "invalid_query");
			return;
		}
		await log(`Removed "${removed.title || removed.url}" from "${name}"`);
		await ok(s, { action: "removed", playlist: name, hash, index, removed });
	});
});

app.get("/playlist/delete", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const hash = c.req.query("hash") || "";
		const name = parseName(c.req.query("name"));

		if (!token || !name) {
			await fail(s, "Missing required params: token, name", "invalid_query");
			return;
		}
		if (!musicPlaylists.delete(token, hash, name)) {
			await fail(s, `Playlist "${name}" not found`, "playlist_not_found");
			return;
		}
		await log(`Deleted playlist "${name}"`);
		await ok(s, { action: "deleted", playlist: name, hash });
	});
});

app.get("/playlist/play", async (c) => {
	return await createMusicStream(c, async (log, s) => {
		const token = c.req.query("token");
		const hash = c.req.query("hash") || "";
		const name = parseName(c.req.query("name"));
		let voiceId = c.req.query("voiceId");
		const reqGuildId = c.req.query("guildId");
		const authorId = c.req.query("authorId");
		const isDeaf = c.req.query("isDeaf") !== "false";
		const replace = c.req.query("replace") === "true";

		if (!token || !name || (!voiceId && (!reqGuildId || !authorId))) {
			await fail(s, "Missing required params: token, name, and either voiceId OR (guildId and authorId)", "invalid_query");
			return;
		}

		const playlist = musicPlaylists.get(token, hash, name);
		if (!playlist) {
			await fail(s, `Playlist "${name}" not found`, "playlist_not_found");
			return;
		}
		if (!playlist.tracks.length) {
			await fail(s, `Playlist "${name}" is empty`, "empty_queue");
			return;
		}

		const { client, player: manager } = await getOrCreatePlayer(token, log, false);
		await log("Client retrieved");

		if (!voiceId && authorId && reqGuildId) {
			await log(`Looking for author's voice connection (${authorId}) in guild ${reqGuildId}...`);
			let guild = client.guilds.cache.get(reqGuildId as string);
			if (!guild) {
				guild = await client.guilds.fetch(reqGuildId as string).catch(() => undefined);
			}
			if (guild) {
				const voiceState = guild.voiceStates.cache.get(authorId as string);
				if (voiceState?.channel) voiceId = voiceState.channel.id;
			}
		}
		if (!voiceId) {
			await fail(s, "Please join a voice channel", "unknown_voice");
			return;
		}

		const channel = await resolveVoiceChannel(client, voiceId);
		const guildId = channel.guild.id;
		await log(`Voice channel resolved: ${channel.name}`);

		if (await isRadioActive(token, guildId, log)) {
			await s.write(`],"data":${JSON.stringify({ status: false, message: "Stop the player first before using this", type: { final: "error", alt: "blocked" } })}}`);
			return;
		}

		const requester = await getRequester(client, authorId);
		if (authorId && requester && typeof requester === "object") {
			requester.guildId = guildId;
			requester.voiceChannelId = channel.id;
		}

		let guildPlayer = manager.players.get(guildId);
		if (!guildPlayer) {
			await log("Creating Lavalink player...");
			const chosenNodeId = await chooseReadyNodeId(manager, getLavalinkNodeIds(false), log);
			if (!chosenNodeId) throw new Error("No Lavalink node is currently reachable");
			guildPlayer = await manager.createPlayer({
				guildId,
				voiceChannelId: channel.id,
				selfDeaf: isDeaf,
				selfMute: false,
				node: chosenNodeId as any,
			});
			await guildPlayer.connect();
		} else {
			guildPlayer.options.selfDeaf = isDeaf;
			if (guildPlayer.voiceChannelId !== channel.id) {
				await log(`Moving player to ${channel.name}...`);
				guildPlayer.voiceChannelId = channel.id;
				const shard = (client.guilds.cache.get(guildId) as any)?.shard;
				if (shard) {
					shard.send({
						op: 4,
						d: {
							guild_id: guildId,
							channel_id: channel.id,
							self_mute: false,
							self_deaf: isDeaf,
						},
					});
				}
			} else if (!guildPlayer.connected) {
				await guildPlayer.connect();
			}
		}

		const resolvedTracks: any[] = [];
		let skipped = 0;
		for (const [i, entry] of playlist.tracks.entries()) {
			const track = await resolveEntryTrack(manager, log, entry, requester).catch(() => null);
			if (!track || isLiveBlocked(track)) {
				skipped++;
				await log(`Skipping entry ${i} ("${entry.title || entry.url}") — could not load a playable track`);
				continue;
			}
			resolvedTracks.push(track);
		}
		if (!resolvedTracks.length) {
			await fail(s, "No tracks from playlist could be loaded", "no_results");
			return;
		}

		if (replace) {
			guildPlayer.queue.tracks.splice(0, guildPlayer.queue.tracks.length);
			guildPlayer.queue.previous.splice(0, guildPlayer.queue.previous.length);
			await log("Queue cleared (replace=true)");
		}
		await guildPlayer.queue.add(resolvedTracks);

		let started = false;
		if (!guildPlayer.playing && !guildPlayer.paused) {
			const nodeReady = await waitForNodeSession(guildPlayer.node, 10_000);
			if (!nodeReady) {
				await fail(s, `Lavalink node "${guildPlayer.node?.id || "?"}" is not ready (no session)`, "critical");
				return;
			}
			try {
				await Promise.race([guildPlayer.play(), new Promise((_, reject) => setTimeout(() => reject(new Error("Play request timed out after 30s")), 30_000))]);
				started = true;
			} catch (err: any) {
				await fail(s, err?.message || "Failed to play track", "critical");
				return;
			}
		}

		await log(`Queued ${resolvedTracks.length} tracks from "${name}" (${skipped} skipped)`);
		await ok(s, {
			action: started ? "playing" : "queued",
			playlist: name,
			hash,
			added: resolvedTracks.length,
			skipped,
			replaced: replace,
			currentTrack: formatTrack(resolvedTracks[0], client, guildPlayer).data,
			queueSize: guildPlayer.queue.tracks.length,
		});
	});
});

export default app;
