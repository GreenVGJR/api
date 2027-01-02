import { type Context } from "hono";
import { fetchWithFastlyChallenge, isFastlyBlockedPage } from "./fastlyChallenge.js";
import { normalizeCookies, youtubeVisitorKey, googleAuthKey, giphyKey, flickrKey, flickrCookies, soundcloudKey, spotifyKey, spotifyKeyToken, mackOauth, tidalKeysToken, deezerKeys, imgurKey, crunchyKey, saweriaBuildKey, keytidal, keytidalopen, setKeyTidal, instagramSession, twitterKey, twitterObj, refreshRedditAuth, syncRedditCookies, refreshPinterestAuth, syncPinterestCookies, qqSession, tiktokSessions, devianKey, magnificKey, solveMagnificPow, fetchMagnificChallenge, qcq_6uj, shazamSession, bat_2uw, hwo_6qi, getStartpageAuth, invalidateStartpageAuth, DATADOME_UA, fetchWithDatadome } from "./authRequest.js";
import { DISCORD_APPLICATION_INTEGRATION_TYPES, DISCORD_PERMISSIONS, PERMISSION_KEYS, DISCORD_CHANNEL_TYPES, DISCORD_STICKER_MAX_BYTES, DISCORD_STICKER_MAX_CONVERT_INPUT_BYTES, DISCORD_STICKER_MIME_TO_EXT, DISCORD_STICKER_CONVERT_MIME_TO_PNG, DISCORD_STICKER_CONVERT_EXT_TO_PNG, DISCORD_STICKER_EXT_TO_MIME, DISCORD_AUTOMOD_TRIGGER_TYPES, DISCORD_AUTOMOD_EVENT_TYPES, DISCORD_AUTOMOD_ACTION_TYPES, DISCORD_AUTOMOD_PRESET_TYPES, GOOGLE_TTS_REGION, resolveFlags, resolveApplicationFlags, listcodes } from "./types/index.js";
import { browserRequest } from "./browserRequest.js";
import { userAgent, userAgentChrome, userAgent_mobile, discordUserAgent, commonHeaders } from "./types/headers.js";
import { googleTrustJar, googleTrustIsFresh, mergeGoogleTrust, mergeGoogleTrustCookies, refreshGoogleTrust } from "./googleTrust.js";
import { get as httpcloakGet, Session as HttpcloakSession, Preset as HttpcloakPreset } from "httpcloak";
// @ts-expect-error no types
import signTikTok, { solveTiktokWAF } from "./tiktok_signature/index.mjs";
// @ts-expect-error no types
import { encrypt as webGnarlyEncrypt } from "./tiktok_signature/web_gnarly.mjs";
// @ts-expect-error no types
import { encrypt as webDynosaurEncrypt } from "./tiktok_signature/web_dynosaur.mjs";
import { EDGE_TTS_TOKEN, generateSecMsGec } from "./edgeSecMsGec.js";
import { encodeVisitorData, decodeVisitorData } from "./youtubeProto.js";
import { getChallenge, BotGuardClient } from "bgutils-js/botguard";
import { parseLooseJSON } from "bgutils-js/utils";
import { createColdStartToken, WebPoMinter } from "bgutils-js/webpo";
import { decodeHTML } from "entities";
import { load as rusteerioLoad } from "rusteerio";
import crypto from "crypto";
import { Buffer } from "buffer";
import type { ChatTurn } from "./cfPlayground.js";
import emojibaseData from "emojibase-data/en/data.json" with { type: "json" };
import emojibaseGroups from "emojibase-data/meta/groups.json" with { type: "json" };
declare global {
	interface Response {
		json(): Promise<any>;
	}
}

let pinterestCookies = "";

type DiscordPresenceClientEntry = {
	client: any;
	ready: Promise<void>;
	active: number;
	timer: ReturnType<typeof setTimeout> | null;
};

const discordPresenceClients = new Map<string, DiscordPresenceClientEntry>();
const DISCORD_PRESENCE_IDLE_MS = 30_000;

export let keyYoutubeVisitor: {
	visitor_data: string;
	cookie: string;
	client_version: string;
	platform_type: string;
} | null = null;
let poTokenCache: { po_token: string; visitor_data: string } | null = null;
let poTokenInFlight: Promise<{
	po_token: string;
	visitor_data: string;
}> | null = null;

const YOUTUBE_PO_TOKEN_REQUEST_KEY = process.env.YTREQUEST_KEY || "";
const YOUTUBE_API_KEY = process.env.YTAPI_KEY || "";

let bgProgram: string | null = null;
let bgGlobalName: string | null = null;
let bgInitPromise: Promise<void> | null = null;
let bgRefreshPromise: Promise<void> | null = null;
let bgVisitorData: string | null = null;
let bgIntegrityExp = 0;
let bgHomepageChallengeCache: { program: string; globalName: string; interpreterJavascript: string; at: number } | null = null;

const CAPTION_POT_TTL_FALLBACK = 30 * 60 * 1000;
const captionPoTokenCache = new Map<string, { token: string; exp: number }>();
const TIKTOK_WEB_UA = userAgentChrome;
const TIKTOK_WEB_UA_VERSION = TIKTOK_WEB_UA.replace("Mozilla/", "");
const TIKTOK_WEB_SEARCH_CODE = '{"tiktok":{"client_params_x":{"search_engine":{"ies_mt_user_live_video_card_use_libra":1,"mt_search_general_user_live_card":1}},"search_server":{}}}';
const TIKTOK_WEB_SIGN_OPTS = {
	ubcode: 14,
	canvas: 411533585,
	version: "5.3.2",
	scm_version: "1.0.0.417",
	total_reqs: 6,
	enc_reqs: 1,
	envcode: 1,
	field_53: "www.tiktok.com/search",
};
const TIKTOK_SESSION_POOL_SIZE = 3;
const TIKTOK_POOL_PACE_MS = 800;
const HTTP_URL_RE = /^https?:\/\//;
const WS_COLLAPSE_RE = /\s+/g;
const PROTO_REL_RE = /^\/\//;
const SHORTS_URL_RE = /^\/shorts/;
const MUSIC_EXPLICIT_RE = /^MUSIC_EXPLICIT/;
const MUSIC_ARTIST_PAGE_RE = /^MUSIC_PAGE_TYPE_ARTIST/;
const MPRE_ID_RE = /^MPRE/;
const GOOGLE_URLQ_RE = /^\/url\?/;
const TAG_STRIP_RE = /<[^>]*>/g;
// Discord fetch wrapper with per-bucket and global rate limiting
const discordRateLimitBuckets = new Map<string, { limit: number; remaining: number; resetAfter: number; resetAt: number }>();

let discordGlobalReqCount = 0;
let discordGlobalReqReset = Date.now() + 1000;

const discordGlobalQueue: (() => void)[] = [];
const YOUTUBE_JSON_MAX_RETRIES = 10;
const YOUTUBE_JSON_RETRY_DELAY_MS = 1000;

type YoutubeFetchResult<T> = { ok: true; data: T } | { ok: false };

const YT_INITIAL_RE = /ytInitialData\s*=\s*\{/;

let keysc: string | undefined;
let keysp: string | undefined;
let keysptoken: string | undefined;
let keyflickr: string | undefined;
let keybearer: string | undefined;
let keydeezer: string | undefined;
let keyimgur: string | undefined;
let keygiphy: string | undefined;
let keycrunchy: string | undefined;
let keytumblr: string | undefined = process.env.TUMBLR;
let keydevian: { cookie: string; csrfToken: string } | null;
let keyInstagram: {
	cookie: string;
	lsd: string | null;
	csrf: string | null;
	app_id: string | null;
} | null = null;
let saweriaBuildId: string | undefined;
let twitterAuth: string | undefined = "AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA";
let redditCookies: string = "";
let tiktokSessionKeys: any = {};
let tiktokSessionPool: any[] = [];
let tiktokSearchChain: Promise<void> = Promise.resolve();
let tiktokWafCookie: string = "";
let unsplashClientHash: string = "f048c76212df482c67befc2ffebd9b96941f7bce32";
let unsplashWafCookie: string = "";
let shazamCfCookie: string | null = "";
let magnificBuildId: string | null = "";
let magnificCookies: string = "";
let driftCookies: string | null = null;
let gunsCookies: string | null = null;
let rageCookies: string | null = null;
let emojiDataCache: EmojiDatabase | null = null;
let emojiLoadPromise: Promise<EmojiDatabase | null> | null = null;
let playStoreBootstrap: {
	fSid: string;
	bl: string;
	x: string;
	expire: number;
} | null = null;
let nagerCountriesCache: any[] | null = null;
let nagerCountriesPromise: Promise<any[] | null> | null = null;
let googleTtsWiz: {
	fSid: string;
	bl: string;
	at: string | null;
	expire: number;
} | null = null;
let googleTtsCookies: string | null = null;

// Akamai PoW-challenges magnific bursts: pace hits, dedupe/cache briefly, single-flight key refreshes.
const MAGNIFIC_MIN_GAP_MS = 1000;
const MAGNIFIC_CACHE_TTL_MS = 60_000;
const magnificCache = new Map<string, { exp: number; data: any }>();
const magnificInflight = new Map<string, Promise<any>>();

let magnificGate: Promise<void> = Promise.resolve();
let magnificLastHit = 0;
let magnificKeyInflight: Promise<{
	buildId: string;
	cookies: string;
} | null> | null = null;

type DiscordListCacheValue = { status: number; statusText: string; data: any };
type DiscordListCacheEntry = {
	expiresAt: number;
	value: DiscordListCacheValue;
};

const DISCORD_LIST_CACHE_TTL = 5 * 60 * 1000;

let discordObj: Record<string, DiscordListCacheEntry> = {};
let discordListCacheFetches: Record<string, Promise<DiscordListCacheValue> | undefined> = {};
let discordListMemberPartialObj: Record<string, DiscordListCacheEntry | undefined> = {};
let discordListMemberFetches: Record<string, Promise<void> | undefined> = {};
let konaSummary: any;
let googleImgSpAuth: any = {};
let flickrCloakSessionRef: any = null;
// api.flickr.com answers 502 (text/html) unless the request carries the
// xb/ccc cookies set by flickr.com - prime the session jar from the
// homepage first (re-primed once if an early attempt still fails).
let flickrCookieJar = "";

const tiktokWebSearchCloak = new HttpcloakSession({
	preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
	httpVersion: "h2",
	timeout: 30,
});
const QQ_MUSICU = "https://u.y.qq.com/cgi-bin/musicu.fcg";
const CONVO_KEY = new Bun.CryptoHasher("sha256").update("conversation").digest();
const GEMINI_RETRY_COOLDOWN_MS = 1000;

let geminiWiz: {
	fSid: string;
	bl: string;
	at: string | null;
	expire: number;
} | null = null;
let geminiCookies: string | null = null;

const geminiClientUuid = crypto.randomUUID().toUpperCase();

let geminiReqId = 0;

// Non-English (primarily Indonesian) language-name aliases -> code.
const langNameAliases: Record<string, string> = {
	inggris: "en",
	spanyol: "es",
	prancis: "fr",
	jerman: "de",
	italia: "it",
	portugis: "pt-BR",
	belanda: "nl",
	rusia: "ru",
	jepang: "ja",
	korea: "ko",
	cina: "zh-CN",
	tionghoa: "zh-CN",
	mandarin: "zh-CN",
	arab: "ar",
	turki: "tr",
	hindi: "hi",
	indonesia: "id",
	melayu: "ms",
	thailand: "th",
	vietnam: "vi",
	polandia: "pl",
	ukraina: "uk",
	yunani: "el",
	ibrani: "he",
	filipina: "fil",
	swedia: "sv",
	norwegia: "no",
	denmark: "da",
	finlandia: "fi",
};

let idLangNameCache: Map<string, string> | null = null;

const YT_BOT_CHECK_RE = /sign in to confirm you(?:'|&#39;|’)?re not a bot/i;

export type SoundcloudStreamCandidate = {
	protocol: string;
	mimeType?: string;
	url: string;
};

const REDDIT_SEARCH_MARK = 'data-testid="search-sdui-post"';
const REDDIT_CTX_RE = /data-faceplate-tracking-context="([^"]+)"/g;
const REDDIT_TITLE_RE = /<a data-testid="post-title" href="([^"]+)"/;
const REDDIT_VOTES_RE = /<faceplate-number number="([^"]+)"[^>]*><\/faceplate-number> votes/;
const REDDIT_COMMENTS_RE = /<faceplate-number number="([^"]+)"[^>]*><\/faceplate-number> comments/;
const REDDIT_TIME_RE = /<faceplate-timeago[^>]*ts="([^"]+)"/;
const REDDIT_THUMB_RE = /<(?:img|faceplate-img)[^>]*data-testid="search_post_thumbnail"[^>]*src="([^"]+)"/;
const REDDIT_THUMB_CDN_RE = /<(?:img|faceplate-img)[^>]*src="(https:\/\/(?:preview\.redd\.it|external-preview\.redd\.it|i\.redd\.it|b\.thumbs\.redditmedia\.com)[^"]*)"/;
const REDDIT_LISTING_TAG_RE = /<shreddit-post\b([^>]*)>/g;
const REDDIT_LISTING_ATTR_RE = /([\w-]+)(?:="([^"]*)")?/g;
const REDDIT_LISTING_ID_RE = /^t[135]_[a-z0-9]+$/;
const REDDIT_SUB_PREFIX_RE = /^r\/(.+)$/;
const REDDIT_NUM_RE = /^[+-]?\d+(\.\d+)?$/;
const REDDIT_ATTR_RE = /([\w-]+)(?:="([^"]*)")?/g;
const REDDIT_IMG_URL_RE = /https?:\/\/[^\s"'<>]+/g;

let redgifsToken = "";
let redgifsTokenExpiry = 0;

// ── Google Lens (web) reverse image search ───────────────────────────────────

const LENS_MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const LENS_DOWNLOAD_TIMEOUT = 20000;
const lensJar = googleTrustJar;
const LENS_QUERY_IMG_RE = /<img\b[^>]*\bsrc="([^"]*)"[^>]*>/g;
const LENS_IMG_URL_RE = /^https:\/\/lens\.usercontent\.google\.com\/image\?/;
const LENS_GOTO_RE = /<a\b[^>]*\bhref="\/goto\?url=([A-Za-z0-9_-]+)"[^>]*>([\s\S]*?)<\/a>/g;
const stickerCache = new Map<string, any>();

type DiscordCreateStickerPayload = {
	url: string;
	name: string;
	description?: string;
	tags?: string;
	reason?: string;
};

const googleWebUA = userAgentChrome;
const googleWebJar = googleTrustJar;
const GOOGLE_BOX_RE = /<div[^>]*class="[^"]*\byuRUbf\b[^"]*"[^>]*>/g;
const GOOGLE_HREF_RE = /<a[^>]*\bhref="([^"]+)"[^>]*>/;
const GOOGLE_H3_RE = /<h3[^>]*>([\s\S]*?)<\/h3>/;
const GOOGLE_ANCHOR_TEXT_RE = /<a[^>]*>([\s\S]*?)<\/a>/;
const GOOGLE_SITE_RE = /<span[^>]*class="[^"]*\bVuuXrf\b[^"]*"[^>]*>([\s\S]*?)<\/span>/;
const GOOGLE_SNIPPET_RE = /<div[^>]*class="[^"]*\bVwiC3b\b[^"]*"[^>]*>([\s\S]*?)<\/div>/;
const GOOGLE_CITE_RE = /<cite[^>]*>([\s\S]*?)<\/cite>/;
const GOOGLE_CITE_SEG_RE = /^[A-Za-z0-9\-_~.+%@$,;=!*'()]+$/;
const GOOGLE_GOTO_RE = /^\/goto\?url=/;
const GOOGLE_GOTO_HREF_RE = /<a[^>]*\bhref="(\/goto\?[^"]*)"/;
const GOOGLE_DEFERRED_TBN_RE = /https:\/\/encrypted-tbn\d+\.gstatic\.com\/images\?q(?:=|\\u003d)tbn:[^"]+/;
const GOOGLE_JSDATA_RE = /jsdata="[^"]*;[^;]*;([^;\s"]+)/;

type GoogleImageMeta = {
	originalUrl?: string;
	pageTitle?: string;
	siteName?: string;
	domain?: string;
	pageUrl?: string;
	language?: string;
	aboutImageUrl?: string;
	imageSize?: string;
};

const GOOGLE_CARD_RE = /<div[^>]*\bjsname="PNoEC"[^>]*>/g;
const GOOGLE_ATTR_RE = /(\w[\w-]*)="([^"]*)"/g;
const GOOGLE_IMG_ENTRY_RE = /"([A-Za-z0-9_-]{10,})":\[(1,\[)?0,/g;
const GOOGLE_SITE_SPAN_RE = /VYhLad[^>]*><span>([^<]*)</;
const GOOGLE_IMAGE_HOST_RE = /^https?:\/\/(?:encrypted-tbn\d*\.gstatic\.com|.*\.googleusercontent\.com|.*\.ggpht\.com)/i;
const parGoogle = "&authuser=0&hl=en&gl=US&safeui=off&noredirect=1";
// Chrome-fingerprint client: queries Google with solved cookies after bridge.
const googleWebCloak = new HttpcloakSession({
	preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
	httpVersion: "h2",
	timeout: 30,
});
const GOOGLE_WEB_CLOAK_CONCURRENCY = 3;

let googleWebCloakActive = 0;

const googleWebCloakQueue: Array<() => void> = [];

let googleWebSolveInflight: Promise<any | null> | null = null;

// ─── Yahoo search (web + image) ───────────────────────────────────────────────

const YAHOO_WEB_RESULTS_RE = /<div class="dd[^"]*\balgo-sr\b[^"]*"[^>]*>/g;
const YAHOO_IMAGE_TILE_RE = /<li class="[^"]*\btile\b[^"]*"[^>]*>/g;

// Shared Firefox session; responses refresh the jar so YBV sticks.
let yahooCloakSessionRef: any = null;

const YAHOO_CLOAK_CONCURRENCY = 3;

let yahooCloakActive = 0;

const yahooCloakQueue: Array<() => void> = [];
// ──── Bing image search (web SERP, raw results) ────

const BING_IMAGE_IUSC_TAG_RE = /<a\b[^>]*\bclass="iusc"[^>]*>/g;
const BING_IMAGE_M_ATTR_RE = /\bm="([^"]*)"/;

// Shared Chrome session; warmup visits the homepage so the jar carries real
// Bing cookies (_EDGE_S, MUID, ...) on every image search.
let bingCloakSessionRef: any = null;

const BING_CLOAK_CONCURRENCY = 3;

let bingCloakActive = 0;

const bingCloakQueue: Array<() => void> = [];

// ──── Brave image search (web SERP, raw results) ────
// Brave ships the full result set in its SvelteKit hydration payload: a
// kit.start(...) script whose data array holds JS-object nodes, sometimes
// IIFE-compressed ((function(a,b){return {...}})(...)). Results are returned
// raw like bingImageSearch. Plain fetch gets a 429 shell here, so this goes
// through the shared Chrome httpcloak session like Bing.

let braveCloakSessionRef: any = null;

const BRAVE_CLOAK_CONCURRENCY = 3;

let braveCloakActive = 0;

const braveCloakQueue: Array<() => void> = [];
const BRAVE_IIFE_FN_RE = /\(function\s*\(([^)]*)\)\s*\{\s*return\s*/;
const BRAVE_IIFE_ARROW_RE = /\(\(([^)]*)\)\s*=>\s*\(/;

// ──── Emoji Lookup ────

type EmojiDatabase = {
	knownSupportedEmoji: string[];
	data: Record<string, any>;
	combinations: Record<string, any>;
};

const EMOJI_SOURCE_URL = "https://emojikitchen.dev/metadata.json";
export const warmupEmojiData = loadEmojiData;
const MAX_TTS_CHUNK = 100;
const STARTPAGE_BASE = "https://us.startpage.com";
const SP_SCRIPT_RE = /<script[^>]*>([\s\S]*?)<\/script>/gi;
export const DUCK_MODEL = "gpt-6-luna";
const DUCK_UA = commonHeaders["User-Agent"];
const DUCK_ORIGIN = "https://duck.ai";
const DUCK_FAIL = "Upstream failed, Duck.ai might block this request";
const DUCK_RATE_LIMIT = "Duck.ai rate limit reached, try again later";

let DUCK_STACK = "";
let DUCK_FE_VERSION = "";
let duckStackExpire = 0;

const DUCK_MAX_MS = 90000;
const DUCK_IDLE_MS = 30000;
const DUCK_COOLDOWN_MS = 60000;
const DUCK_MIN_GAP_MS = 1500;

let duckNext: string | null = null;
let duckCooldownUntil = 0;
let duckCookie = "";
let duckCookieExpire = 0;
let duckChain: Promise<unknown> = Promise.resolve();
let duckLastAt = 0;

export type DuckResult = {
	_warning: string;
	model: string;
	conversation: string;
	response: string;
	reasoning: string;
	data: { webSearch: any[] };
};
export type DuckImagePartial = {
	buffer: Buffer;
	format: string;
	mime: string;
	width?: number;
	height?: number;
};
export type DuckImageResult = DuckImagePartial & {
	generationDurationMs?: number;
	imageModelDisplayName?: string;
	title?: string;
};

const DUCK_IMAGE_MAX_MS = 180_000;
const DUCK_IMAGE_IDLE_MS = 60_000;

export type DeeprelayResult = {
	_message: string;
	model: string;
	conversation: string;
	response: string;
	reasoning: string;
};
/** Backwards-compatible alias from when only DeepSeek existed. */
export type DeepseekResult = DeeprelayResult;

const DEEPRELAY_URL = "https://api.deeprelay.ai/v1/chat/completions";
const DEEPSEEK_MODEL = "deeprelay/deepseek-v4.1-flash-1214";
const DEEPSEEK_MODEL_ALIAS = "deeprelay/deepseek-v4.1-flash";
const GLM_MODEL = "deeprelay/glm-5.3-flash";
const REDDIT_TOKEN_URL = "https://www.reddit.com/svc/shreddit/token";
const REDDIT_ANSWERS_URL = "https://answers.reddit.com/v1/answers";
const REDDIT_SOURCE = "TYPEAHEAD_EXPANDED_SEARCH_BAR";
const REDDIT_FEATURES = ["ra:block_quote", "ra:block_quote_card", "ra:inline_quote", "ra:source", "ra:carousel", "ra:videocard", "ra:imagecard", "ra:product", "ra:retailers", "ra:retailer", "ra:product_card", "ra:hero_product_card", "ra:grid", "ra:subreddit", "ra:reasoning", "ra:thinking_step", "ra:subreddit_source_bar", "ra:post_sources", "ra:post_source", "ra:subreddit_sources", "ra:subreddit_source", "ra:post", "ra:post_collection", "ra:official_entity"];

type RedditSession = {
	jar: string;
	token: string;
	expires: number;
	quotaRemaining?: number;
};

let redditSession: RedditSession | null = null;
let redditSessionInflight: Promise<RedditSession> | null = null;

/** Refresh the anonymous session before its Answers quota drops below this. */
const REDDIT_MIN_QUOTA = 5;
const redditCommentCache = new Map<string, string>();

export type WebLookupResult = {
	responseId: string;
	url: string;
	title: string;
	description: string;
	source: string;
	language: { code: string; name: string };
	favicon: string;
};

const GOOGLE_SEARCH = "https://www.google.com/search";

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
export const getYoutubeVisitorKey = async () => {
	if (!keyYoutubeVisitor) {
		keyYoutubeVisitor = await youtubeVisitorKey();
	}
	return keyYoutubeVisitor;
};
function getCachedCaptionPot(videoId: string) {
	const entry = captionPoTokenCache.get(videoId);
	if (entry && entry.exp > Date.now()) return entry.token;
	captionPoTokenCache.delete(videoId);
	return null;
}
function setCachedCaptionPot(videoId: string, token: string) {
	captionPoTokenCache.set(videoId, {
		token,
		exp: bgIntegrityExp || Date.now() + CAPTION_POT_TTL_FALLBACK,
	});
}
function quietJsdomVirtualConsole(VirtualConsoleCtor: any) {
	const vc = new VirtualConsoleCtor();
	vc.on("jsdomError", (e: any) => {
		const msg = String(e?.detail?.message ?? e?.message ?? e ?? "");
		if (/Not implemented:/.test(msg)) return;
		console.error(e);
	});
	return vc;
}
async function ensureBotGuardDom() {
	if (typeof (globalThis as any).window !== "undefined" && typeof (globalThis as any).document !== "undefined") {
		const g: any = globalThis as any;
		if (!g.location && g.window?.location) g.location = g.window.location;
		if (!g.origin && g.window?.origin) g.origin = g.window.origin;
		if (/Bun/.test(String(g.navigator?.userAgent ?? "")) && g.window?.navigator) {
			try {
				Object.defineProperty(globalThis, "navigator", { value: g.window.navigator, configurable: true });
			} catch {}
		}
		return;
	}
	const { JSDOM, VirtualConsole } = (await import("jsdom")) as any;
	const dom = new JSDOM('<!DOCTYPE html><html lang="en"><head><title></title></head><body></body></html>', {
		url: "https://www.youtube.com/",
		referrer: "https://www.youtube.com/",
		resources: { userAgent: commonHeaders["User-Agent"] } as any,
		virtualConsole: quietJsdomVirtualConsole(VirtualConsole),
	});
	Object.assign(globalThis, {
		window: dom.window,
		document: dom.window.document,
		location: dom.window.location,
		origin: dom.window.origin,
	});
	try {
		Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator, configurable: true });
	} catch {
		if (!Reflect.has(globalThis, "navigator")) {
			Object.defineProperty(globalThis, "navigator", { value: dom.window.navigator });
		}
	}
}
function getFallbackPoToken() {
	const id = Math.random().toString(36).substring(2, 13);
	const ts = Math.floor(Date.now() / 1000);
	const visitorData = encodeVisitorData(id, ts);
	return {
		po_token: createColdStartToken(id),
		visitor_data: visitorData,
	};
}
// Cold-start (session-bound) token for initial playback, built from a fresh visitor id.
async function installBotGuardInterpreter() {
	await ensureBotGuardDom();
	const challenge = await getChallenge({
		requestKey: YOUTUBE_PO_TOKEN_REQUEST_KEY,
		fetchFunction: fetch as any,
		useYouTubeAPI: true,
	});
	const interpreterJavascript = challenge?.interpreterJavascript?.privateDoNotAccessOrElseSafeScriptWrappedValue;
	if (!challenge || !interpreterJavascript) throw new Error("Could not load BotGuard challenge");
	new Function(interpreterJavascript)();
	bgProgram = challenge.program as string;
	bgGlobalName = challenge.globalName as string;
}
async function refreshBotGuardIntegrity() {
	if (bgRefreshPromise) return bgRefreshPromise;
	bgRefreshPromise = (async () => {
		if (!bgProgram || !bgGlobalName) await installBotGuardInterpreter();
		const botguard = await BotGuardClient.create({
			program: bgProgram as string,
			globalName: bgGlobalName as string,
			globalObject: globalThis,
		});
		const webPoSignalOutput: any[] = [];
		const botguardResponse = await botguard.snapshot({
			webPoSignalOutput,
			contentBinding: bgVisitorData || poTokenCache?.visitor_data ? { c: bgVisitorData || poTokenCache?.visitor_data! } : undefined,
		});
		const integrityTokenResponse = await fetch("https://jnn-pa.googleapis.com/$rpc/google.internal.waa.v1.Waa/GenerateIT", {
			method: "POST",
			headers: {
				"Content-Type": "application/json+protobuf",
				"x-goog-api-key": YOUTUBE_API_KEY,
				"x-user-agent": "grpc-web-javascript/0.1",
			},
			body: JSON.stringify([YOUTUBE_PO_TOKEN_REQUEST_KEY, botguardResponse]),
		});
		const integrityTokenJson = (await integrityTokenResponse.json()) as [string, number, number, string];
		const [integrityToken] = integrityTokenJson;
		if (!integrityToken) throw new Error("BotGuard integrity token unavailable");
	})().finally(() => {
		bgRefreshPromise = null;
	});
	return bgRefreshPromise;
}
export async function initBotGuard() {
	if (bgProgram && bgGlobalName) return;
	if (bgInitPromise) return bgInitPromise;
	bgInitPromise = (async () => {
		await installBotGuardInterpreter();
		await refreshBotGuardIntegrity();
	})().finally(() => {
		bgInitPromise = null;
	});
	return bgInitPromise;
}
// Content-bound token: fresh challenge + full generate (no cached integrity).
export async function generateCbPotFall(videoId: string | undefined, visitorOverride?: string) {
	await ensureBotGuardDom();
	void visitorOverride;
	let program: string | undefined;
	let globalName: string | undefined;
	let interpreterJavascript: string | undefined;
	const cachedChallenge = bgHomepageChallengeCache && Date.now() - bgHomepageChallengeCache.at < 10 * 60 * 1000 ? bgHomepageChallengeCache : null;
	if (cachedChallenge) {
		program = cachedChallenge.program;
		globalName = cachedChallenge.globalName;
		interpreterJavascript = cachedChallenge.interpreterJavascript;
	} else {
		try {
			const pageRes = await fetch("https://www.youtube.com", { headers: { ...commonHeaders } });
			const html = await pageRes.text();
			const ytcfgMatch = /ytcfg\.set\(({.+?})\);/s.exec(html);
			if (ytcfgMatch) {
				try {
					const ytObj = { config_: JSON.parse(ytcfgMatch[1]) };
					const g: any = globalThis as any;
					g.yt = ytObj;
					if (g.window) g.window.yt = ytObj;
				} catch {}
			}
			const attMatch = /window\.ytAtN\(\s*({[\s\S]*?})\)/.exec(html);
			if (attMatch) {
				let bg: any;
				try {
					const parsed: any = parseLooseJSON(attMatch[1]);
					const rObj = typeof parsed?.R === "string" ? JSON.parse(parsed.R) : parsed?.R;
					bg = rObj?.bgChallenge ?? parsed?.R?.bgChallenge;
				} catch {}
				const interpUrl = bg?.interpreterUrl?.privateDoNotAccessOrElseTrustedResourceUrlWrappedValue;
				if (bg?.program && bg?.globalName && interpUrl) {
					program = bg.program;
					globalName = bg.globalName;
					const ir = await fetch(interpUrl.startsWith("//") ? `https:${interpUrl}` : interpUrl, { headers: { ...commonHeaders } });
					interpreterJavascript = await ir.text();
				}
			}
		} catch {}
		if (program && globalName && interpreterJavascript && !cachedChallenge) {
			bgHomepageChallengeCache = { program, globalName, interpreterJavascript, at: Date.now() };
		}
	}
	if (!program || !globalName || !interpreterJavascript) {
		const challenge = await getChallenge({
			requestKey: YOUTUBE_PO_TOKEN_REQUEST_KEY,
			fetchFunction: fetch as any,
			useYouTubeAPI: true,
		});
		program = challenge?.program as string | undefined;
		globalName = challenge?.globalName as string | undefined;
		interpreterJavascript = challenge?.interpreterJavascript?.privateDoNotAccessOrElseSafeScriptWrappedValue;
	}
	if (!program || !globalName || !interpreterJavascript) throw new Error("Could not load BotGuard challenge");
	new Function(interpreterJavascript)();
	const botguard = await BotGuardClient.create({
		program: program as string,
		globalName: globalName as string,
		globalObject: globalThis,
	});
	const webPoSignalOutput: any[] = [];
	const botguardResponse = await botguard.snapshot({
		webPoSignalOutput,
	});
	const integrityTokenResponse = await fetch("https://jnn-pa.googleapis.com/$rpc/google.internal.waa.v1.Waa/GenerateIT", {
		method: "POST",
		headers: {
			"Content-Type": "application/json+protobuf",
			"x-goog-api-key": YOUTUBE_API_KEY,
			"x-user-agent": "grpc-web-javascript/0.1",
		},
		body: JSON.stringify([YOUTUBE_PO_TOKEN_REQUEST_KEY, botguardResponse]),
	});
	const integrityTokenJson = (await integrityTokenResponse.json()) as [string, number, number, string];
	const integrityToken = integrityTokenJson[0];
	const estimatedTtlSecs = integrityTokenJson[1];
	// Caption cache compares against Date.now: store an absolute deadline, not the raw TTL.
	bgIntegrityExp = estimatedTtlSecs ? Date.now() + estimatedTtlSecs * 1000 : Date.now() + CAPTION_POT_TTL_FALLBACK;
	if (!integrityToken) throw new Error("BotGuard integrity token unavailable");
	const minter = await WebPoMinter.create({ integrityToken }, webPoSignalOutput as any);
	const token = await minter.mintAsWebsafeString(videoId as string);
	if (!token) throw new Error("poToken generation produced no token");
	return token;
}
export async function getBotGuardChallenge() {
	await initBotGuard();
	await getYoutubeVisitorKey();
	const visitorData = keyYoutubeVisitor?.visitor_data;
	if (!visitorData) throw new Error("Could not get YouTube visitor data");
	return { visitorData };
}
export async function generateYoutubePoToken() {
	const { visitorData } = await getBotGuardChallenge();
	bgVisitorData = visitorData;
	return {
		po_token: await generateCbPotFall(visitorData),
		visitor_data: visitorData,
	};
}
export async function generatePoTokenForVisitor(visitorData: string): Promise<string> {
	return generateCbPotFall(visitorData, visitorData);
}
async function getYoutubeCaptionPoToken(videoId: string) {
	const cached = getCachedCaptionPot(videoId);
	if (cached) return cached;
	const token = await generateCbPotFall(videoId);
	setCachedCaptionPot(videoId, token);
	return token;
}
export async function getPoToken() {
	if (poTokenCache) return poTokenCache;
	// A startup worker may have pre-minted a token and stashed it here. Adopt it
	// so the main thread never has to run the heavy BotGuard/jsdom path itself.
	const shared = (globalThis as any).__vgjr_po_token as { po_token: string; visitor_data: string } | null | undefined;
	if (shared?.po_token) {
		poTokenCache = shared;
		return poTokenCache;
	}
	if (!poTokenInFlight) {
		poTokenInFlight = (async () => {
			try {
				return await generateYoutubePoToken();
			} catch (e) {
				console.error("Failed to generate YouTube PO token:", e);
				return getFallbackPoToken();
			}
		})().finally(() => {
			poTokenInFlight = null;
		});
	}
	poTokenCache = await poTokenInFlight;
	return poTokenCache;
}
// Prime poTokenCache before building requests or fields are silently omitted; single-flighted.
// Cheap when cached (usual case); only blocks on a BotGuard mint if warmup failed/expired.
export async function ensurePoToken() {
	return await getPoToken();
}
// Warm at startup so the first request skips the BotGuard mint; never rejects, falls back to lazy mint.
export async function warmPoToken() {
	const existing = await getPoToken();
	if (existing?.po_token) console.log("[Botguard] Initialized");
	return existing;
}
function withYoutubePoToken(baseUrl: any, poToken: string) {
	if (!baseUrl) return null;
	const clientVersion = keyYoutubeVisitor?.client_version || "2.20271230";
	const platformType = keyYoutubeVisitor?.platform_type || "X11";
	try {
		const url = new URL(String(baseUrl));
		url.searchParams.set("fmt", "json3");
		url.searchParams.set("potc", "1");
		// Don't pre-encode the token: searchParams serialises it, double-encoding corrupts the pot ("=" -> "%253D").
		url.searchParams.set("pot", poToken);
		url.searchParams.set("xorb", "2");
		url.searchParams.set("xobt", "3");
		url.searchParams.set("xovt", "3");
		url.searchParams.set("cbr", "Firefox");
		url.searchParams.set("cbrver", "153.0");
		url.searchParams.set("c", "WEB");
		url.searchParams.set("cver", clientVersion);
		url.searchParams.set("cplayer", "UNIPLAYER");
		url.searchParams.set("cos", platformType);
		url.searchParams.set("cplatform", "DESKTOP");
		return url.toString();
	} catch {
		const separator = String(baseUrl).includes("?") ? "&" : "?";
		return `${baseUrl}${separator}fmt=json3&potc=1&pot=${encodeURIComponent(poToken)}&xorb=2&xobt=3&xovt=3&cbr=Firefox&cbrver=153.0&c=WEB&cver=${clientVersion}&cplayer=UNIPLAYER&cos=${platformType}&cplatform=DESKTOP`;
	}
}
function getYoutubeChallengeObject(videoId: string, captionPoToken: string) {
	let decodedVisitorData: any = null;
	if (poTokenCache?.visitor_data) {
		try {
			decodedVisitorData = decodeVisitorData(poTokenCache.visitor_data);
		} catch {}
	}

	return {
		visitorData: poTokenCache?.visitor_data ? [poTokenCache.visitor_data, decodedVisitorData?.id || null, decodedVisitorData?.timestamp ? String(decodedVisitorData.timestamp) : null] : null,
		sessionPoToken: poTokenCache?.po_token || null,
		contentPoToken: {
			poToken: captionPoToken,
			targetId: videoId,
		},
	};
}
export { userAgent, userAgent_mobile, discordUserAgent, commonHeaders };
const absHttps = (u: any): any => (typeof u === "string" && PROTO_REL_RE.test(u) ? "https:" + u : u);
export const discordFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
	const waitForGlobalSlot = async () => {
		if (Date.now() >= discordGlobalReqReset) {
			discordGlobalReqCount = 0;
			discordGlobalReqReset = Date.now() + 1000;
		}
		if (discordGlobalReqCount >= 50) {
			await new Promise<void>((resolve) => discordGlobalQueue.push(resolve));
		}
		discordGlobalReqCount++;
	};

	const getBucketKey = (res: Response): string => {
		const bucket = res.headers.get("X-RateLimit-Bucket");
		const scope = res.headers.get("X-RateLimit-Scope");
		if (bucket) return scope === "global" ? `global:${bucket}` : bucket;
		const isGlobal = res.headers.get("X-RateLimit-Global") === "true";
		return isGlobal ? "global" : url;
	};

	const handleBucketHeaders = (res: Response) => {
		const bucketKey = getBucketKey(res);
		const remaining = res.headers.get("X-RateLimit-Remaining");
		const resetAfter = res.headers.get("X-RateLimit-Reset-After");
		const limit = res.headers.get("X-RateLimit-Limit");
		if (remaining !== null && resetAfter !== null) {
			discordRateLimitBuckets.set(bucketKey, {
				limit: limit ? Number(limit) : Infinity,
				remaining: Number(remaining),
				resetAfter: Number(resetAfter),
				resetAt: Date.now() + Number(resetAfter) * 1000,
			});
		}
	};

	const waitForBucket = async (): Promise<void> => {
		const now = Date.now();
		for (const [key, bucket] of discordRateLimitBuckets) {
			if (bucket.remaining <= 0 && now < bucket.resetAt) {
				const waitMs = bucket.resetAt - now;
				await new Promise((resolve) => setTimeout(resolve, waitMs));
			}
			if (now >= bucket.resetAt) discordRateLimitBuckets.delete(key);
		}
	};

	const execute = async (): Promise<Response> => {
		await waitForGlobalSlot();
		await waitForBucket();
		const res = await fetch(url, options);
		handleBucketHeaders(res);

		if (res.status === 429) {
			const retryAfter = res.headers.get("Retry-After");
			const wait = retryAfter ? Number(retryAfter) * 1000 : 1000;
			const bucketKey = getBucketKey(res);
			discordRateLimitBuckets.set(bucketKey, {
				limit: Number(res.headers.get("X-RateLimit-Limit")) || Infinity,
				remaining: 0,
				resetAfter: wait / 1000,
				resetAt: Date.now() + wait,
			});
			await new Promise((resolve) => setTimeout(resolve, wait));
			return await execute();
		}

		return res;
	};

	return await execute();
};
const responseStatus = (response: any): number => response?.status ?? response?.statusCode ?? 0;
const sleepYoutubeRetry = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));
const parseYoutubeJsonResponse = async (response: Response): Promise<any> => {
	const text = await response.text();

	if (response.status === 429 || response.status >= 500) {
		throw new Error(`YouTube responded with status ${response.status}`);
	}

	const contentType = response.headers.get("content-type") ?? "";
	const candidate = text.trimStart();
	if (candidate.startsWith("<") || (!contentType.toLowerCase().includes("json") && !(candidate.startsWith("{") || candidate.startsWith("[")))) {
		throw new Error(`YouTube responded with status ${response.status} and non-JSON content`);
	}

	const data = JSON.parse(text);
	if (data === null || typeof data !== "object") {
		throw new Error("YouTube returned an empty JSON response");
	}
	return data;
};
const parseYoutubeInitialDataResponse = async (response: Response): Promise<any> => {
	const html = await response.text();

	if (response.status === 429 || response.status >= 500) {
		throw new Error(`YouTube responded with status ${response.status}`);
	}

	const data = parseYtInitial(html);
	if (!data || typeof data !== "object") {
		throw new Error(`YouTube responded with status ${response.status} and unusable page data`);
	}
	return data;
};
const parseYoutubeSuggestResponse = async (response: Response): Promise<any> => {
	const raw = (await response.text()).trim();

	if (response.status === 429 || response.status >= 500) {
		throw new Error(`YouTube responded with status ${response.status}`);
	}

	const prefix = "window.google.ac.h(";
	if (!raw.startsWith(prefix) || !raw.endsWith(")")) {
		throw new Error(`YouTube responded with status ${response.status} and non-JSONP content`);
	}

	const data = JSON.parse(raw.slice(prefix.length, -1));
	if (!Array.isArray(data) || !Array.isArray(data[1])) {
		throw new Error("YouTube returned an empty suggestion response");
	}
	return data;
};
async function fetchYoutubeWithRetry<T>(request: () => Promise<Response>, parse: (response: Response) => Promise<T>, label: string): Promise<YoutubeFetchResult<T>> {
	for (let attempt = 0; attempt <= YOUTUBE_JSON_MAX_RETRIES; attempt++) {
		let status = 0;
		try {
			const response = await request();
			status = responseStatus(response);
			if (status !== 403 && status !== 429) {
				return { ok: true, data: await parse(response) };
			}
			throw new Error(`YouTube returned ${status}`);
		} catch (error) {
			if (status !== 403 && status !== 429) {
				console.error(`${label} failed with non-retryable status ${status}`, error);
				return { ok: false };
			}
			if (attempt === YOUTUBE_JSON_MAX_RETRIES) {
				console.error(`${label} failed after ${YOUTUBE_JSON_MAX_RETRIES + 1} attempts`, error);
				return { ok: false };
			}
			console.warn(`${label} attempt ${attempt + 1} failed with ${status}; retrying in ${YOUTUBE_JSON_RETRY_DELAY_MS}ms`, error);
			keyYoutubeVisitor = null;
			await sleepYoutubeRetry(YOUTUBE_JSON_RETRY_DELAY_MS);
		}
	}
	return { ok: false };
}
const mixPanelOwners = (panel: any): any => {
	const runs = panel?.longBylineText?.runs || [];

	// Multiple owners arrive as one run whose endpoint opens a
	// "Collaborators" dialog listing each owner.
	const dialogItems = runs[0]?.navigationEndpoint?.showDialogCommand?.panelLoadingStrategy?.inlineContent?.dialogViewModel?.customContent?.listViewModel?.listItems;
	if (Array.isArray(dialogItems) && dialogItems.length > 0) {
		const owners = dialogItems
			.map((item: any) => {
				const livm = item?.listItemViewModel;
				const name = livm?.title?.content;
				const path = livm?.rendererContext?.commandContext?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || livm?.leadingAccessory?.avatarViewModel?.endpoint?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || livm?.title?.commandRuns?.[0]?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || null;
				return { name, url: path ? (path.startsWith("http") ? path : "https://www.youtube.com" + path) : null };
			})
			.filter((o: any) => o.name);
		if (owners.length > 0) return owners;
	}

	const owners: Array<{ name: string; url: string | null }> = [];
	for (const run of runs) {
		const text = run?.text?.trim();
		if (!text) continue;
		const urlPath = run.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url;
		const browseId = run.navigationEndpoint?.browseEndpoint?.browseId;
		const url = urlPath ? "https://www.youtube.com" + urlPath : browseId ? "https://www.youtube.com/channel/" + browseId : null;
		if (!url) {
			if (/^(&|,|and)$/i.test(text)) continue;
			for (const name of text
				.split(/,\s*|\s+&\s+|\s+and\s+/)
				.map((s: string) => s.trim())
				.filter(Boolean))
				owners.push({ name, url: null });
			continue;
		}
		owners.push({ name: text, url });
	}
	return owners;
};
const mixAltOwners = (lvm: any): any => {
	const lockup = lvm?.metadata?.lockupMetadataViewModel;
	const parts = lockup?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts || [];
	const dav = lockup?.image?.decoratedAvatarViewModel;
	const avatar = dav?.avatar?.avatarViewModel?.image?.sources?.[0]?.url?.replace(/=s\d+.*/, "=s0");

	const owners: Array<{ name: string; avatar?: string }> = [];
	for (const part of parts) {
		const rawText = part?.text?.content?.trim();
		if (!rawText || /^(&|,|and)$/i.test(rawText)) continue;
		const text = rawText.replace(/^(and|&)\s+/i, "");
		const names = text
			.split(/,\s*|\s+&\s+|\s+and\s+/)
			.map((s: string) => s.trim().replace(/^(and|&)\s+/i, ""))
			.filter((n: string) => n && !/^\d+\s+more$/i.test(n));
		for (const name of names) owners.push({ name });
	}
	if (owners.length === 1) owners[0].avatar = avatar;
	return owners;
};
const fetchYoutubeMixInitialData = async (videoId: string, playlistId: string): Promise<any | null> => {
	if (!videoId || !playlistId) return null;

	// InnerTube `next` (WEB client) returns the same twoColumnWatchNextResults
	// shape as the watch-page ytInitialData, as JSON — far cheaper than scraping
	// a watch-page HTML document per track (those throttled to 30s+ each when
	// fanned out over a full search result set).
	let nextBlocked = false;
	for (let attempt = 0; attempt < 2; attempt++) {
		try {
			const [poToken] = await Promise.all([ensurePoToken(), getYoutubeVisitorKey()]);
			const response = await fetch("https://www.youtube.com/youtubei/v1/next?prettyPrint=false&fields=contents.twoColumnWatchNextResults.playlist.playlist(title,playlistShareUrl,contents(playlistPanelVideoRenderer(videoId,title(simpleText),lengthText(simpleText),longBylineText(runs(text,navigationEndpoint)),navigationEndpoint))),contents.twoColumnWatchNextResults.secondaryResults.secondaryResults.results(lockupViewModel(contentId,rendererContext,metadata))", {
				headers: {
					...commonHeaders,
					"Content-Type": "application/json",
					...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
				},
				body: JSON.stringify({
					videoId,
					playlistId,
					context: {
						client: {
							clientName: "WEB",
							clientVersion: keyYoutubeVisitor?.client_version || "2.20271230",
							hl: "en",
							gl: "US",
							...(poToken?.visitor_data ? { visitorData: poToken.visitor_data } : {}),
						},
					},
					...(poToken?.po_token ? { serviceIntegrityDimensions: { poToken: poToken.po_token } } : {}),
				}),
				method: "POST",
				signal: AbortSignal.timeout(15_000),
			});

			if (response.status === 403 || response.status === 429) {
				if (attempt === 0) {
					keyYoutubeVisitor = null;
					await sleepYoutubeRetry(YOUTUBE_JSON_RETRY_DELAY_MS);
					continue;
				}
				nextBlocked = true;
				break;
			}
			if (response.status !== 200) return null;

			const data = JSON.parse(await response.text());
			if (!data || typeof data !== "object" || !data?.contents?.twoColumnWatchNextResults) return null;

			// Normalize the `next` secondary shape (flat lockup items) to the
			// watch-page shape (results[0].itemSectionRenderer.contents) both
			// mix mappers already consume.
			const secondary = data.contents.twoColumnWatchNextResults?.secondaryResults?.secondaryResults;
			if (Array.isArray(secondary?.results) && secondary.results.length > 0 && !secondary.results[0]?.itemSectionRenderer) {
				secondary.results = [{ itemSectionRenderer: { contents: secondary.results } }];
			}
			return data;
		} catch {
			return null;
		}
	}

	// Fallback: scrape the watch page (previous transport) when `next`
	// exhausts its retries on 403/429.
	if (!nextBlocked) return null;
	try {
		await getYoutubeVisitorKey();
		const response = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&list=${encodeURIComponent(playlistId)}`, {
			headers: {
				...commonHeaders,
				...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
			},
			signal: AbortSignal.timeout(60_000),
		});
		if (response.status !== 200) return null;
		const data = parseYtInitial(await response.text());
		if (data && typeof data === "object") return data;
		return null;
	} catch {
		return null;
	}
};
const responseText = async (response: any): Promise<string> => {
	if (!response) return "";
	if (typeof response.text === "function") return await response.text();
	if (typeof response.text === "string") return response.text;
	return "";
};
export const getQuery = (c: Context, key: string) => {
	const val = c.req.query(key);
	if (val === undefined) return undefined;
	if (val === "null") return null;
	return val;
};
export const getToken = (c: Context) => {
	try {
		const token = c.req.query("token");
		if (!token) return null;
		const checktoken = Number.isInteger(parseInt(atob(token.split(".")[0])));
		return checktoken ? token : null;
	} catch {
		return null;
	}
};
const parseAbbreviatedNumber = (str: string | null | undefined): number | null => {
	if (!str) return null;
	const cleanStr = str
		.replace(/,/g, "")
		.replace(/subscribers|videos|video|views|view|watching/gi, "")
		.trim();
	const match = /^(\d+\.?\d*)([KMB]?)$/i.exec(cleanStr);
	if (!match) {
		const n = parseFloat(cleanStr);
		return isNaN(n) ? null : Math.floor(n);
	}

	let num = parseFloat(match[1]!);
	switch (match[2]!.toUpperCase()) {
		case "K":
			num *= 1000;
			break;
		case "M":
			num *= 1000000;
			break;
		case "B":
			num *= 1000000000;
			break;
	}
	return Math.floor(num);
};
const formatAbbreviatedNumber = (num: number | string | null | undefined): string => {
	if (num === null || num === undefined) return "0";
	const n = typeof num === "string" ? parseFloat(num) : num;
	if (isNaN(n)) return "0";

	if (n >= 1000000000) return (n / 1000000000).toFixed(1).replace(/\.0$/, "") + "B";
	if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
	if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
	return n.toString();
};
export const parseYtInitial = (html: any) => {
	try {
		if (typeof html !== "string") return null;
		const m = YT_INITIAL_RE.exec(html);
		if (!m) return null;
		const jsonStr = extractBalancedJsObjectAt(html, m.index + m[0].length - 1);
		if (!jsonStr) return null;
		return JSON.parse(jsonStr);
	} catch (e) {
		console.error(e);
		return null;
	}
};
// Extracts a string-aware balanced {...} at bracePos; null when absent.
const extractBalancedJsObjectAt = (html: string, bracePos: number): string | null => {
	if (html[bracePos] !== "{") return null;
	let depth = 0;
	let quote: string | null = null;
	let escaped = false;
	for (let i = bracePos; i < html.length; i++) {
		const ch = html[i];
		if (quote) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === quote) quote = null;
			continue;
		}
		if (ch === '"' || ch === "'" || ch === "`") quote = ch;
		else if (ch === "{") depth++;
		else if (ch === "}") {
			depth--;
			if (depth === 0) return html.substring(bracePos, i + 1);
		}
	}
	return null;
};
// Parses SvelteKit's unquoted-key object literals: unknown identifiers -> null, duplicate keys last-wins.
const parseLooseJsValue = (input: string): any => {
	let pos = 0;
	const skipWs = () => {
		while (pos < input.length && /\s/.test(input[pos]!)) pos++;
	};
	const parseString = (): string => {
		const quote = input[pos++]!;
		let out = "";
		while (pos < input.length) {
			const ch = input[pos++]!;
			if (ch === "\\") {
				const esc = input[pos++]!;
				if (esc === "n") out += "\n";
				else if (esc === "t") out += "\t";
				else if (esc === "r") out += "\r";
				else if (esc === "u") {
					out += String.fromCharCode(parseInt(input.substr(pos, 4), 16));
					pos += 4;
				} else out += esc;
				continue;
			}
			if (ch === quote) break;
			out += ch;
		}
		return out;
	};
	const parseValue = (): any => {
		skipWs();
		const ch = input[pos];
		if (ch === "{") {
			pos++;
			const obj: Record<string, any> = {};
			skipWs();
			if (input[pos] === "}") {
				pos++;
				return obj;
			}
			while (true) {
				skipWs();
				let key: string;
				if (input[pos] === '"' || input[pos] === "'" || input[pos] === "`") key = parseString();
				else {
					const match = /^[A-Za-z_$][\w$]*/.exec(input.slice(pos));
					if (!match) throw new Error("Invalid object key");
					key = match[0];
					pos += key.length;
				}
				skipWs();
				if (input[pos] !== ":") throw new Error("Expected colon");
				pos++;
				obj[key] = parseValue();
				skipWs();
				if (input[pos] === ",") {
					pos++;
					continue;
				}
				if (input[pos] === "}") {
					pos++;
					break;
				}
				throw new Error(`Expected comma or closing brace at ${pos}: ${JSON.stringify(input.slice(pos, pos + 60))}`);
			}
			return obj;
		}
		if (ch === "[") {
			pos++;
			const arr: any[] = [];
			skipWs();
			if (input[pos] === "]") {
				pos++;
				return arr;
			}
			while (true) {
				arr.push(parseValue());
				skipWs();
				if (input[pos] === ",") {
					pos++;
					continue;
				}
				if (input[pos] === "]") {
					pos++;
					break;
				}
				throw new Error(`Expected comma or closing bracket at ${pos}: ${JSON.stringify(input.slice(pos, pos + 60))}`);
			}
			return arr;
		}
		if (ch === '"' || ch === "'" || ch === "`") return parseString();
		const rest = input.slice(pos);
		if (/^void\b/.test(rest)) {
			pos += 4;
			parseValue();
			return undefined;
		}
		const num = /^-?(?:0[xX][0-9a-fA-F]+|\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)n?\b/.exec(rest);
		if (num) {
			pos += num[0].length;
			return Number(num[0].replace(/n$/, ""));
		}
		const lit = /^(?:true|false|null|undefined)\b/.exec(rest);
		if (lit) {
			pos += lit[0].length;
			const w = lit[0];
			return w === "true" ? true : w === "false" ? false : w === "null" ? null : undefined;
		}
		const ident = /^[A-Za-z_$][\w$]*/.exec(rest);
		if (ident) {
			pos += ident[0].length;
			return null;
		}
		throw new Error(`Unexpected token at ${pos}: ${JSON.stringify(rest.slice(0, 60))}`);
	};
	const value = parseValue();
	skipWs();
	if (pos !== input.length) throw new Error("Trailing characters");
	return value;
};
// Shared Next.js Flight (RSC) parsing for profile pages that ship data in
// self.__next_f.push([1, "..."]) chunks. extractFlightPushContents isolates
// each decoded push payload in order; flightJsonRows additionally parses
// "key:{...}" lines into objects, skipping malformed rows.
const extractFlightPushContents = (html: string): string[] => {
	const contents: string[] = [];
	const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
	for (const m of html.matchAll(re)) {
		try {
			contents.push(JSON.parse(m[1]));
		} catch {}
	}
	return contents;
};
const flightJsonRows = function* (html: string, keep?: (line: string, json: string) => boolean): Generator<any> {
	for (const content of extractFlightPushContents(html)) {
		for (const line of content.split("\n")) {
			if (!line.trim()) continue;
			const colonIdx = line.indexOf(":");
			if (colonIdx === -1) continue;
			const jsonPart = line.substring(colonIdx + 1);
			if (keep && !keep(line, jsonPart)) continue;
			try {
				yield JSON.parse(jsonPart);
			} catch {}
		}
	}
};
// Walk every object/array node in a parsed Flight value (pre-order).
const walkFlight = (node: any, visit: (obj: any) => void): void => {
	if (!node || typeof node !== "object") return;
	visit(node);
	if (Array.isArray(node)) {
		node.forEach((item: any) => walkFlight(item, visit));
	} else {
		Object.values(node).forEach((value: any) => walkFlight(value, visit));
	}
};
const findFlightObject = (node: any, predicate: (obj: any) => boolean): any => {
	if (!node || typeof node !== "object") return null;
	if (predicate(node)) return node;

	if (Array.isArray(node)) {
		for (const item of node) {
			const result = findFlightObject(item, predicate);
			if (result) return result;
		}
	} else {
		for (const key in node) {
			const result = findFlightObject(node[key], predicate);
			if (result) return result;
		}
	}
	return null;
};
// Extract the text after an embedded-<script> marker, up to the first </script>.
const extractScriptTextAfter = (html: string, marker: string): string | undefined => html.split(marker)[1]?.split("</script>")[0];
const parseScriptJsonAfter = (html: string, marker: string): any => JSON.parse(extractScriptTextAfter(html, marker) as string);
// Guns.lol profile payload signature inside Next.js Flight rows.
const isGunsProfileData = (data: any): boolean => {
	return !!data && typeof data === "object" && !Array.isArray(data) && !!data.config && typeof data.config === "object" && (typeof data.username === "string" || typeof data._id === "string" || typeof data.account_created === "number");
};
const collectGunsFlightData = (node: any, out: any[]): void => {
	if (!node || typeof node !== "object") return;
	if (Array.isArray(node)) {
		for (const item of node) collectGunsFlightData(item, out);
		return;
	}
	const data = (node as Record<string, any>).data;
	if (data && typeof data === "object" && !Array.isArray(data) && isGunsProfileData(data)) {
		out.push(data);
		return;
	}
	for (const value of Object.values(node)) collectGunsFlightData(value, out);
};
const magnificPace = async (): Promise<void> => {
	let release!: () => void;
	const prev = magnificGate;
	magnificGate = new Promise<void>((r) => {
		release = r;
	});
	await prev;
	try {
		const wait = MAGNIFIC_MIN_GAP_MS - (Date.now() - magnificLastHit);
		if (wait > 0) await new Promise((r) => setTimeout(r, wait));
	} finally {
		magnificLastHit = Date.now();
		release();
	}
};
const refreshMagnificKey = (): Promise<{
	buildId: string;
	cookies: string;
} | null> => {
	if (!magnificKeyInflight) {
		magnificKeyInflight = magnificKey().finally(() => {
			magnificKeyInflight = null;
		});
	}
	return magnificKeyInflight;
};
const setTiktokWafCookie = (solved: string) => {
	if (tiktokWafCookie && tiktokSessionKeys.cookie?.includes(tiktokWafCookie)) {
		tiktokSessionKeys.cookie = tiktokSessionKeys.cookie.replace(tiktokWafCookie, "");
	}
	tiktokWafCookie = solved;
	tiktokSessionKeys.cookie = (tiktokSessionKeys.cookie || "") + solved;
};
const flickrCloakSession = (): any => {
	if (!flickrCloakSessionRef) {
		flickrCloakSessionRef = new HttpcloakSession({
			preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
			httpVersion: "h2",
			timeout: 30,
		});
	}
	return flickrCloakSessionRef;
};
const primeFlickrCookies = async (force = false): Promise<string> => {
	if (flickrCookieJar && !force) return flickrCookieJar;
	const seedJar = (jar: Record<string, string>): boolean => {
		const session: any = flickrCloakSession();
		for (const [name, value] of Object.entries(jar)) {
			try {
				session.setCookie(name, value, {
					domain: ".flickr.com",
					path: "/",
					secure: true,
					sameSite: "Lax",
				});
			} catch {}
		}
		return Object.keys(jar).length > 0;
	};
	const jarFromCookieString = (cookieString: string): Record<string, string> => {
		const jar: Record<string, string> = {};
		for (const part of cookieString.split("; ")) {
			const at = part.indexOf("=");
			if (at > 0) jar[part.slice(0, at)] = part.slice(at + 1);
		}
		return jar;
	};
	// flickrKey() already scraped flickr.com for the api key and stashed
	// its cookies - seed the session from those first, no extra fetch.
	if (!force && flickrCookies) {
		const jar = jarFromCookieString(flickrCookies);
		if (seedJar(jar)) {
			flickrCookieJar = flickrCookies;
			return flickrCookieJar;
		}
	}
	try {
		const res: any = await flickrCloakSession().get("https://flickr.com/photos/", { headers: { Accept: "text/html" } });
		const jar: Record<string, string> = {};
		for (const c of res?.cookies || []) {
			if (c?.name) jar[c.name] = String(c.value ?? "");
		}
		if (!Object.keys(jar).length) {
			const raw = res?.headers?.["set-cookie"] || res?.headers?.["Set-Cookie"];
			Object.assign(jar, jarFromCookieString(normalizeCookies(Array.isArray(raw) ? raw : raw ? [raw] : [])));
		}
		if (seedJar(jar))
			flickrCookieJar = Object.entries(jar)
				.map(([k, v]) => `${k}=${v}`)
				.join("; ");
	} catch {}
	return flickrCookieJar;
};
// api.flickr.com intermittently answers 502 (text/html error page) on fresh
// TLS handshakes and recovers on retry; the pooled cloak session also
// reuses connections across the search/getInfo/getSizes calls.
const flickrApiGet = async (url: string): Promise<{ status: number; json: any | null; text: string }> => {
	let lastStatus = 0;
	let lastText = "";
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const cookie = await primeFlickrCookies(attempt === 1);
			const res: any = await flickrCloakSession().get(url, {
				headers: {
					Accept: "application/json",
					...(cookie ? { Cookie: cookie } : {}),
				},
			});
			const status = Number(res?.statusCode ?? res?.status ?? 0);
			const text = String(res?.text ?? "");
			lastStatus = status;
			lastText = text;
			const ct = String(res?.headers?.["content-type"] || res?.headers?.["Content-Type"] || "");
			if (status === 403) return { status, json: null, text };
			if (status === 200 && !ct.includes("text/html") && !text.trimStart().startsWith("<")) {
				try {
					return { status, json: JSON.parse(text), text };
				} catch {}
			}
			if (attempt < 2) await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
		} catch (e) {
			if (attempt === 2) throw e;
			await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
		}
	}
	return { status: lastStatus, json: null, text: lastText };
};
export const Flickr = async function Flickr(que: string, refresh_auth?: boolean, limit_number: number = 10, opts?: { sort?: string; safe?: string }): Promise<any> {
	if (!que) return null;

	if (refresh_auth || !keyflickr) {
		keyflickr = await flickrKey();
	}

	try {
		const sortParam = opts?.sort ? `&sort=${encodeURIComponent(opts.sort)}` : "";
		const safeParam = opts?.safe ? `&safe_search=${encodeURIComponent(opts.safe)}` : "";
		const searchRes = await flickrApiGet(`https://api.flickr.com/services/rest/?method=flickr.photos.search&api_key=${keyflickr}&format=json&nojsoncallback=1&tags=${encodeURIComponent(que)}&per_page=${limit_number}${sortParam}${safeParam}`);

		if (searchRes.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if (searchRes.status === 401 && !refresh_auth) {
			return await Flickr(que, true, limit_number, opts);
		}

		if (!searchRes.json) {
			return { error: `Flickr request failed (${searchRes.status})` };
		}

		const pes = searchRes.json;

		if (!pes?.photos?.photo?.[0]) {
			return { data: null };
		}

		const listids: string[] = pes.photos.photo.map((a: any) => a.id);

		const [infoRes, sizesResults] = await Promise.all([
			flickrApiGet(`https://api.flickr.com/services/rest/?method=flickr.photos.getInfo&photo_ids=${listids}&api_key=${keyflickr}&format=json&nojsoncallback=1`),
			Promise.all(
				listids.map((id) =>
					flickrApiGet(`https://api.flickr.com/services/rest/?method=flickr.photos.getSizes&photo_id=${id}&api_key=${keyflickr}&format=json&nojsoncallback=1`)
						.then((r) => ({ id, sizes: r.json?.sizes?.size ?? [] }))
						.catch(() => ({ id, sizes: [] as any[] })),
				),
			),
		]);

		if (infoRes.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if (!infoRes.json) {
			return { error: `Flickr request failed (${infoRes.status})` };
		}

		const pes2 = infoRes.json;

		if (!pes2?.photos?.photo) {
			return { data: null };
		}

		const sizesMap: Record<string, any[]> = {};
		for (const { id, sizes } of sizesResults) {
			sizesMap[id] = sizes;
		}

		const pulpes: any = pes2.photos.photo.map((a: any) => {
			const sizes: any[] = sizesMap[a.id] ?? [];
			const original = sizes.find((s: any) => s.label === "Original");

			const sizeMap = Object.fromEntries(
				sizes.map((s: any) => [
					s.label,
					{
						url: s.source,
						width: Number(s.width),
						height: Number(s.height),
					},
				]),
			);

			const highest = sizes.length > 0 ? (original && sizes.length > 1 ? sizes[sizes.length - 2] : sizes[sizes.length - 1]) : null;

			const originalUrl = original?.source ?? (a.originalsecret && a.originalformat ? `https://live.staticflickr.com/${a.server}/${a.id}_${a.originalsecret}_o.${a.originalformat}` : null);

			return {
				...a,
				media: {
					type: a.media,
					canDownload: originalUrl != null,
					sizes: sizeMap,
					preview: sizeMap["Large"]?.url ?? sizeMap["Medium 800"]?.url ?? null,
					highest: highest?.source ?? null,
					original: originalUrl,
					width: original ? Number(original.width) : a.originalwidth ? Number(a.originalwidth) : highest ? Number(highest.width) : 0,
					height: original ? Number(original.height) : a.originalheight ? Number(a.originalheight) : highest ? Number(highest.height) : 0,
				},
			};
		});

		return { data: pulpes };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const YTVideo = async function YTVideo(que: string, deepSearch: boolean = false) {
	if (!que) return null;
	try {
		await ensurePoToken();
		const runSearch = async (sortParams?: string) => {
			const jsonResult = await fetchYoutubeWithRetry(
				async () => {
					await getYoutubeVisitorKey();
					const bodyload = JSON.stringify({
						query: que,
						...(sortParams ? { params: sortParams } : {}),
						context: {
							client: {
								clientName: "WEB",
								clientVersion: "2.20271230",
								hl: "en",
								gl: "US",
								...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
							},
						},
						...(poTokenCache?.po_token
							? {
									serviceIntegrityDimensions: {
										poToken: poTokenCache.po_token,
									},
								}
							: {}),
					});

					return await fetch("https://m.youtube.com/youtubei/v1/search?prettyPrint=false&fields=contents.twoColumnSearchResultsRenderer.primaryContents.sectionListRenderer.contents.itemSectionRenderer.contents", {
						headers: {
							...commonHeaders,
							"content-type": "application/json",
							...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
						},
						body: bodyload,
						method: "POST",
					});
				},
				parseYoutubeJsonResponse,
				"YTVideo",
			);

			if (!jsonResult.ok) {
				return { result: { error: "Rate-limited" } };
			}

			const res: any = jsonResult.data;

			const sectionContents = res?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents || [];
			const inrtubeContents = sectionContents.flatMap((sec: any) => sec?.itemSectionRenderer?.contents || []);
			const queryId: any = inrtubeContents?.find((m: any) => !!m.videoRenderer?.searchVideoResultEntityKey)?.videoRenderer?.searchVideoResultEntityKey;

			const videoItems = inrtubeContents.flatMap((item: any) => {
				if (item.shelfRenderer?.content?.verticalListRenderer?.items) {
					return item.shelfRenderer.content.verticalListRenderer.items;
				}
				if (item.shelfRenderer?.content?.horizontalListRenderer?.items) {
					return item.shelfRenderer.content.horizontalListRenderer.items;
				}
				return item;
			});

			const mappedTasks = videoItems.map(async (item: any) => {
				const a = item.videoRenderer;
				if (!a) return null;
				const checkmix = a?.navigationEndpoint?.watchEndpoint?.playlistId;
				let mixData: any = null;

				if (checkmix && deepSearch) {
					try {
						const rlkres = await fetchYoutubeMixInitialData(a.videoId, checkmix);
						if (!rlkres) console.warn(`YTVideo mix skipped for ${a.videoId}: unusable page data`);

						if (rlkres) {
							const kkmvytmx = rlkres?.contents?.twoColumnWatchNextResults?.playlist?.playlist;
							if (kkmvytmx) {
								const kkmvytfd = rlkres?.contents?.twoColumnWatchNextResults?.secondaryResults?.secondaryResults?.results?.[0]?.itemSectionRenderer?.contents;
								let getmgcf: any = null;
								try {
									getmgcf = new URL(kkmvytmx.playlistShareUrl);
									getmgcf = getmgcf.searchParams.get("list");
								} catch {}
								mixData = {
									playlistId: getmgcf,
									title: kkmvytmx.title,
									shareUrl: kkmvytmx.playlistShareUrl,
									data:
										kkmvytmx.contents?.map((c: any) => ({
											videoId: c.playlistPanelVideoRenderer?.videoId,
											url: "https://www.youtube.com/watch?v=" + c.playlistPanelVideoRenderer?.videoId,
											altUrl: "https://www.youtube.com" + c.playlistPanelVideoRenderer?.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url,
											title: c.playlistPanelVideoRenderer?.title?.simpleText,
											duration: c.playlistPanelVideoRenderer?.lengthText?.simpleText,
											thumbnail: "https://i.ytimg.com/vi/" + c.playlistPanelVideoRenderer?.videoId + "/hq720.jpg",
											owners: mixPanelOwners(c.playlistPanelVideoRenderer),
										})) || [],
									altData:
										kkmvytfd
											?.filter((c: any) => c.lockupViewModel)
											?.map((c: any) => {
												const lvm = c.lockupViewModel;
												const nUrl = lvm?.rendererContext?.commandContext?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || "";
												const rId = nUrl.includes("v=") ? nUrl.split("v=")[1].split("&")[0] : lvm?.contentId;
												return {
													videoId: rId,
													url: "https://www.youtube.com/watch?v=" + rId,
													altUrl: "https://www.youtube.com" + nUrl,
													title: lvm?.metadata?.lockupMetadataViewModel?.title?.content,
													thumbnail: "https://i.ytimg.com/vi/" + rId + "/hq720.jpg",
													owners: mixAltOwners(lvm),
												};
											}) || [],
								};
							}
						}
					} catch (e) {
						console.error("Mix fetch error:", e);
					}
				}

				try {
					const chnl = a.longBylineText?.runs?.[0];
					const chnl2 = chnl?.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url;
					const fom = {
						type: "videoRenderer",
						videoId: a.videoId,
						url: "https://www.youtube.com/watch?v=" + a.videoId,
						altUrl: "https://www.youtube.com" + a.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url,
						thumbnail: "https://i.ytimg.com/vi/" + a.videoId + "/maxresdefault.jpg",
						movingThumbnail: a.richThumbnail?.movingThumbnailRenderer?.movingThumbnailDetails?.thumbnails?.[0]?.url || null,
						previewThumbnail: a?.expandableMetadata?.expandableMetadataRenderer?.expandedContent?.horizontalCardListRenderer?.cards?.[0]?.macroMarkersListItemRenderer?.thumbnail?.thumbnails?.[0]?.url || (SHORTS_URL_RE.test(a.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || "") ? "https://i.ytimg.com/vi/" + a.videoId + "/oardefault.jpg" : null),
						title: a.untranslatedTitle?.runs?.[0]?.text || a.title?.runs?.[0]?.text,
						description: a.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((b: any) => b.text)?.join("") || "",
						owners: {
							name: a.ownerText?.runs?.[0]?.text,
							url:
								(chnl2
									? ["https://www.youtube.com" + chnl2]
									: chnl?.navigationEndpoint?.showDialogCommand?.panelLoadingStrategy?.inlineContent?.dialogViewModel?.customContent?.listViewModel?.listItems
											?.map((d: any) => {
												const u = d.listItemViewModel?.rendererContext?.commandContext?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || d.listItemViewModel?.leadingAccessory?.avatarViewModel?.endpoint?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || d.listItemViewModel?.title?.commandRuns?.[0]?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url;
												return u ? "https://www.youtube.com" + u : null;
											})
											.filter(Boolean)) || [],
							avatar: (a.avatar?.avatarStackViewModel?.avatars?.map((e: any) => e?.avatarViewModel?.image?.sources?.[0]?.url) || [a.channelThumbnailSupportedRenderers?.channelThumbnailWithLinkRenderer?.thumbnail?.thumbnails?.[0]?.url]?.map((k: any) => k))?.map((k: any) => k?.replace(/=s\d+.*/, "=s0")),
						},
						timeChapters:
							a?.expandableMetadata?.expandableMetadataRenderer?.expandedContent?.horizontalCardListRenderer?.cards?.map((k: any) => ({
								text: k?.macroMarkersListItemRenderer?.untranslatedTitle?.runs?.[0]?.text || k?.macroMarkersListItemRenderer?.title?.runs?.[0]?.text,
								time: k?.macroMarkersListItemRenderer?.timeDescription?.runs?.[0]?.text,
								thumbnail: k?.macroMarkersListItemRenderer?.thumbnail?.thumbnails?.[0]?.url,
								isHighlighted: k?.macroMarkersListItemRenderer?.isHighlighted,
								url: "https://www.youtube.com/" + k?.macroMarkersListItemRenderer?.onTap?.commandMetadata?.webCommandMetadata?.url,
							})) || null,
						isLive: a?.badges?.some((bad: any) => bad?.metadataBadgeRenderer?.icon?.iconType === "LIVE") || false,
						verified: /CHECK_CIRCLE|VERIFIED/.test(JSON.stringify(a?.badges || "") + JSON.stringify(a?.ownerText || "") + JSON.stringify(a?.longBylineText || "")),
						isATV: ((a.detailedMetadataSnippets?.[0]?.snippetText?.runs?.map((b: any) => b.text).join("") || "")?.startsWith("Provided to YouTube by ") && a.thumbnailOverlays?.[0]?.thumbnailOverlayTimeStatusRenderer?.icon?.iconType === "MUSIC") || false,
						isMix: !!a?.navigationEndpoint?.watchEndpoint?.playlistId,
						isShorts: SHORTS_URL_RE.test(a.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || ""),
						mixPlaylist: mixData,
						viewCount: parseAbbreviatedNumber(a?.viewCountText?.simpleText?.split(" ")?.[0] || a.viewCountText?.runs?.[0]?.text),
						duration: a.lengthText?.simpleText || a.lengthText?.runs?.[0]?.text || null,
					};
					return fom;
				} catch (err) {
					console.error("Error parsing YouTube Video item:", err);
					return null;
				}
			});

			const alk = (await Promise.all(mappedTasks)).filter(Boolean);

			const mappedTasks2 = inrtubeContents.map((item: any) => {
				const a = item.gridShelfViewModel;
				if (!a) return null;
				return a.contents.map((e: any) => ({
					type: "shortsGrid",
					videoId: e?.shortsLockupViewModel?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId,
					url: "https://www.youtube.com/watch?v=" + e?.shortsLockupViewModel?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId,
					altUrl: "https://www.youtube.com" + e?.shortsLockupViewModel?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url,
					thumbnail: "https://i.ytimg.com/vi/" + e?.shortsLockupViewModel?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId + "/maxresdefault.jpg",
					movingThumbnail: null,
					previewThumbnail: "https://i.ytimg.com/vi/" + e?.shortsLockupViewModel?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId + "/oardefault.jpg",
					title: e?.shortsLockupViewModel?.overlayMetadata?.primaryText?.content || null,
					description: "",
					owners: {},
					timeChapters: null,
					isLive: false,
					verified: false,
					isATV: false,
					isMix: false,
					isShorts: true,
					mixPlaylist: null,
					viewCount: parseAbbreviatedNumber(e?.shortsLockupViewModel?.overlayMetadata?.secondaryText?.content?.split(" ")?.[0]),
					duration: null,
				}));
			});
			const finalTask2 = mappedTasks2.filter(Boolean).flat();

			if (alk.length === 0) {
				return {
					result: {
						error: "This search may be inappropriate, Youtube asking to sign-in",
					},
					alkCount: 0,
					shortsCount: finalTask2.length,
				};
			}

			return {
				result: { searchParams: queryId, data: alk?.concat(finalTask2) },
				alkCount: alk.length,
				shortsCount: finalTask2.length,
			};
		};

		const first = await runSearch();
		if (first.result?.error === "Rate-limited") return first.result;
		if ((first.alkCount ?? 0) > 0 || (first.shortsCount ?? 0) > 0) return first.result;
		const retried = await runSearch("CAM%3D");
		if (retried.result?.error === "Rate-limited") return retried.result;
		if ((retried.alkCount ?? 0) > 0) return retried.result;
		return first.result;
	} catch (e) {
		if (e instanceof Error && e.message === "Rate-limited") {
			return { error: "Rate-limited" };
		}
		console.error(e);
		return null;
	}
};
export const YTMusic = async function YTMusic(que: string, deepSearch: boolean = false) {
	if (!que) return null;
	try {
		const videoIdFromPlaylist = (playlistId: string | undefined | null) => {
			if (!playlistId) return null;
			return playlistId.match(/^RDAMVM([A-Za-z0-9_-]{11})/)?.[1] || playlistId.match(/^RD(?:AM)?([A-Za-z0-9_-]{11})/)?.[1] || null;
		};
		await ensurePoToken();
		const jsonResult = await fetchYoutubeWithRetry(
			async () => {
				await getYoutubeVisitorKey();
				const bodyload = JSON.stringify({
					query: que,
					params: "EgWKAQIIAWoQEAMQBBAJEAoQBRAREBAQFQ%3D%3D",
					context: {
						client: {
							clientName: "WEB_REMIX",
							clientVersion: "1.20271230",
							hl: "en",
							gl: "US",
							...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
						},
					},
					...(poTokenCache?.po_token ? { serviceIntegrityDimensions: { poToken: poTokenCache.po_token } } : {}),
				});
				return await fetch("https://m.youtube.com/youtubei/v1/search?prettyPrint=false&fields=contents", {
					headers: {
						...commonHeaders,
						"Content-Type": "application/json",
						...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
					},
					body: bodyload,
					method: "POST",
				});
			},
			parseYoutubeJsonResponse,
			"YTMusic",
		);

		if (!jsonResult.ok) {
			return { error: "Rate-limited" };
		}

		const res: any = jsonResult.data;

		if (!res?.contents?.tabbedSearchResultsRenderer) {
			return {
				error: "YouTube Music is not available in your area",
			};
		}

		const sectionContents = res?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
		const musicShelf = sectionContents.find((c: any) => c.musicShelfRenderer)?.musicShelfRenderer;
		const innerTubeResults = musicShelf?.contents || [];

		const mappedTasks = innerTubeResults.map(async (item: any) => {
			const a = item.musicResponsiveListItemRenderer;
			if (!a) return null;

			try {
				const flexColumn1 = a.flexColumns?.[1]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
				const flexColumn0 = a.flexColumns?.[0]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];
				const flexColumn2 = a.flexColumns?.[2]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs || [];

				const artistRuns = flexColumn1.filter((r: any) => MUSIC_ARTIST_PAGE_RE.test(r?.navigationEndpoint?.browseEndpoint?.browseEndpointContextSupportedConfigs?.browseEndpointContextMusicConfig?.pageType || ""));

				const artistRunsFallback = artistRuns.length > 0 ? artistRuns : flexColumn1.filter((r: any) => r?.navigationEndpoint?.browseEndpoint?.browseId && !MPRE_ID_RE.test(r?.navigationEndpoint?.browseEndpoint?.browseId || ""));

				const artistRunsFinal =
					artistRunsFallback.length > 0
						? artistRunsFallback
						: (() => {
								const plainRun = flexColumn1[0];
								if (!plainRun?.text || plainRun.navigationEndpoint) return [];
								return plainRun.text
									.replace(/,\s*&\s*/g, " & ")
									.split(/,\s*|\s+&\s+|\s+and\s+/)
									.map((name: string) => name.trim())
									.filter(Boolean)
									.map((name: string) => ({
										text: name,
										navigationEndpoint: null,
									}));
							})();

				const albumRun = flexColumn1.find((r: any) => MPRE_ID_RE.test(r?.navigationEndpoint?.browseEndpoint?.browseId || ""));
				const durationRun = flexColumn1.filter((r: any) => r?.text?.includes(":")).pop() || flexColumn1[flexColumn1.length - 1];

				const musch = a.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails?.[0]?.url?.replace(/=w\d+.*/, "=s0");
				const menuWatchEndpoint = a.menu?.menuRenderer?.items?.find((e: any) => e.menuNavigationItemRenderer?.navigationEndpoint?.watchEndpoint)?.menuNavigationItemRenderer?.navigationEndpoint?.watchEndpoint;
				const titleWatchEndpoint = flexColumn0[0]?.navigationEndpoint?.watchEndpoint;
				const itemWatchEndpoint = a.navigationEndpoint?.watchEndpoint;
				const muspl = menuWatchEndpoint?.playlistId || titleWatchEndpoint?.playlistId || itemWatchEndpoint?.playlistId;
				const videoId = a.playlistItemData?.videoId || titleWatchEndpoint?.videoId || itemWatchEndpoint?.videoId || menuWatchEndpoint?.videoId || videoIdFromPlaylist(muspl);
				const altUrl = videoId ? "https://music.youtube.com/watch?v=" + videoId + (muspl ? "&list=" + muspl : "") : null;

				let mixData: any = null;
				if (muspl && deepSearch) {
					try {
						const rlkres = await fetchYoutubeMixInitialData(videoId, muspl);
						if (!rlkres) console.warn(`YTMusic mix skipped for ${videoId}: unusable page data`);

						if (rlkres) {
							const kkmvytmx = rlkres?.contents?.twoColumnWatchNextResults?.playlist?.playlist;
							if (kkmvytmx) {
								const kkmvytfd = rlkres?.contents?.twoColumnWatchNextResults?.secondaryResults?.secondaryResults?.results?.[0]?.itemSectionRenderer?.contents;
								let getmgcf: any = null;
								try {
									getmgcf = new URL(kkmvytmx.playlistShareUrl);
									getmgcf = getmgcf.searchParams.get("list");
								} catch {}
								mixData = {
									playlistId: getmgcf,
									title: kkmvytmx.title,
									shareUrl: kkmvytmx.playlistShareUrl,
									data:
										kkmvytmx.contents?.map((c: any) => ({
											videoId: c.playlistPanelVideoRenderer?.videoId,
											url: "https://www.youtube.com/watch?v=" + c.playlistPanelVideoRenderer?.videoId,
											altUrl: "https://www.youtube.com" + c.playlistPanelVideoRenderer?.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url,
											title: c.playlistPanelVideoRenderer?.title?.simpleText,
											duration: c.playlistPanelVideoRenderer?.lengthText?.simpleText,
											thumbnail: "https://i.ytimg.com/vi/" + c.playlistPanelVideoRenderer?.videoId + "/hq720.jpg",
											owners: mixPanelOwners(c.playlistPanelVideoRenderer),
										})) || [],
									altData:
										kkmvytfd
											?.filter((c: any) => c.lockupViewModel)
											?.map((c: any) => {
												const lvm = c.lockupViewModel;
												const nUrl = lvm?.rendererContext?.commandContext?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url || "";
												const rId = nUrl.includes("v=") ? nUrl.split("v=")[1].split("&")[0] : lvm?.contentId;
												return {
													videoId: rId,
													url: "https://www.youtube.com/watch?v=" + rId,
													altUrl: "https://www.youtube.com" + nUrl,
													title: lvm?.metadata?.lockupMetadataViewModel?.title?.content,
													thumbnail: "https://i.ytimg.com/vi/" + rId + "/hq720.jpg",
													owners: mixAltOwners(lvm),
												};
											}) || [],
								};
							}
						}
					} catch (e) {
						console.error("YTMusic mix fetch error:", e);
					}
				}

				return {
					duration: durationRun?.text || null,
					backgroundColors: a?.overlay?.musicItemThumbnailOverlayRenderer?.background?.verticalGradient?.gradientLayerColors || null,
					browseId: artistRunsFinal[0]?.navigationEndpoint?.browseEndpoint?.browseId || null,
					albumBrowseId: albumRun?.navigationEndpoint?.browseEndpoint?.browseId || null,
					playlistId: muspl,
					videoId,
					url: videoId ? "https://music.youtube.com/watch?v=" + videoId : null,
					altUrl,
					baseUrl: videoId ? "https://www.youtube.com/watch?v=" + videoId : null,
					shortUrl: videoId ? "https://youtu.be/" + videoId : null,
					thumbnail: absHttps(musch),
					title: flexColumn0[0]?.text,
					listenCount: String(parseAbbreviatedNumber(flexColumn2[0]?.text?.split(" ")?.[0])),
					isATV: titleWatchEndpoint?.watchEndpointMusicSupportedConfigs?.watchEndpointMusicConfig?.musicVideoType === "MUSIC_VIDEO_TYPE_ATV",
					isExplicit: MUSIC_EXPLICIT_RE.test(a?.badges?.[0]?.musicInlineBadgeRenderer?.icon?.iconType || ""),
					isCollab: artistRunsFinal.length > 1,
					mixPlaylist: mixData,
					artists:
						artistRunsFinal.length > 0
							? artistRunsFinal.map((r: any) => ({
									name: r.text,
									browseId: r.navigationEndpoint?.browseEndpoint?.browseId || null,
									url: r.navigationEndpoint?.browseEndpoint?.browseId ? "https://music.youtube.com/channel/" + r.navigationEndpoint.browseEndpoint.browseId : null,
								}))
							: [
									{
										name: flexColumn1[0]?.text || "Unknown",
										browseId: null,
										url: null,
									},
								],
				};
			} catch (err) {
				console.error("Error parsing YouTube Music item:", err);
				return null;
			}
		});

		const alk = (await Promise.all(mappedTasks)).filter(Boolean);

		return { data: alk };
	} catch (e) {
		if (e instanceof Error && e.message === "Rate-limited") {
			return { error: "Rate-limited" };
		}
		console.error(e);
		return null;
	}
};
export const GoogleSuggest = async function GoogleSuggest(que: string) {
	if (!que) return null;
	try {
		const res = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Referer: "https://www.google.com/",
				Origin: "https://www.google.com",
			},
		});
		const data: any = await res.json();
		return { autocomplete: data?.[1] || [] };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const DuckDuckGoSuggest = async function DuckDuckGoSuggest(que: string) {
	if (!que) return null;
	try {
		const res = await fetch(`https://duckduckgo.com/ac/?q=${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Referer: "https://duckduckgo.com/",
			},
		});
		const data: any = await res.json();
		if (Array.isArray(data)) {
			const arr = Array.isArray(data?.[1]) ? data[1] : data;
			return {
				autocomplete: arr.map((o: any) => (typeof o === "string" ? o : o?.phrase)).filter(Boolean),
			};
		}
		return {
			autocomplete: (data || []).map((o: any) => o?.phrase).filter(Boolean),
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const YTPlaylist = async function YTPlaylist(que: string) {
	if (!que) return null;
	try {
		await ensurePoToken();
		const jsonResult = await fetchYoutubeWithRetry(
			async () => {
				await getYoutubeVisitorKey();
				const bodyload = JSON.stringify({
					query: que,
					params: "EgIQAw==",
					context: {
						client: {
							clientName: "WEB",
							clientVersion: "2.20271230",
							hl: "en",
							gl: "US",
							...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
						},
					},
					...(poTokenCache?.po_token ? { serviceIntegrityDimensions: { poToken: poTokenCache.po_token } } : {}),
				});

				return await fetch("https://m.youtube.com/youtubei/v1/search?prettyPrint=false", {
					headers: {
						...commonHeaders,
						"content-type": "application/json",
						...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
					},
					body: bodyload,
					method: "POST",
				});
			},
			parseYoutubeJsonResponse,
			"YTPlaylist",
		);

		if (!jsonResult.ok) {
			return { error: "Rate-limited" };
		}

		const res: any = jsonResult.data;
		const contents = res?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents || [];

		const alk: any[] = [];

		contents.forEach((item: any) => {
			const a = item.lockupViewModel;
			if (!a || a.contentType !== "LOCKUP_CONTENT_TYPE_PLAYLIST") return;

			try {
				const meta = a.metadata?.lockupMetadataViewModel;
				const metadataRows = meta?.metadata?.contentMetadataViewModel?.metadataRows || [];

				const ownerPart = metadataRows[0]?.metadataParts?.[0]?.text;
				const ownerRun = ownerPart?.commandRuns?.[0];
				const ownerUrl = ownerRun?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url;
				const browseId = ownerRun?.onTap?.innertubeCommand?.browseEndpoint?.browseId;

				const sources: any[] = a.contentImage?.collectionThumbnailViewModel?.primaryThumbnail?.thumbnailViewModel?.image?.sources || [];
				const bestThumb = sources.reduce((best: any, s: any) => (!best || s.width > best.width ? s : best), null);
				const thumbnail = bestThumb ? absHttps(bestThumb.url) : null;

				const badge = a.contentImage?.collectionThumbnailViewModel?.primaryThumbnail?.thumbnailViewModel?.overlays?.[0]?.thumbnailOverlayBadgeViewModel?.thumbnailBadges?.[0]?.thumbnailBadgeViewModel?.text;

				const targetVideo = metadataRows
					.filter((row: any) => !row.isSpacerRow && row.metadataParts?.[0]?.text?.commandRuns?.length)
					.map((row: any) => {
						const part = row.metadataParts[0].text;
						const run = part.commandRuns?.[0];
						const webUrl = run?.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url;
						if (!/^\/watch/.test(webUrl || "")) return null;

						const watchEndpoint = run?.onTap?.innertubeCommand?.watchEndpoint;
						const videoId = watchEndpoint?.videoId;

						const raw: string = part.content || "";
						const sepIdx = raw.lastIndexOf(" · ");
						const title = sepIdx !== -1 ? raw.slice(0, sepIdx) : raw;
						const duration = sepIdx !== -1 ? raw.slice(sepIdx + 3) : null;

						// url without list, altUrl with list
						const url = videoId ? `https://www.youtube.com/watch?v=${videoId}` : null;
						const altUrl = webUrl ? `https://www.youtube.com${webUrl}` : null;

						const videoThumb = videoId ? `https://i.ytimg.com/vi/${videoId}/hq720.jpg` : null;

						return { title, url, altUrl, duration, thumbnail: videoThumb };
					})
					.filter(Boolean);

				const fom = {
					playlistId: a.contentId,
					url: "https://www.youtube.com/playlist?list=" + a.contentId,
					title: meta?.title?.content,
					videoCount: badge ? parseInt(badge.replace(/[^0-9]/g, "")) || null : null,
					thumbnail,
					targetVideo,
					owner: {
						name: ownerPart?.content,
						browseId: browseId || null,
						url: ownerUrl ? "https://www.youtube.com" + ownerUrl : null,
					},
				};
				alk.push(fom);
			} catch (err) {
				console.error("Error parsing YouTube Playlist item:", err);
			}
		});

		if (alk.length === 0) {
			return {
				error: "This search may be inappropriate, Youtube asking to sign-in",
			};
		}

		return { data: alk };
	} catch (e) {
		console.error("YTPlaylist Global Error:", e);
		return null;
	}
};
export const SCMusic = async function SCMusic(que: string, refresh_auth?: boolean, limit_number: number = 1, type: string = "track"): Promise<any> {
	if (!que) return null;

	if (refresh_auth || !keysc) {
		keysc = await soundcloudKey();
	}

	try {
		const seg = type === "user" ? "users" : type === "playlist" ? "playlists" : type === "album" ? "albums" : "tracks";
		const [per, per2] = await Promise.all([
			fetch(`https://api-v2.soundcloud.com/search/${seg}?q=${encodeURIComponent(que)}&client_id=${keysc}&limit=${limit_number}&linked_partitioning=0`, {
				headers: commonHeaders,
			}),
			type === "track"
				? fetch(`https://mobi.soundcloud.com/search/tracks?q=${encodeURIComponent(que)}`, {
						headers: commonHeaders,
					})
				: Promise.resolve(null),
		]);

		if (per.status === 401 && !refresh_auth) {
			return await SCMusic(que, true, limit_number, type);
		}
		const pes = per.status === 200 ? await per.json() : null;
		let testpes: any = {};
		try {
			if (per2) {
				const per2Text = await per2.text();
				testpes = parseScriptJsonAfter(per2Text, 'type="application/json">');
			}
		} catch {}
		const entities = testpes?.props?.pageProps?.initialStoreState?.entities || {};
		const trackData = Object.values(entities?.tracks || {})
			.map((t: any) => t?.data)
			.filter(Boolean);
		return {
			data: [pes?.collection || null, trackData.length ? trackData : null],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const SPMusic = async function SPMusic(que: string, refresh_auth: boolean = false, limit_number: number = 1): Promise<any> {
	if (!que) return null;

	if (refresh_auth || !keysp || !keysptoken) {
		const [a, b] = await Promise.all([spotifyKeyToken(), spotifyKey()]);
		keysptoken = a;
		keysp = b;
	}

	try {
		const perbody = {
			variables: {
				searchTerm: que,
				offset: 0,
				limit: limit_number,
				numberOfTopResults: limit_number,
				includeAudiobooks: true,
				includeArtistHasConcertsField: true,
				includePreReleases: true,
				includeAuthors: true,
			},
			operationName: "searchDesktop",
			extensions: {
				persistedQuery: {
					version: 1,
					sha256Hash: "fcad5a3e0d5af727fb76966f06971c19cfa2275e6ff7671196753e008611873c",
				},
			},
		};
		const per2 = await fetch(`https://api-partner.spotify.com/pathfinder/v2/query`, {
			method: "POST",
			body: JSON.stringify(perbody),
			headers: {
				"Content-Type": "application/json",
				Origin: "https://open.spotify.com",
				Authorization: "Bearer " + (keysp || ""),
				"App-Platform": "WebPlayer",
				"Client-Token": keysptoken || "",
				...commonHeaders,
			},
		});

		if (per2.status === 403) {
			return {
				error: "IP Blocked",
			};
		}

		if (per2.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		if ((per2.status === 401 || per2.status === 400) && !refresh_auth) {
			return await SPMusic(que, true);
		} else {
			const pes2: any = await per2.json();
			const finalpes: any = pes2?.data?.searchV2 || {};
			return {
				data: {
					albums: finalpes.albumsV2?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					artists: finalpes.artists?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					audiobooks: finalpes.audiobooks?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					featured: finalpes.topResultsV2?.itemsV2?.map((a: any) => a?.item?.data)?.filter(Boolean) || null,
					episodes: finalpes.episodes?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					genres: finalpes.genres?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					playlists: finalpes.playlists?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					podcasts: finalpes.podcasts?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
					tracks: finalpes.tracksV2?.items?.map((a: any) => a?.item?.data)?.filter(Boolean) || null,
					users: finalpes.users?.items?.map((a: any) => a?.data)?.filter(Boolean) || null,
				},
			};
		}
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const SPMixSearch = async function SPMixSearch(query: string, refresh_auth: boolean = false, limit_number: number = 1): Promise<any> {
	if (!query) return null;

	if (refresh_auth || !keysp || !keysptoken) {
		const [a, b] = await Promise.all([spotifyKeyToken(), spotifyKey()]);
		keysptoken = a;
		keysp = b;
	}

	let tracksData: any = [];

	try {
		const searchBody = {
			variables: {
				includePreReleases: false,
				includeAlbumPreReleases: false,
				numberOfTopResults: 1,
				searchTerm: query,
				offset: 0,
				limit: 1,
				includeAudiobooks: true,
				includeAuthors: false,
				includeEpisodeContentRatingsV2: true,
			},
			operationName: "searchTracks",
			extensions: {
				persistedQuery: {
					version: 1,
					sha256Hash: "b02683192a98dde7966b5e6655a79eeb62713eab703eda9902c932818dd52751",
				},
			},
		};

		const searchRes = await fetch(`https://api-partner.spotify.com/pathfinder/v2/query`, {
			method: "POST",
			body: JSON.stringify(searchBody),
			headers: {
				...commonHeaders,
				Authorization: "Bearer " + (keysp || ""),
				"Client-Token": keysptoken || "",
				"App-Platform": "WebPlayer",
				Origin: "https://open.spotify.com",
				Referer: "https://open.spotify.com/",
				Accept: "application/json",
				"Content-Type": "application/json",
			},
		});

		if (searchRes.status === 401 && !refresh_auth) {
			return await SPMixSearch(query, true, limit_number);
		}
		if (searchRes.status === 403) {
			return { error: "IP Blocked" };
		}
		if (searchRes.status === 429) {
			return { error: "Rate-limited" };
		}

		const searchData: any = await searchRes.json();
		const firstTrack = searchData?.data?.searchV2?.tracksV2?.items?.[0]?.item?.data;
		const trackId = firstTrack?.id || (firstTrack?.uri ? String(firstTrack.uri).split(":").pop() : null);
		if (!trackId) {
			return { data: [] };
		}

		const mixRes = await fetch(`https://spclient.wg.spotify.com/inspiredby-mix/v2/seed_to_playlist/spotify:track:${trackId}?response-format=json`, {
			headers: {
				...commonHeaders,
				Authorization: "Bearer " + (keysp || ""),
				"Client-Token": keysptoken || "",
				"App-Platform": "WebPlayer",
				Origin: "https://open.spotify.com",
				Referer: "https://open.spotify.com/",
				Accept: "application/json",
			},
		});

		if (mixRes.status === 401 && !refresh_auth) {
			return await SPMixSearch(query, true, limit_number);
		}
		if (mixRes.status === 403) {
			return { error: "IP Blocked" };
		}
		if (mixRes.status === 429) {
			return { error: "Rate-limited" };
		}

		const rawMix: any = await mixRes.json();

		const playlistUri: string = rawMix?.mediaItems?.[0]?.uri || "";
		const playlistId = playlistUri.split("playlist:")[1] || "";

		if (playlistId) {
			const hash = "21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf";
			const tracksRes = await fetch(`https://api-partner.spotify.com/pathfinder/v2/query`, {
				method: "POST",
				body: JSON.stringify({
					variables: {
						uri: playlistUri,
						offset: 0,
						limit: 100,
						enableWatchFeedEntrypoint: true,
					},
					operationName: "fetchPlaylistContents",
					extensions: { persistedQuery: { version: 1, sha256Hash: hash } },
				}),
				headers: {
					...commonHeaders,
					Authorization: "Bearer " + (keysp || ""),
					"Client-Token": keysptoken || "",
					"App-Platform": "WebPlayer",
					Origin: "https://open.spotify.com",
					Referer: "https://open.spotify.com/",
					Accept: "application/json",
					"Content-Type": "application/json",
				},
			});

			if (tracksRes.status === 401 && !refresh_auth) {
				return await SPMixSearch(query, true, limit_number);
			}

			const rawTracksData: any = await tracksRes.json();
			tracksData =
				rawTracksData?.data?.playlistV2?.content?.items
					?.map((item: any) => ({
						decision_id: item?.attributes?.[0]?.value || null,
						uid: item?.uid || null,
						...item?.itemV2?.data,
						...item?.itemV3?.data,
					}))
					.filter(Boolean) || [];
		}

		return {
			playlistUri,
			playlistId,
			data: tracksData ?? null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const YTLyrics = async function YTLyrics(url: string, container?: any) {
	let videoId = url.match(/(?:[?&]v(?:i)?=|(?:^|\/)(?:youtu\.be|v|vi|u\/\w|embed|shorts|watch|live|source)\/)([A-Za-z0-9_-]{11})(?=$|[?#&/])/)?.[1];
	videoId = videoId || undefined;
	if (!videoId) return null;

	await ensurePoToken();
	try {
		const responseBody: any = {
			data: null,
			syncLyrics: null,
			lyrics: null,
			footer: null,
		};

		const jsonResult = await fetchYoutubeWithRetry(
			async () => {
				const bodyload = JSON.stringify({
					videoId: videoId,
					context: {
						client: {
							clientName: "WEB_REMIX",
							clientVersion: "1.20271230",
							...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
							hl: "en",
							gl: "US",
						},
					},
				});
				return await fetch("https://m.youtube.com/youtubei/v1/next?prettyPrint=false&fields=contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer(tabs.tabRenderer(endpoint(browseEndpoint/browseId),content/musicQueueRenderer/content/playlistPanelRenderer/contents/playlistPanelVideoRenderer(title,longBylineText,thumbnail,lengthText,videoId,shortBylineText)))", {
					headers: {
						...commonHeaders,
						"Content-Type": "application/json",
					},
					body: bodyload,
					method: "POST",
				});
			},
			parseYoutubeJsonResponse,
			"YTLyrics",
		);

		if (!jsonResult.ok) {
			return { error: "Rate-limited" };
		}

		const res: any = jsonResult.data;
		const browseId: string = res?.contents?.singleColumnMusicWatchNextResultsRenderer?.tabbedRenderer?.watchNextTabbedResultsRenderer?.tabs?.[1]?.tabRenderer?.endpoint?.browseEndpoint?.browseId || "";

		if (browseId) {
			const [browseResult, timedLyricsResult] = await Promise.all([
				fetchYoutubeWithRetry(
					async () => {
						const bodyload2 = JSON.stringify({
							browseId: browseId,
							context: {
								client: {
									clientName: "WEB_REMIX",
									clientVersion: "1.20271230",
									...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
									hl: "en",
									gl: "US",
								},
							},
						});
						return await fetch("https://m.youtube.com/youtubei/v1/browse?prettyPrint=false&fields=contents", {
							headers: {
								...commonHeaders,
								"Content-Type": "application/json",
							},
							body: bodyload2,
							method: "POST",
						});
					},
					parseYoutubeJsonResponse,
					"YTLyrics",
				),
				fetchYoutubeWithRetry(
					async () => {
						const bodyload3 = JSON.stringify({
							browseId: browseId,
							context: {
								client: {
									clientName: "ANDROID_MUSIC",
									clientVersion: "9.51.51",
									...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
									hl: "en",
									gl: "US",
								},
							},
						});
						return await fetch("https://m.youtube.com/youtubei/v1/browse?prettyPrint=false&fields=contents.elementRenderer.newElement.type.componentType.model.timedLyricsModel.lyricsData(timedLyricsData(lyricLine,cueRange(startTimeMilliseconds)))", {
							headers: {
								...commonHeaders,
								"Content-Type": "application/json",
							},
							body: bodyload3,
							method: "POST",
						});
					},
					parseYoutubeJsonResponse,
					"YTLyrics",
				),
			]);

			if (!browseResult.ok || !timedLyricsResult.ok) {
				return { error: "Rate-limited" };
			}

			const res2 = browseResult.data;
			const res3 = timedLyricsResult.data;
			responseBody["lyrics"] = (res2 as any)?.contents?.sectionListRenderer?.contents?.[0]?.musicDescriptionShelfRenderer?.description?.runs?.[0]?.text || null;
			responseBody["syncLyrics"] =
				(res3 as any)?.contents?.elementRenderer?.newElement?.type?.componentType?.model?.timedLyricsModel?.lyricsData?.timedLyricsData?.map((j: any) => ({
					...j,
					...(j?.cueRange ? {} : { cueRange: {} }),
				})) || null;
			responseBody["footer"] = (res2 as any)?.contents?.sectionListRenderer?.contents?.[0]?.musicDescriptionShelfRenderer?.footer?.runs?.[0]?.text || null;
		}

		responseBody["data"] = { ...(container || {}) };

		return responseBody;
	} catch (e) {
		console.error("YTLyrics Error:", e);
		return null;
	}
};
export const ShazamLyrics = async function ShazamLyrics(que: string, refresh_auth: boolean = false): Promise<any> {
	if (!que) return null;
	try {
		const itunesRes = await fetch(`https://itunes.apple.com/search?media=music&limit=1&country=US&term=${encodeURIComponent(que)}`, { headers: commonHeaders });
		const itunesData: any = await itunesRes.json();
		const tracks = itunesData?.results;

		if (!tracks || tracks.length === 0) {
			return { data: null };
		}

		const firstTrack = tracks[0];
		const trackViewUrl: string = firstTrack.trackViewUrl || "";

		let iParam: string | null = null;
		let shazamUrl: string | null = null;
		try {
			const parsedUrl = new URL(trackViewUrl);
			iParam = parsedUrl.searchParams.get("i");
			const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);
			const slugSegment = pathSegments.length >= 3 ? pathSegments[2] : null;

			if (iParam && slugSegment) {
				shazamUrl = `https://shazam.com/song/${iParam}/${slugSegment}`;
			}
		} catch {}

		const trackInfo = { ...firstTrack };

		let shazamInfo: any = null;
		let lyrics: string | null = null;
		let syncLyrics: string | null = null;

		if (shazamUrl) {
			try {
				// Shazam uses TLS fingerprinting (Akamai): suspicious clients get rotated to a different track.
				const { "Sec-Fetch-Dest": _sfd, "Sec-Fetch-Mode": _sfm, "Sec-Fetch-Site": _sfs, ...kfmv } = commonHeaders;
				const shazamRes = await (httpcloakGet as any)(shazamUrl, {
					httpVersion: "h2",
					headers: {
						...kfmv,
						...(shazamCfCookie ? { Cookie: shazamCfCookie } : {}),
						"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Shazam/v16.56.0",
					},
				});

				const html = await responseText(shazamRes);

				try {
					const ldJsonStr = extractScriptTextAfter(html, 'script type="application/ld+json">');
					if (ldJsonStr !== undefined) {
						const ldJson = JSON.parse(ldJsonStr);

						try {
							const ldJsonUrl = typeof ldJson?.url === "string" ? ldJson.url : "";
							if (ldJsonUrl) {
								const parsedLdJsonUrl = new URL(ldJsonUrl);
								const ldJsonTrackId = parsedLdJsonUrl.pathname.split("/").filter(Boolean)[1];
								if (ldJsonTrackId && ldJsonTrackId !== iParam) {
									if (!refresh_auth) {
										shazamCfCookie = await shazamSession();
										return await ShazamLyrics(que, true);
									}
									shazamInfo = {
										error: "Can't process this. Akamai rotated the response",
									};
									return {
										data: [trackInfo, shazamInfo],
										lyrics: null,
										syncLyrics: null,
									};
								}
							}
						} catch {}

						let parsedDuration: number | null = null;
						if (ldJson.duration && /^PT/.test(ldJson.duration)) {
							const match = ldJson.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/);
							if (match) {
								const h = parseInt(match[1] || "0", 10);
								const m = parseInt(match[2] || "0", 10);
								const s = parseFloat(match[3] || "0");
								parsedDuration = Math.round((h * 3600 + m * 60 + s) * 1000);
							}
						}

						const byArtist = typeof ldJson.byArtist === "string" ? ldJson.byArtist : ldJson.byArtist?.name || ldJson.creator?.name || null;

						shazamInfo = {
							trackName: ldJson.name || null,
							trackUrl: ldJson.url || null,
							thumbnailUrl: ldJson.thumbnailUrl?.replace(/\d+x\d+\w+/, "1x1ss").replace(/\.\w+$/, ".png") || null,
							durationTrack: parsedDuration,
							genreTrack: ldJson.genre || null,
							byArtist: byArtist,
							albumName: ldJson.inAlbum?.name || null,
							albumPublished: ldJson.datePublished || null,
						};
					} else {
						shazamInfo = {
							trackName: null,
							trackUrl: null,
							thumbnailUrl: null,
							durationTrack: null,
							genreTrack: null,
							byArtist: null,
							albumName: null,
							albumPublished: null,
						};
					}

					const artistMatch = html.match(/TrackPageArtistLink_artistNameText[^>]*>([^<]+)<\/span>/);
					if (artistMatch) shazamInfo.byArtist = decodeHTML(artistMatch[1]);

					const albumMatch = html.match(/>Album<\/span>(?:<a[^>]*>)?<span[^>]*>([^<]+)<\/span>/);
					if (albumMatch) shazamInfo.albumName = decodeHTML(albumMatch[1]);

					const dateMatch = html.match(/>Release Date<\/span><span[^>]*>([^<]+)<\/span>/);
					if (dateMatch) shazamInfo.albumPublished = dateMatch[1];

					const labelMatch = html.match(/>Label<\/span><span[^>]*>([^<]+)<\/span>/);
					shazamInfo.label = labelMatch ? decodeHTML(labelMatch[1]) : null;

					const languageMatch = html.match(/>Language<\/span><span[^>]*>([^<]+)<\/span>/);
					shazamInfo.language = languageMatch ? decodeHTML(languageMatch[1]) : null;

					const bpmMatch = html.match(/>BPM<\/span><span[^>]*>(\d+)<\/span>/);
					shazamInfo.bpm = bpmMatch ? parseInt(bpmMatch[1], 10) : null;

					const getAttribute = (name: string) => {
						const regex = new RegExp(`>${name}<\\/span><\\/div><div[^>]*><div[^>]*><div[^>]*style="left:(\\d+)%"`);
						const match = html.match(regex);
						return match ? parseInt(match[1], 10) : null;
					};

					shazamInfo.melodicness = getAttribute("Melodicness");
					shazamInfo.acousticness = getAttribute("Acousticness");
					shazamInfo.valence = getAttribute("Valence");
					shazamInfo.danceability = getAttribute("Danceability");
					shazamInfo.energy = getAttribute("Energy");
				} catch {}

				try {
					const rx = /\\\\?"lyricLines\\\\?":(\[.*?\])\}/g;
					const matches = [...html.matchAll(rx)];

					if (matches.length > 0) {
						const parseTime = (str: string) => {
							if (str.includes(":")) {
								const parts = str.split(":");
								if (parts.length === 3) {
									return parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
								} else if (parts.length === 2) {
									return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
								}
							}
							return parseFloat(str);
						};

						const syncedLines: string[] = [];
						matches.forEach((m) => {
							try {
								const raw = m[1].replace(/\\"/g, '"');
								const arr = JSON.parse(raw);

								arr.forEach((l: any) => {
									const time = parseTime(l.startTimeInSeconds || "0");
									const mins = Math.floor(time / 60)
										.toString()
										.padStart(2, "0");
									const secs = (time % 60).toFixed(2).padStart(5, "0");
									syncedLines.push(`[${mins}:${secs}] ${l.content}`);
								});
							} catch {}
						});

						if (syncedLines.length > 0) {
							syncLyrics = syncedLines.join("\n");
						}
					}
				} catch {}

				if (!lyrics) {
					try {
						const lyricLines: string[] = [];
						for (const m of html.matchAll(/LyricsContent_((?:sectionTitle|lyricLine)[\s\S]*?)(?=LyricsContent_|(?![\s\S]))/g)) {
							const text = m[1].match(/">([\s\S]*?)(?:<\/div>|(?![\s\S]))/)?.[1]?.replace(/<[^>]*>/g, "");
							if (text) {
								lyricLines.push(text);
							}
						}

						if (lyricLines.length > 0) {
							lyrics = decodeHTML(lyricLines.join("\n"));
						}
					} catch {}
				}

				if (!lyrics) {
					try {
						const ldJsonStr = extractScriptTextAfter(html, 'script type="application/ld+json">');
						if (ldJsonStr !== undefined) {
							const ldJson = JSON.parse(ldJsonStr);
							if (ldJson?.recordingOf?.lyrics?.text) {
								lyrics = ldJson.recordingOf.lyrics.text;
							}
						}
					} catch {}
				}
			} catch (e) {
				console.error("Shazam fetch error:", e);
			}
		}

		return {
			data: [trackInfo, shazamInfo],
			lyrics: lyrics,
			syncLyrics: syncLyrics || null,
		};
	} catch (e) {
		console.error("Shazam lyrics error:", e);
		return null;
	}
};
export const Deezer = async function Deezer(que: string, limits: number = 1, type?: string) {
	if (!que) return null;
	try {
		const path = type && ["track", "album", "artist", "playlist"].includes(type) ? `search/${type}` : "search";
		const pull = await fetch(`https://api.deezer.com/${path}?limit=${limits}&q=${encodeURIComponent(que)}`, {
			headers: commonHeaders,
		});
		const res: any = await pull.json();
		return { data: res?.data || null };
	} catch {
		return null;
	}
};
export const DeezerWeb = async function DeezerWeb(que: string) {
	if (!que) return null;
	try {
		const pull = await fetch(`https://www.deezer.com/search/${encodeURIComponent(que)}`, {
			headers: commonHeaders,
		});
		const html = await pull.text();
		const marker = html.match(/"TRACK"\s*:\s*\{\s*"data"\s*:\s*\[/);
		if (!marker || marker.index === undefined) return { data: [] };
		const start = html.indexOf("[", marker.index);
		let depth = 0;
		let inString = false;
		let escaped = false;
		let end = -1;
		for (let i = start; i < html.length; i++) {
			const ch = html[i];
			if (inString) {
				if (escaped) escaped = false;
				else if (ch === "\\") escaped = true;
				else if (ch === '"') inString = false;
				continue;
			}
			if (ch === '"') inString = true;
			else if (ch === "[" || ch === "{") depth++;
			else if (ch === "]" || ch === "}") {
				depth--;
				if (depth === 0) {
					end = i + 1;
					break;
				}
			}
		}
		if (end < 0) return { data: [] };
		const tracks: any = JSON.parse(html.slice(start, end));
		if (!Array.isArray(tracks)) return { data: [] };
		return {
			data: tracks.map((t: any) => ({
				id: t?.SNG_ID ? Number(t.SNG_ID) : null,
				title: t?.SNG_TITLE || null,
				artist: t?.ART_NAME || null,
				artistId: t?.ART_ID ? Number(t.ART_ID) : null,
				artistUrl: t?.ART_ID ? `https://www.deezer.com/artist/${t.ART_ID}` : null,
				album: t?.ALB_TITLE || null,
				albumId: t?.ALB_ID ? Number(t.ALB_ID) : null,
				duration: t?.DURATION ? Number(t.DURATION) : null,
				rank: t?.RANK_SNG ? Number(t.RANK_SNG) : null,
				image: t?.ALB_PICTURE ? `https://cdn-images.dzcdn.net/images/cover/${t.ALB_PICTURE}/500x500-000000-80-0-0.jpg` : null,
				url: t?.SNG_ID ? `https://www.deezer.com/track/${t.SNG_ID}` : null,
			})),
		};
	} catch {
		return null;
	}
};
const tiktokWebApiGet = async (path: string, params: Array<[string, string]>, referer: string): Promise<{ payload?: any | null; error?: string }> => {
	if (!tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();
	if (!tiktokSessionKeys?.device_id) return { error: "Failed to initialize TikTok session" };
	const sess = tiktokSessionKeys;

	const sp = new URLSearchParams();
	for (const [k, v] of params) sp.append(k, v);
	const baseQs = sp.toString();
	const dynosaur = webDynosaurEncrypt(baseQs, "", TIKTOK_WEB_UA, {
		...TIKTOK_WEB_SIGN_OPTS,
		field_53: "www.tiktok.com",
	});
	const preGnarly = `${baseQs}&X-Dynosaur=${dynosaur}`;
	const gnarly = webGnarlyEncrypt(`${preGnarly}&X-Bogus=1`, "", TIKTOK_WEB_UA, {
		...TIKTOK_WEB_SIGN_OPTS,
		enc_reqs: 6,
	});
	const url = `https://www.tiktok.com${path}?${preGnarly}&X-Bogus=1&X-Gnarly=${gnarly}`;

	try {
		const ttwid = /ttwid=([^;]+)/.exec(sess.cookie || "")?.[1] || "";
		const csrf = /tt_csrf_token=([^;]+)/.exec(sess.cookie || "")?.[1] || "";
		if (ttwid)
			tiktokWebSearchCloak.setCookie("ttwid", decodeURIComponent(ttwid), {
				domain: ".tiktok.com",
				path: "/",
				secure: true,
			});
		if (csrf) tiktokWebSearchCloak.setCookie("tt_csrf_token", decodeURIComponent(csrf), { domain: ".tiktok.com", path: "/", secure: true });
	} catch {}

	const res: any = await tiktokWebSearchCloak.get(url, {
		headers: {
			...commonHeaders,
			Accept: "*/*",
			Referer: referer,
			"Sec-Fetch-Dest": "empty",
			"Sec-Fetch-Mode": "cors",
			"Sec-Fetch-Site": "same-origin",
			"User-Agent": TIKTOK_WEB_UA,
		},
	});
	const text = String(res?.text ?? "");
	const minted = String(res?.headers?.["x-ms-token"] || "");
	if (minted) {
		try {
			tiktokWebSearchCloak.setCookie("msToken", minted, {
				domain: ".tiktok.com",
				path: "/",
				secure: true,
			});
		} catch {}
	}
	if (Number(res?.statusCode ?? 0) !== 200 || !text) {
		return { error: "Akamai asking to verify you're not a bot" };
	}
	try {
		return { payload: JSON.parse(text) };
	} catch {
		return { error: "Akamai asking to verify you're not a bot" };
	}
};
const tiktokPlayUrl = (url?: string): string | null => {
	if (!url) return null;
	const match = url.match(/^https?:\/\/(?:www\.)?tiktok\.com(\/aweme\/v1\/play\/\?.*)$/);
	if (!match) return url;
	return `https://api.tiktokv.com${match[1]}`.replace(/([?&])faid=\d+/, "$1faid=563145");
};
const tiktokBestGear = (gears: any): any => {
	if (!Array.isArray(gears) || gears.length === 0) return null;
	return gears.reduce((best: any, gear: any) => {
		if (!best) return gear;
		const width = Number(gear?.PlayAddr?.Width) || 0;
		const height = Number(gear?.PlayAddr?.Height) || 0;
		const bestWidth = Number(best?.PlayAddr?.Width) || 0;
		const bestHeight = Number(best?.PlayAddr?.Height) || 0;
		if (width * height !== bestWidth * bestHeight) return width * height > bestWidth * bestHeight ? gear : best;
		return (Number(gear?.Bitrate) || 0) > (Number(best?.Bitrate) || 0) ? gear : best;
	}, null);
};
const resolveTiktokPlayUrl = async (url?: string): Promise<string | null> => {
	const playUrl = tiktokPlayUrl(url);
	if (!playUrl) return null;
	try {
		const res = await fetch(playUrl, {
			headers: {
				"User-Agent": TIKTOK_WEB_UA,
				Referer: "https://www.tiktok.com/",
			},
			redirect: "manual",
			signal: AbortSignal.timeout(10_000),
		});
		return res.headers.get("location") || playUrl;
	} catch {
		return playUrl;
	}
};
export const TiktokVideo = async function TiktokVideo(url: string) {
	if (!url) return null;

	let videoId: string | null = null;
	let finalUrl = url;

	const responseData: any = {
		shareInfo: {},
	};

	let htmlaweme: any;

	if (/v[mt]\.tiktok\.com|tiktok\.com\/t\//.test(url)) {
		try {
			const response = await (httpcloakGet as any)(url, {
				httpVersion: "h2",
				tlsOnly: true,
				headers: {
					...commonHeaders,
					Cookie: tiktokSessionKeys?.cookie,
					"User-Agent": userAgent_mobile,
				},
			});
			finalUrl = response.url;
			const html = await responseText(response);
			const scriptContent = parseScriptJsonAfter(html, '<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">');
			const findShare = scriptContent.__DEFAULT_SCOPE__["webapp.reflow.global.shareUser"].shareUser;
			const findQuery = scriptContent.__DEFAULT_SCOPE__["webapp.reflow.global.queryData"].queryData;
			htmlaweme = scriptContent.__DEFAULT_SCOPE__["webapp.reflow.video.detail"];
			const findMeta = htmlaweme.shareMeta;
			const typeSharePlatform = findQuery.share_app_id == 1233 ? "IOS" : findQuery.share_app_id == 1180 || findQuery.share_app_id == 1340 ? "ANDROID" : "";
			const typeShareConv = findQuery.share_app_id == 1233 || findQuery.share_app_id == 1180 ? "Tiktok" : findQuery.share_app_id == 1340 ? "Tiktok Lite" : "";
			responseData.shareInfo = {
				...findShare,
				shareMeta: findMeta,
				shareItemCreated: findQuery.timestamp || 0,
				shareItemId: findQuery.share_item_id || 0,
				shareAppFrom: typeSharePlatform,
				shareAppType: typeShareConv,
			};
		} catch {
			responseData.shareInfo = { error: "Failed to resolve this info" };
		}
	}

	const patterns = [/video\/(\d+)/, /v\/(\d+)/, /^(\d+)$/];

	for (const pattern of patterns) {
		const match = finalUrl.match(pattern);
		if (match) {
			videoId = match[1];
			break;
		}
	}

	if (!videoId) return { error: "Invalid or expired link" };

	try {
		if (!tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();
		if (!tiktokSessionKeys?.device_id) return null;
		const sess = tiktokSessionKeys;
		const targetUrl = `https://www.tiktok.com/@/video/${videoId}`;
		finalUrl = targetUrl;

		const params: Array<[string, string]> = [
			["WebIdLastTime", String(sess.deviceIdCreate)],
			["aid", "1988"],
			["app_language", "en"],
			["app_name", "tiktok_web"],
			["browser_language", "en-US"],
			["browser_name", "Mozilla"],
			["browser_online", "true"],
			["browser_platform", "Win32"],
			["browser_version", TIKTOK_WEB_UA_VERSION],
			["channel", "tiktok_web"],
			["cookie_enabled", "true"],
			["data_collection_enabled", "false"],
			["device_id", String(sess.device_id)],
			["device_platform", "web_pc"],
			["focus_state", "true"],
			["from_page", "video"],
			["history_len", "4"],
			["is_fullscreen", "false"],
			["is_page_visible", "true"],
			["itemId", videoId],
			["language", "en"],
			["odinId", String(sess.odin_id)],
			["os", "windows"],
			["priority_region", ""],
			["referer", ""],
			["region", "US"],
			["root_referer", ""],
			["screen_height", "768"],
			["screen_width", "1366"],
			["tz_name", "Asia/Jakarta"],
			["user_is_login", "false"],
			["webcast_language", "en"],
		];
		const { payload, error } = await tiktokWebApiGet("/api/item/detail/", params, targetUrl);
		if (error) return { error };
		if (payload?.status_code !== 0) {
			const statusMsg = payload?.status_msg || payload?.statusMsg;
			return { error: statusMsg || "Tiktok blocked this request" };
		}

		const videoDetail = payload?.itemInfo?.itemStruct;

		if (!videoDetail?.video) {
			return { data: null };
		}

		responseData.aweme_id = videoDetail.id?.toString();

		if (videoDetail.video?.videoID) responseData.videoId = videoDetail.video?.videoID;

		const authorUniqueId = videoDetail.author?.uniqueId;
		if (authorUniqueId && authorUniqueId !== "undefined") {
			responseData.url = "https://www.tiktok.com/@" + authorUniqueId + "/video/" + videoDetail.id;
			responseData.author = {
				url: "https://www.tiktok.com/@" + authorUniqueId,
				aweme_id: videoDetail.author?.id?.toString(),
				secUid: videoDetail.author?.secUid,
				uniqueId: videoDetail.author?.uniqueId,
				nickname: videoDetail.author?.nickname,
				desc: videoDetail.author?.signature,
				createTime: videoDetail.author?.createTime?.toString(),
				verified: videoDetail.author?.verified,
				tiktokSeller: videoDetail.author?.ttSeller,
				avatar: videoDetail.author?.avatarLarger,
				followerCount: videoDetail.authorStatsV2?.followerCount?.toString(),
				followingCount: videoDetail.authorStatsV2?.followingCount?.toString(),
				totalLikesCount: videoDetail.authorStatsV2?.heartCount?.toString(),
				likeCount: videoDetail.authorStatsV2?.diggCount?.toString(),
				videoCount: videoDetail.authorStatsV2?.videoCount?.toString(),
			};
		}

		if (videoDetail?.desc) responseData.desc = videoDetail.desc;
		if (videoDetail?.textLanguage) responseData.descLanguage = videoDetail.textLanguage;
		if (videoDetail.createTime && videoDetail.createTime !== "0") responseData.createTime = videoDetail.createTime;

		if (videoDetail.video?.cover) responseData.cover = videoDetail.video?.cover;
		if (videoDetail.video?.originCover) responseData.originCover = videoDetail.video?.originCover;
		if (videoDetail.video?.dynamicCover) responseData.dynamicCover = videoDetail.video?.dynamicCover;
		if (videoDetail.video?.duration) responseData.duration = videoDetail.video?.duration;

		const playUrl = tiktokPlayUrl(videoDetail.video?.PlayAddrStruct?.UrlList?.[2]);
		if (playUrl) responseData.play_url = playUrl;

		if (videoDetail.video?.bitrateInfo) {
			responseData.bit_rate = videoDetail.video?.bitrateInfo?.map((br: any) => ({
				gearName: br.GearName,
				bitrate: br.Bitrate,
				res: `${br.PlayAddr?.Width}x${br.PlayAddr?.Height}`,
				fps: br.BitrateFPS,
				format: br.Format,
				codec: br.CodecType,
				play_url: tiktokPlayUrl(br.PlayAddr?.UrlList?.[2]),
			}));
		}

		const bestGear = Array.isArray(videoDetail.video?.bitrateInfo)
			? videoDetail.video.bitrateInfo.reduce((best: any, gear: any) => {
					if (!best) return gear;
					const width = Number(gear?.PlayAddr?.Width) || 0;
					const height = Number(gear?.PlayAddr?.Height) || 0;
					const bestWidth = Number(best?.PlayAddr?.Width) || 0;
					const bestHeight = Number(best?.PlayAddr?.Height) || 0;
					if (width * height !== bestWidth * bestHeight) return width * height > bestWidth * bestHeight ? gear : best;
					return (Number(gear?.Bitrate) || 0) > (Number(best?.Bitrate) || 0) ? gear : best;
				}, null)
			: null;
		const bestPlayUrl = tiktokPlayUrl(bestGear?.PlayAddr?.UrlList?.[2] || bestGear?.PlayAddr?.UrlList?.[0]);
		if (bestPlayUrl) {
			responseData.best_quality = {
				url: bestPlayUrl,
				resolution: `${bestGear.PlayAddr?.Width}x${bestGear.PlayAddr?.Height}`,
				width: bestGear.PlayAddr?.Width,
				height: bestGear.PlayAddr?.Height,
				bitrate: bestGear.Bitrate,
				fps: bestGear.BitrateFPS,
				codec: bestGear.CodecType,
				format: bestGear.Format,
			};
		}

		if (videoDetail.statsV2?.diggCount) responseData.likeCount = videoDetail.statsV2?.diggCount?.toString();
		if (videoDetail.statsV2?.shareCount) responseData.shareCount = videoDetail.statsV2?.shareCount?.toString();
		if (videoDetail.statsV2?.commentCount) responseData.commentCount = videoDetail.statsV2?.commentCount?.toString();
		if (videoDetail.statsV2?.playCount) responseData.playCount = videoDetail.statsV2?.playCount?.toString();
		if (videoDetail.statsV2?.collectCount) responseData.favoriteCount = videoDetail.statsV2?.collectCount?.toString();

		if (videoDetail.suggestedWords) responseData.suggested_words = videoDetail.suggestedWords;
		const searchSuggest = videoDetail?.videoSuggestWordsList?.video_suggest_words_struct?.[0]?.words?.[0]?.word;
		if (searchSuggest) responseData.search_suggest = searchSuggest;

		if (videoDetail.locationCreated) responseData.location = videoDetail.locationCreated;

		const musicId = videoDetail.music?.id;
		if (musicId && musicId !== "undefined") {
			responseData.music = {
				url: "https://www.tiktok.com/music/-" + musicId,
				aweme_id: videoDetail.music?.id?.toString(),
				title: videoDetail.music?.title,
				author: videoDetail.music?.authorName,
				cover: videoDetail.music?.coverLarge,
				play_url: videoDetail.music?.playUrl,
				duration: videoDetail.music?.duration,
				original: videoDetail.music?.original,
				private: videoDetail.music?.private,
			};
		}

		return {
			data: responseData,
			altData: [videoDetail, htmlaweme?.itemInfo?.itemStruct || null],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export async function SavetikVideo(url: string) {
	if (!url) return null;
	try {
		const response = await fetch("https://savetik.io/api/ajaxSearch", {
			method: "POST",
			headers: {
				...commonHeaders,
				"Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
			},
			body: new URLSearchParams({
				q: url,
				cursor: "0",
				page: "0",
				lang: "en",
			}).toString(),
		});

		if (!response.ok) return null;
		let json: any;
		try {
			json = await response.json();
		} catch {
			return null;
		}
		if (!json || !json.data) return null;

		const html: string = json.data;
		const findDlHref = (label: string): string | null => {
			const m = new RegExp(`<a[^>]*href="([^"]*)"[^>]*>[\\s\\S]*?${label}[\\s\\S]*?</a>`).exec(html);
			return m?.[1] || null;
		};
		const unwrapSnapToken = (u: string | null): string | null => {
			if (!u || !u.includes("snapcdn.app") || !u.includes("token=")) return u;
			try {
				const token = new URL(u).searchParams.get("token");
				if (!token) return u;
				const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
				return payload.url || u;
			} catch {
				return u;
			}
		};

		const finalUrl = unwrapSnapToken(findDlHref("Download MP4 HD"));
		if (!finalUrl) return null;
		const musicUrl = unwrapSnapToken(findDlHref("Download MP3"));

		return {
			video_url: finalUrl?.split("?")?.[0],
			music_url: musicUrl,
		};
	} catch (e) {
		console.error("Savetik error:", e);
		return null;
	}
}
export const deezerLyrics = async function deezerLyrics(que: string, refresh_auth: boolean = false): Promise<any> {
	if (!que) return null;

	try {
		if (refresh_auth || !keydeezer) {
			keydeezer = await deezerKeys();
		}

		const body = {
			operationName: "SearchFull",
			variables: {
				query: que,
				firstList: 1,
			},
			query: "query SearchFull($query: String!, $firstList: Int!) { instantSearch(query: $query) { results { tracks(first: $firstList) { edges { node { id title duration popularity isExplicit lyrics { id } media { id rights { ads { available availableAfter } sub { available availableAfter } } } album { id displayTitle releaseDate isExplicit tracksCount cover { large: urls(pictureRequest: {width: 500, height: 500}) } contributors { edges { roles node { ... on Artist { id name } } } } } contributors { edges { node { ... on Artist { id name } } } } credits: contributors(roles: [AUTHOR, COMPOSER]) { edges { roles node { ... on Artist { id name } } } } } } } } } }",
		};

		const responseBody: any = {
			data: null,
			lyrics: null,
		};

		const pull = await fetch(`https://pipe.deezer.com/api`, {
			method: "POST",
			headers: {
				...commonHeaders,
				Authorization: "Bearer " + keydeezer,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(body),
		});

		const res: any = await pull.json();

		if (res?.errors?.[0]?.message.includes("Given jwt") && !refresh_auth) {
			return await deezerLyrics(que, true);
		}

		const edges = res?.data?.instantSearch?.results?.tracks?.edges;

		if (!edges || edges.length === 0) {
			return { data: null };
		}

		const trackNode = edges[0].node;
		responseBody["data"] = trackNode;

		if (trackNode.lyrics?.id) {
			const body2 = {
				operationName: "GetLyrics",
				variables: {
					trackId: trackNode.id,
				},
				query: "query GetLyrics($trackId: String!) { track(trackId: $trackId) { lyrics { text synchronizedLines { lrcTimestamp line } } } }",
			};

			const pull2 = await fetch(`https://pipe.deezer.com/api`, {
				method: "POST",
				headers: {
					...commonHeaders,
					Authorization: "Bearer " + keydeezer,
					"Content-Type": "application/json",
				},
				body: JSON.stringify(body2),
			});

			const res2: any = await pull2.json();

			if (res2?.errors?.[0]?.message.includes("Given jwt") && !refresh_auth) {
				return await deezerLyrics(que, true);
			}

			responseBody["lyrics"] = res2?.data?.track?.lyrics || null;
		}

		return responseBody;
	} catch {
		return null;
	}
};
export const tidalLyrics = async function tidalLyrics(que: string, refresh_auth: boolean = false): Promise<any> {
	if (!que) return null;

	try {
		if (refresh_auth || !keybearer) {
			keybearer = await tidalKeysToken();
		}

		const findtrack: any = await TidalOpen(que, false, 1);
		const tracks = findtrack?.data?.tracks;
		const track = (Array.isArray(tracks) ? tracks[0] : tracks?.items?.[0]) || null;
		const trackid = track?.id;
		if (!trackid) {
			return { data: null };
		}

		const pull = await fetch(`https://openapi.tidal.com/v2/tracks/${trackid}?countryCode=US&include=lyrics`, {
			headers: {
				...commonHeaders,
				Accept: "application/vnd.api+json",
				Origin: "https://tidal.com",
				Authorization: "Bearer " + keybearer,
			},
			signal: AbortSignal.timeout(15000),
		});

		if (pull.status === 429) {
			try {
				await pull.body?.cancel();
			} catch {}
			return { error: "Rate-limited" };
		}

		if ((pull.status === 400 || pull.status === 401) && !refresh_auth) {
			try {
				await pull.body?.cancel();
			} catch {}
			return await tidalLyrics(que, true);
		}

		if (!pull.ok) {
			try {
				await pull.body?.cancel();
			} catch {}
			return { data: null };
		}

		const res: any = await pull.json();
		return {
			data: [res?.data?.attributes || null, track],
			lyrics: res?.included?.[0]?.attributes?.text || null,
			syncLyrics: res?.included?.[0]?.attributes?.lrcText || null,
			...res?.included?.[0]?.attributes?.provider,
		};
	} catch {
		return null;
	}
};
export const SPLyrics = async function SPLyrics(que: string, refresh_auth: boolean = false): Promise<any> {
	if (!que) return null;

	if (refresh_auth || !keysp || !keysptoken) {
		const [a, b] = await Promise.all([spotifyKeyToken(), spotifyKey()]);
		keysptoken = a;
		keysp = b;
	}

	try {
		let trackId = que;
		let trackData: any = null;

		if (que.includes("spotify.com/track/")) {
			trackId = /track\/([^/?#]+)/.exec(que)?.[1] || trackId;
		} else if (que.match(/^[a-zA-Z0-9]{22}$/)) {
			trackId = que;
		} else {
			const searchResult = await SPMusic(que, false, 1);
			const firstTrack = searchResult?.data?.tracks?.[0];
			if (!firstTrack) return { data: null, lyrics: null };
			trackId = firstTrack.id;
		}

		const l = await infoSpotify("https://open.spotify.com/track/" + trackId);
		trackData = l?.data;

		const pull = await fetch(`https://spclient.wg.spotify.com/color-lyrics/v2/track/${trackId}?format=json&vnext=true`, {
			headers: {
				...commonHeaders,
				Authorization: "Bearer " + keysp,
				"App-Platform": "WebPlayer",
			},
		});

		if (pull.status === 401 && !refresh_auth) {
			return await SPLyrics(que, true);
		}

		if (pull.status === 400 && !process.env.SPOTIFY_COOKIES) {
			return {
				error: "Sign in to use this feature",
			};
		} else if (pull.status === 403 || pull.status === 400) {
			return {
				error: "IP Blocked / Cookies no longer active",
			};
		}

		let res: any = {};

		try {
			res = await pull.json();
		} catch {}

		if (!trackData) {
			return { data: null };
		}

		const plainLyric = res?.lyrics?.lines
			?.map((a: any) => a.words)
			?.join("\n")
			?.replaceAll("♪", "");
		const { lyrics, ...extraInfo } = res || {};
		const { lines, ...extraInfo2 } = res?.lyrics || {};

		return {
			data: trackData,
			lyrics: plainLyric || null,
			syncLyrics: lines || null,
			...extraInfo2,
			...extraInfo,
		};
	} catch (e) {
		console.error("SPLyrics Error:", e);
		return null;
	}
};
export const LavalinkLyrics = async function LavalinkLyrics(que: string, trackEncoded?: string | null): Promise<any> {
	if (!que && !trackEncoded) return null;
	try {
		const raw = process.env.LAVALINK_HOST || "";
		if (!raw) return null;

		let hosts: string[];
		try {
			hosts = JSON.parse(raw);
			if (!Array.isArray(hosts)) hosts = [];
		} catch {
			hosts = [raw];
		}

		for (const entry of hosts) {
			if (typeof entry !== "string" || !entry) continue;
			const parts = entry.split(":");
			if (parts.length < 5) continue;
			const host = parts[1] || "";
			const port = parseInt(parts[2]);
			const authorization = parts.length >= 4 ? parts.slice(3, parts[parts.length - 1] === "true" || parts[parts.length - 1] === "false" ? -1 : undefined).join(":") : "";
			const secure = parts[parts.length - 1] === "true";
			if (!host || isNaN(port)) continue;

			const params = new URLSearchParams();
			if (trackEncoded) params.set("track", trackEncoded);
			else params.set("query", que);

			const controller = new AbortController();
			const timer = setTimeout(() => controller.abort(), 8000);
			try {
				const pull = await fetch(`${secure ? "https" : "http"}://${host}:${port}/lyrics?${params.toString()}`, {
					headers: { Authorization: authorization, ...commonHeaders },
					signal: controller.signal,
				});
				if (!pull.ok) continue;

				const res: any = await pull.json();
				const lines: any[] = res?.lines;
				if (!Array.isArray(lines) || lines.length === 0) continue;

				const lrcLines: string[] = [];
				const plainLines: string[] = [];
				for (const l of lines) {
					const text = String(l?.line ?? "").trim();
					if (!text) continue;
					plainLines.push(text);
					const time = Number(l?.time);
					if (!isNaN(time) && time >= 0) {
						const mins = Math.floor(time / 60000)
							.toString()
							.padStart(2, "0");
						const secs = ((time % 60000) / 1000).toFixed(2).padStart(5, "0");
						lrcLines.push(`[${mins}:${secs}] ${text}`);
					} else {
						lrcLines.push(text);
					}
				}
				if (plainLines.length === 0) continue;

				return {
					data: res?.sourceName || res?.provider || null,
					lyrics: plainLines.join("\n"),
					syncLyrics: lrcLines.join("\n") || null,
					footer: res?.provider ? `Source: ${res.provider}` : null,
				};
			} finally {
				clearTimeout(timer);
			}
		}
		return null;
	} catch {
		return null;
	}
};
export const LRCLib = async function LRCLib(que: string): Promise<any> {
	if (!que) return null;
	try {
		const pull = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
			},
		});
		if (!pull.ok) return null;

		const res: any = await pull.json();
		if (!Array.isArray(res) || res.length === 0) return null;

		const match = res.find((r: any) => r && !r.instrumental && !!(r.syncedLyrics || r.plainLyrics)) || null;
		if (!match) return null;

		const synced: string | null = match?.syncedLyrics || null;
		const plain: string | null =
			match?.plainLyrics ||
			(synced
				? synced
						.split("\n")
						.map((l: string) => l.replace(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g, ""))
						.filter((l: string) => l.trim())
						.join("\n")
						.trim() || null
				: null);
		if (!plain) return null;

		return {
			lyrics: plain,
			syncLyrics: synced || null,
			footer: match?.albumName ? `${match.artistName || "Unknown"} - ${match.albumName}` : match?.artistName || null,
		};
	} catch {
		return null;
	}
};
export const KugouLyrics = async function KugouLyrics(que: string): Promise<any> {
	if (!que) return null;
	try {
		const findPull = await fetch(`https://searchrecommend.kugou.com/get/complex?word=${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				Referer: "https://www.kugou.com/",
			},
		});
		if (!findPull.ok) return { data: null };

		const findRes: any = await findPull.json();
		const firstSong = findRes?.data?.song?.[0];
		if (!firstSong) return { data: null };

		const keyword = `${firstSong.singername} - ${firstSong.songname}`;

		const searchPull = await fetch(`https://lyrics.kugou.com/search?ver=1&man=yes&client=pc&keyword=${encodeURIComponent(keyword)}`, {
			headers: {
				...commonHeaders,
				Referer: "https://www.kugou.com/",
			},
		});
		if (!searchPull.ok) return { data: null };

		const searchRes: any = await searchPull.json();
		const candidates: any[] = searchRes?.candidates;
		if (!Array.isArray(candidates) || candidates.length === 0) return { data: null };

		const candidate = candidates.find((c) => c?.id && c?.accesskey) || null;
		if (!candidate) return { data: null };

		const downloadPull = await fetch(`https://lyrics.kugou.com/download?ver=1&client=pc&id=${candidate.id}&accesskey=${candidate.accesskey}&fmt=lrc`, {
			headers: {
				...commonHeaders,
				Referer: "https://www.kugou.com/",
			},
		});
		if (!downloadPull.ok) return { data: null };

		const downloadRes: any = await downloadPull.json();
		const content: string | null = downloadRes?.content || null;
		if (!content) return { data: null };

		let lrc: string = content;
		try {
			lrc = Buffer.from(content, "base64").toString("utf-8");
		} catch {}

		const cleaned = lrc
			.split("\n")
			.filter((l) => !/^\[[a-zA-Z]+:[^\]]*\]$/.test(l.trim()))
			.join("\n");

		const plain = cleaned
			.split("\n")
			.map((l) => l.replace(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g, ""))
			.filter((l) => l.trim())
			.join("\n")
			.trim();
		if (!plain) return { data: null };

		return {
			data: candidate,
			lyrics: plain,
			syncLyrics: cleaned || null,
			footer: keyword,
		};
	} catch {
		return null;
	}
};
async function qqContext(): Promise<{
	headers: Record<string, string>;
	guid: string;
}> {
	const headers: Record<string, string> = {
		...commonHeaders,
		Referer: "https://y.qq.com/",
		Origin: "https://y.qq.com",
	};
	try {
		const sess = await qqSession();
		if (sess.cookie) headers.cookie = sess.cookie;
		return { headers, guid: sess.guid || "" };
	} catch {
		return { headers, guid: "" };
	}
}
function qqComm(guid: string): Record<string, any> {
	return guid ? { ct: 19, cv: 1873, guid } : { ct: 19, cv: 1873 };
}
async function qqSearchSong(que: string): Promise<{ mid: string; id: number; name: string; singer: string } | null> {
	const url = "https://c.y.qq.com/soso/fcgi-bin/search_for_qq_cp?g_tk=5381&uin=0&format=json&inCharset=utf-8&outCharset=utf-8&notice=0&platform=h5&needNewCode=1&w=" + encodeURIComponent(que) + "&zhidaqu=1&catZhida=1&t=0&flag_qc=1&ie=utf-8&sem=1&aggr=0&perpage=1&n=1&p=1&remoteplace=txt.yqq.song";
	const res = await fetch(url, {
		headers: {
			...commonHeaders,
			Referer: "https://y.qq.com/",
			Origin: "https://y.qq.com",
		},
	});
	if (!res.ok) return null;
	const data: any = await res.json().catch(() => null);
	const songs: any[] = data?.data?.song?.list || [];
	const first = Array.isArray(songs) ? songs[0] : null;
	if (!first) return null;
	const mid = String(first.songmid || first.mid || "");
	const id = Number(first.songid || first.id || 0);
	if (!mid && !id) return null;
	const singer = Array.isArray(first.singer)
		? first.singer
				.map((s: any) => s?.name)
				.filter(Boolean)
				.join(", ")
		: String(first.singername || first.singer || "");
	const name = String(first.songname || first.name || first.title || que);
	return { mid, id, name, singer };
}
function qqDecodeLyric(raw: any): string | null {
	if (typeof raw !== "string" || !raw) return null;
	try {
		let compact = "";
		for (const ch of raw) {
			if (ch !== " " && ch !== "	" && ch !== "\n" && ch !== "\r") compact += ch;
		}
		if (!compact) return null;
		const decoded = Buffer.from(compact, "base64").toString("utf-8");
		if (decoded.indexOf("[") < 0) return raw;
		const back = Buffer.from(decoded, "utf-8").toString("base64").split("=")[0];
		if (back === compact.split("=")[0]) return decoded;
	} catch {}
	return raw;
}
function qqHeaderLine(line: string, title: string, artist: string): boolean {
	const norm = (s: string) =>
		String(s || "")
			.toLowerCase()
			.replace(/\s+/g, "");
	const t = norm(title);
	if (!t) return false;
	const text = norm(line.replace(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g, "").replace(/<[^>]*>/g, ""));
	if (!text || text.indexOf(t) < 0) return false;
	const parts = String(artist || "")
		.split(/[,／/、;；&＋+×xX]/)
		.map((p) => norm(p))
		.filter((p) => p !== "");
	if (parts.length === 0) return text === t;
	return parts.some((p) => text.indexOf(p) >= 0);
}
function qqSplitLyrics(lrc: string, title?: string, artist?: string): { plain: string | null; synced: string | null } {
	let lines = lrc.split("\n").filter((l) => !/^\[[a-zA-Z]+:[^\]]*\]$/.test(l.trim()));
	while (lines.length > 0 && qqHeaderLine(lines[0], title || "", artist || "")) lines.shift();
	const cleaned = lines.join("\n");
	const plain =
		cleaned
			.split("\n")
			.map((l) => l.replace(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g, "").replace(/<[^>]*>/g, ""))
			.filter((l) => l.trim())
			.join("\n")
			.trim() || null;
	const synced = /\[\d{1,2}:\d{2}/.test(cleaned) ? cleaned.trim() || null : null;
	return { plain, synced };
}
async function qqFetchLyrics(songId: number, title = "", artist = "", ctx: { headers: Record<string, string>; guid: string }): Promise<{ plain: string | null; synced: string | null }> {
	if (!songId) return { plain: null, synced: null };
	try {
		const res = await fetch(QQ_MUSICU, {
			method: "POST",
			headers: { ...ctx.headers, "Content-Type": "application/json" },
			body: JSON.stringify({
				comm: qqComm(ctx.guid),
				"music.musichallSong.PlayLyricInfo": {
					module: "music.musichallSong.PlayLyricInfo",
					method: "GetPlayLyricInfo",
					param: { trans: 1, songID: songId },
				},
			}),
		});
		if (!res.ok) return { plain: null, synced: null };
		const data: any = await res.json().catch(() => null);
		const song = data?.["music.musichallSong.PlayLyricInfo"] || data?.["music.musichallSong.PlayLyricInfo.GetPlayLyricInfo"];
		const split = qqSplitLyrics(qqDecodeLyric((song?.data || song)?.lyric) || "", title, artist);
		if (!split.plain) return { plain: null, synced: null };
		return split;
	} catch {
		return { plain: null, synced: null };
	}
}
export const QQLyrics = async function QQLyrics(que: string): Promise<any> {
	if (!que) return null;
	try {
		const ctxPromise = qqContext();
		const song = await qqSearchSong(que);
		if (!song || (!song.mid && !song.id)) return { data: null };
		const found = await qqFetchLyrics(song.id, song.name, song.singer, await ctxPromise);
		if (!found.plain) return { data: null };
		return {
			data: {
				songmid: song.mid,
				songid: song.id,
				name: song.name,
				singer: song.singer,
			},
			lyrics: found.plain,
			syncLyrics: found.synced,
			footer: (song.singer ? song.singer + " - " : "") + song.name,
		};
	} catch {
		return null;
	}
};
export const Tidal = async function Tidal(que: string, refresh?: boolean, limits: number = 1, type: string = "tracks"): Promise<any> {
	if (!que) return null;

	if (!keybearer || refresh) {
		keybearer = await tidalKeysToken(refresh);
	}

	try {
		const seg = ["tracks", "albums", "artists", "playlists", "videos"].includes(type) ? type : "tracks";
		const pull = await fetch(`https://api.tidal.com/v1/search/${seg}?countryCode=US&locale=en_US&limit=${limits}&offset=0&query=${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Authorization: "Bearer " + keybearer,
				"x-tidal-token": keytidalopen,
			},
			signal: AbortSignal.timeout(15000),
		});

		if (pull.status === 429) {
			try {
				await pull.body?.cancel();
			} catch {}
			return { error: "Rate-limited" };
		}

		if ((pull.status === 400 || pull.status === 401) && !refresh) {
			try {
				await pull.body?.cancel();
			} catch {}
			return await Tidal(que, true, limits, type);
		}

		if (!pull.ok) {
			try {
				await pull.body?.cancel();
			} catch {}
			return { data: null };
		}

		const res: any = await pull.json();
		return { data: res?.items || null };
	} catch {
		return null;
	}
};
export const TidalOpen = async function TidalOpen(que: string, refresh?: boolean, limits: number = 1): Promise<any> {
	if (!que) return null;

	if (!keybearer || refresh) {
		keybearer = await tidalKeysToken();
	}

	try {
		const pull = await fetch(`https://tidal.com/v2/client-search/?includeContributors=true&includeDidYouMean=true&includeUserPlaylists=true&limit=${limits}&query=${encodeURIComponent(que)}&supportsUserData=true&countryCode=US&locale=en_US&deviceType=BROWSER`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Authorization: "Bearer " + keybearer,
				"x-tidal-token": keytidalopen,
			},
			signal: AbortSignal.timeout(15000),
		});

		if (pull.status === 429) {
			try {
				await pull.body?.cancel();
			} catch {}
			return { error: "Rate-limited" };
		}

		if ((pull.status === 400 || pull.status === 401) && !refresh) {
			try {
				await pull.body?.cancel();
			} catch {}
			return await TidalOpen(que, true);
		}

		if (!pull.ok) {
			try {
				await pull.body?.cancel();
			} catch {}
			return { data: null };
		}

		const res: any = await pull.json();
		const data: any = {};
		for (const key in res) {
			if (["queryId", "contentTypeFilters"].includes(key)) continue;
			data[key] = res[key]?.items || res[key];
		}
		return { data };
	} catch {
		return null;
	}
};
export const Genius = async function Genius(que: string) {
	if (!que) return null;
	try {
		const [per, per2] = await Promise.all([
			fetch(`https://genius.com/api/search/song?&per_page=10&q=${encodeURIComponent(que)}`, {
				headers: commonHeaders,
			}),
			fetch(`https://genius.com/api/search/multi?q=${encodeURIComponent(que)}`, {
				headers: commonHeaders,
			}),
		]);

		const [data, data2] = await Promise.all([per.status === 200 ? per.json() : Promise.resolve(null), per2.status === 200 ? per2.json() : Promise.resolve(null)]);

		const hits = (data as any)?.response?.hits || (data as any)?.response?.sections?.[0]?.hits || [];
		const sections = (data2 as any)?.response?.sections || [];

		const results = hits.map((hit: any) => ({
			title: hit.result.title,
			fullTitle: hit.result.full_title,
			artist: hit.result.primary_artist.name,
			artistUrl: hit.result.primary_artist.url,
			thumbnail: hit.result.song_art_image_thumbnail_url,
			url: hit.result.url,
			id: hit.result.id,
		}));

		return { data: results, sections };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export function Number_random(min: number, max: number) {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}
function encryptConvo(data: string): string {
	const iv = crypto.randomBytes(12);
	const cipher = crypto.createCipheriv("aes-256-gcm", CONVO_KEY, iv);
	const encrypted = Buffer.concat([cipher.update(data, "utf-8"), cipher.final()]);
	const authTag = cipher.getAuthTag();
	return Buffer.concat([iv, authTag, encrypted]).toString("base64url");
}
function decryptConvo(encoded: string): string {
	const buf = Buffer.from(encoded, "base64url");
	const iv = buf.subarray(0, 12);
	const authTag = buf.subarray(12, 28);
	const encrypted = buf.subarray(28);
	const decipher = crypto.createDecipheriv("aes-256-gcm", CONVO_KEY, iv);
	decipher.setAuthTag(authTag);
	return decipher.update(encrypted) + decipher.final("utf-8");
}
const getGeminiWiz = async () => {
	if (geminiWiz && geminiWiz.expire > Date.now()) return geminiWiz;
	try {
		const res = await fetch("https://gemini.google.com/app", {
			headers: commonHeaders,
		});
		const text = await res.text();
		const fSid = text.match(/"FdrFJe":"(.*?)"/)?.[1];
		const bl = text.match(/"cfb2h":"(.*?)"/)?.[1];
		const at = text.match(/"SNlM0e":"(.*?)"/)?.[1] || null;
		if (!fSid || !bl) return null;
		geminiWiz = { fSid, bl, at, expire: Date.now() + 21600 * 1000 };
		if (res.headers.getSetCookie) {
			geminiCookies = normalizeCookies(res.headers.getSetCookie());
		} else {
			geminiCookies = normalizeCookies(res.headers.get("set-cookie"));
		}
	} catch {
		return null;
	}
	return geminiWiz;
};
export const Gemini = async function Gemini(que: string, convo: any, retry: number = 0) {
	if (!que) return null;

	let objectbody: any = { cid: null, rid: null, rcid: null, cookies: null };
	let parsebody = null;
	let lastUUID: string | null = null;

	if (convo) {
		try {
			parsebody = JSON.parse(decryptConvo(convo));
		} catch {
			return { error: "JSON parsing error" };
		}
	}

	if (convo != null && typeof parsebody === "object") {
		objectbody["cid"] = parsebody?.cid;
		objectbody["rid"] = parsebody?.rid;
		objectbody["rcid"] = parsebody?.rcid;
		lastUUID = parsebody?.contentUUID;
	}

	if (!lastUUID) lastUUID = crypto.randomUUID().toUpperCase();
	const inner = new Array(97).fill(null);
	inner[0] = [que, 0, null, null, null, null, 0];
	inner[1] = ["en-US"];
	inner[2] = [objectbody.cid || "", objectbody.rid || "", objectbody.rcid || "", null, null, null, null, null, null, ""];
	inner[3] = "";
	const gTa = crypto.randomBytes(16).toString("hex");
	inner[4] = gTa;
	inner[6] = [1];
	inner[7] = 1;
	inner[10] = 1;
	inner[11] = 0;
	inner[17] = [[0]];
	inner[18] = 0;
	inner[27] = 1;
	inner[30] = [4];
	inner[41] = [2];
	inner[53] = 0;
	inner[59] = geminiClientUuid;
	inner[61] = [];
	inner[68] = 2;
	inner[79] = 6;
	inner[91] = 0;
	inner[96] = 0;
	const fTa = await bat_2uw(que, gTa, objectbody.cid); // PoW
	if (fTa) inner[3] = fTa;
	let reqPayload = `f.req=${encodeURIComponent(JSON.stringify([null, JSON.stringify(inner)]))}&`;

	const wiz = await getGeminiWiz();
	if (wiz?.at) reqPayload += `at=${encodeURIComponent(wiz.at)}&`;
	const qCookies = geminiCookies;
	geminiReqId = (geminiReqId + 1) % 100000;
	let geminiQuery = `hl=en-US&_reqid=${geminiReqId}&rt=c`;
	if (wiz) {
		geminiQuery = `bl=${encodeURIComponent(wiz!.bl)}&f.sid=${encodeURIComponent(wiz!.fSid)}&${geminiQuery}`;
	}
	const req = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?${geminiQuery}`, {
		method: "POST",
		headers: {
			...commonHeaders,
			...(qCookies ? { Cookie: qCookies } : {}),
			Accept: "*/*",
			"Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
			Referer: "https://gemini.google.com",
			Origin: "https://gemini.google.com",
			"x-goog-ext-525001261-jspb": `[1,null,null,null,"cf41b0e0dd7d53e5",null,null,0,[4,6,4,6],null,null,1,null,null,6,null,"${lastUUID}"]`,
			"x-goog-ext-525005358-jspb": `["${geminiClientUuid}",1]`,
			"x-goog-ext-73010989-jspb": "[0]",
			"x-goog-ext-73010990-jspb": "[0,0,0]",
			"Sec-Fetch-Dest": "empty",
			"Sec-Fetch-Mode": "cors",
			"Sec-Fetch-Site": "same-origin",
			"X-Same-Domain": "1",
		},
		body: reqPayload,
	});

	if (req.url.includes("google.com/sorry")) {
		return {
			error: "Google asking to verify you're not a bot",
		};
	}
	if (req.status === 400) {
		if (retry >= 2) {
			if (convo) {
				return await Gemini(que, null, retry);
			}
			return { error: "Timeout / Bad Request" };
		}
		await new Promise((r) => setTimeout(r, GEMINI_RETRY_COOLDOWN_MS));
		return await Gemini(que, convo, retry + 1);
	}
	if (req.status === 429) {
		if (retry >= 2) return { error: "Rate-limited" };
		await new Promise((r) => setTimeout(r, GEMINI_RETRY_COOLDOWN_MS));
		return await Gemini(que, convo, retry + 1);
	}
	if (req.status === 403) {
		return {
			error: "Blocked / Geo-restricted",
		};
	}

	const resText = await req.text();
	let response;
	let finalres: any;
	let errorCode: number | null = null;

	try {
		const lines = resText.split("\n");
		let innerData;

		for (const line of lines) {
			const trimmed = line.trim();
			if (trimmed.charCodeAt(0) !== 91) continue;
			try {
				const parsed = JSON.parse(trimmed);
				const items = Array.isArray(parsed[0]) ? parsed : [parsed];
				for (const dt of items) {
					if (dt?.[0] !== "wrb.fr") continue;
					const check = JSON.parse(dt[2]);
					if (check?.[4]?.[0]?.[8]?.[0] === 2) {
						innerData = check;
					}
					if (!errorCode) {
						errorCode = check?.[5]?.[2]?.[0]?.[1]?.[0] ?? dt?.[5]?.[2]?.[0]?.[1]?.[0] ?? null;
					}
					if (innerData) break;
				}
			} catch {}
			if (innerData) break;
		}

		if (errorCode === 1060) {
			const err = getGeminiError(1060);
			hwo_6qi();
			return {
				isFallback: retry !== 0,
				response: null,
				error: err?.message || null,
				code: 1060,
				data: {
					responseInfo: {
						sessionId: wiz?.fSid || null,
						id: finalres ? finalres[4]?.[0]?.[0]?.split("_")?.[1] || null : null,
						language: finalres ? finalres[4]?.[0]?.[9] || null : null,
						pow: fTa || null,
					},
					conversation: finalres ? encryptConvo(JSON.stringify(objectbody)) : null,
					expire: finalres ? String(geminiWiz?.expire) : null,
					model: "gemini-3.5-flash-lite",
				},
			};
		}

		if (!innerData) {
			if (retry >= 2) {
				if (convo) {
					return await Gemini(que, null, retry);
				}
				// No data after retries: fall through and attach the error to responseBody.
			} else {
				await new Promise((r) => setTimeout(r, GEMINI_RETRY_COOLDOWN_MS));
				return await Gemini(que, convo, retry + 1);
			}
		} else {
			objectbody.cid = (innerData as any)[1][0];
			objectbody.rid = (innerData as any)[1][1];
			objectbody.rcid = (innerData as any)[4][0][0];
			objectbody.contentUUID = lastUUID;

			finalres = innerData as any;

			response = (finalres[4]?.[0]?.[12]?.[1]?.[0]?.[0]?.[0]?.[0] ?? finalres[4]?.[0]?.[1]?.[0]) || null;
		}
	} catch (e) {
		console.error(e);
		response = null;
	}

	const errorInfo = getGeminiError(errorCode);

	const responseBody = {
		isFallback: retry !== 0,
		response: response ?? null,
		error: errorInfo?.message || null,
		code: errorInfo?.code || null,
		data: {
			responseInfo: {
				sessionId: wiz?.fSid || null,
				id: finalres ? finalres[4]?.[0]?.[0]?.split("_")?.[1] || null : null,
				language: finalres ? finalres[4]?.[0]?.[9] || null : null,
				pow: fTa || null,
			},
			conversation: finalres ? encryptConvo(JSON.stringify(objectbody)) : null,
			expire: finalres ? String(geminiWiz?.expire) : null,
			model: "gemini-3.5-flash-lite",
		},
	};

	return responseBody;
};
function getGeminiError(code: number | null) {
	switch (code) {
		case 13:
			return {
				message: "Can't process this due high-demand model, rate-limited or bad request",
				code,
			};
		case 1097:
			return {
				message: "Can't continue this conversation. Gemini might block this request",
				code,
			};
		case 1076:
			return { message: "Timeout / Bad Request", code };
		case 1060:
			return { message: "Google - Sign in to confirm you're not a bot", code };
		case 1096:
		case 1100:
		case 1152:
			return {
				message: "Can't continue this conversation. Try again but without conversation id",
				code,
			};
		default:
			return code != null ? { message: "Can't continue stream response", code } : null;
	}
}
const indonesianLangCode = (lower: string): string | null => {
	const direct = langNameAliases[lower];
	if (direct) return direct;
	try {
		if (!idLangNameCache) {
			idLangNameCache = new Map();
			const display = new Intl.DisplayNames(["id"], { type: "language" });
			for (const l of listcodes) {
				try {
					const name = display.of(l.code);
					if (typeof name === "string") {
						const key = name.toLowerCase();
						if (!idLangNameCache.has(key)) idLangNameCache.set(key, l.code);
					}
				} catch {
					// code not supported by DisplayNames, skip
				}
			}
		}
		return idLangNameCache.get(lower) || null;
	} catch {
		return null;
	}
};
export const findLangCode = (input?: string): string | null => {
	if (!input) return null;
	const lower = input.toLowerCase();
	const byCode = listcodes.find((l) => l.code.toLowerCase() === lower);
	if (byCode) return byCode.code;
	const byAlias = indonesianLangCode(lower);
	if (byAlias) return byAlias;
	const byName = listcodes.find((l) => l.name.toLowerCase() === lower);
	if (byName) return byName.code;
	const byPartial = listcodes.find((l) => l.name.toLowerCase().includes(lower));
	if (byPartial) return byPartial.code;
	return null;
};
const translateBuildResult = (que: string, lFrom: string | undefined, lTo: string | undefined, sourceLang: string, targetLang: string, translatedText: string, detectedSrc: string | null, kind: string, accuracy: any = null) => {
	const src = detectedSrc || sourceLang;
	return {
		response: translatedText,
		data: {
			query: que,
			fromLang: [src, listcodes.find((l) => l.code === src)?.name || src],
			toLang: [targetLang, listcodes.find((l) => l.code === targetLang)?.name || targetLang],
			translateType: [lFrom && lTo ? "specific" : "auto", kind],
			accuracy: accuracy ?? "",
		},
	};
};
const translateWebFallback = async (text: string, sl: string, tl: string): Promise<{ text: string; src: string | null } | null> => {
	try {
		const wiz = await getGoogleTtsWiz();
		const rpcId = "MkEWBc";
		const query = new URLSearchParams({
			rpcids: rpcId,
			"f.sid": wiz.fSid,
			bl: wiz.bl,
			hl: "en-US",
			"soc-app": "1",
			"soc-platform": "1",
			"soc-device": "1",
			_reqid: String(Math.floor(1000 + Math.random() * 9000)),
			rt: "c",
		});
		const body = new URLSearchParams();
		body.set("f.req", JSON.stringify([[[rpcId, JSON.stringify([[text, sl, tl, true], [null]]), null, "generic"]]]));
		if (wiz.at) body.set("at", wiz.at);
		const res = await fetch("https://translate.google.com/_/TranslateWebserverUi/data/batchexecute?" + query.toString(), {
			method: "POST",
			headers: {
				"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
				...commonHeaders,
				...(googleTtsCookies ? { Cookie: googleTtsCookies } : {}),
			},
			body: body.toString(),
		});
		if (!res.ok) return null;
		const respText = await res.text();
		const m = respText.match(/\d+/);
		if (!m) return null;
		const start = (m.index ?? 0) + m[0].length;
		const envelopes = JSON.parse(respText.slice(start, start + Number(m[0])));
		const payloadStr = envelopes?.[0]?.[2];
		if (!payloadStr) return null;
		const parsed = JSON.parse(payloadStr);
		const segs = parsed?.[1]?.[0]?.[0]?.[5];
		let out = "";
		if (Array.isArray(segs)) {
			for (const obj of segs) if (obj?.[0]) out += obj[0];
		} else {
			out = String(parsed?.[1]?.[0]?.[0]?.[0] || "");
		}
		if (!out) return null;
		const src = parsed?.[2] || parsed?.[1]?.[3] || null;
		return { text: out, src: typeof src === "string" ? src : null };
	} catch {
		return null;
	}
};
const translateDictFallback = async (text: string, sl: string, tl: string): Promise<{ text: string; src: string | null } | null> => {
	try {
		const res = await fetch("https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=" + sl + "&tl=" + tl + "&q=" + encodeURIComponent(text), {
			headers: { ...commonHeaders, Referer: "https://translate.google.com/" },
		});
		if (!res.ok) return null;
		const data: any = await res.json().catch(() => null);
		const out = String(data?.[0]?.[0] || "");
		if (!out) return null;
		const src = typeof data?.[0]?.[1] === "string" ? data[0][1] : null;
		return { text: out, src };
	} catch {
		return null;
	}
};
const translateAtFallback = async (
	text: string,
	sl: string,
	tl: string,
): Promise<{
	text: string;
	src: string | null;
	conf: number | null;
} | null> => {
	try {
		const res = await fetch("https://translate.googleapis.com/translate_a/single?client=at&sl=" + sl + "&tl=" + tl + "&dt=t&q=" + encodeURIComponent(text), {
			headers: commonHeaders,
		});
		if (!res.ok) return null;
		const data: any = await res.json().catch(() => null);
		const segs = Array.isArray(data?.[0]) ? data[0] : null;
		let out = "";
		if (segs) for (const s of segs) if (s?.[0]) out += s[0];
		if (!out) return null;
		const src = typeof data?.[2] === "string" ? data[2] : null;
		const nested = Array.isArray(data?.[8]?.[0]?.[2]) ? data[8][0][2][0] : null;
		const conf = typeof nested === "number" ? nested : typeof data?.[6] === "number" ? data[6] : null;
		return { text: out, src, conf };
	} catch {
		return null;
	}
};
const translateCloudFallback = async (text: string, sl: string, tl: string): Promise<{ text: string; src: string | null } | null> => {
	try {
		const key = process.env.GOOG_EX || "";
		const rx = process.env.GOOG_RX || "";
		if (!key) return null;
		const res = await fetch("https://translation.googleapis.com/language/translate/v2", {
			method: "POST",
			headers: {
				...commonHeaders,
				"Content-Type": "application/json; charset=utf-8",
				Referer: rx,
				"X-Goog-Api-Key": key,
			},
			body: JSON.stringify({
				q: text,
				target: tl,
				...(sl !== "auto" ? { source: sl } : {}),
				format: "text",
			}),
		});
		if (!res.ok) return null;
		const data: any = await res.json().catch(() => null);
		const t = data?.data?.translations?.[0];
		const out = decodeHTML(String(t?.translatedText || ""));
		if (!out) return null;
		const src = typeof t?.detectedSourceLanguage === "string" ? t.detectedSourceLanguage : sl !== "auto" ? sl : null;
		return { text: out, src };
	} catch {
		return null;
	}
};
export const Translate = async function Translate(que: string, from?: string, to?: string) {
	if (!que) return null;

	const lFrom = from?.toLowerCase();
	const lTo = to?.toLowerCase();

	const sourceLang = findLangCode(lFrom) || "auto";
	const targetLang = findLangCode(lTo) || "en";

	let lastStatus: number | null = null;
	try {
		const response = await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=" + sourceLang + "&tl=" + targetLang + "&dt=t&dt=bd&dj=1&q=" + encodeURIComponent(que), {
			headers: commonHeaders,
		});
		if (response.status === 200) {
			const data: any = await response.json().catch(() => null);
			let translatedText = "";
			if (data?.sentences) {
				translatedText = data.sentences.map((s: any) => s.trans).join("");
			}
			if (translatedText) {
				return translateBuildResult(que, lFrom, lTo, sourceLang, targetLang, translatedText, data.src || sourceLang, "flash", data?.ld_result?.srclangs_confidences?.[0] ? new String(data.ld_result.srclangs_confidences[0] * 100) : null);
			}
			lastStatus = 200;
		} else {
			lastStatus = response.status;
		}
	} catch {
		lastStatus = lastStatus ?? null;
	}

	const web = await translateWebFallback(que, sourceLang, targetLang);
	if (web) return translateBuildResult(que, lFrom, lTo, sourceLang, targetLang, web.text, web.src || sourceLang, "web");

	const dict = await translateDictFallback(que, sourceLang, targetLang);
	if (dict) return translateBuildResult(que, lFrom, lTo, sourceLang, targetLang, dict.text, dict.src || sourceLang, "dict");

	const at = await translateAtFallback(que, sourceLang, targetLang);
	if (at) return translateBuildResult(que, lFrom, lTo, sourceLang, targetLang, at.text, at.src || sourceLang, "at", at.conf !== null ? new String(at.conf * 100) : null);

	const cloud = await translateCloudFallback(que, sourceLang, targetLang);
	if (cloud) return translateBuildResult(que, lFrom, lTo, sourceLang, targetLang, cloud.text, cloud.src || sourceLang, "cloud");

	if (lastStatus !== null && lastStatus !== 200) {
		return {
			error: lastStatus + " - Can't process this",
		};
	}
	return null;
};
function cleanTranscriptText(text: any) {
	return decodeHTML(
		String(text || "")
			.replace(/<[^>]+>/g, "")
			.replace(/\n/g, " "),
	)
		.replace(/\s+/g, " ")
		.trim();
}
function getYoutubeiText(value: any) {
	if (!value) return "";
	if (typeof value === "string") return value;
	if (typeof value.text === "string") return value.text;
	if (typeof value.simpleText === "string") return value.simpleText;
	if (Array.isArray(value.runs)) return value.runs.map((run: any) => run.text || "").join("");
	if (typeof value.toString === "function" && value.toString !== Object.prototype.toString) return value.toString();
	return "";
}
function parseHlsAttributes(line: string) {
	const attrs: Record<string, string> = {};
	const re = /([A-Z0-9-]+)=("([^"]*)"|[^,]*)/g;
	let match;
	while ((match = re.exec(line)) !== null) {
		attrs[match[1]] = match[3] ?? match[2];
	}
	return attrs;
}
export const extractYoutubePageJson = (html: string, variable: string) => {
	if (typeof html !== "string" || !html) return null;
	const match = new RegExp(`(?:var\\s+)?${variable}\\s*=\\s*`).exec(html);
	if (!match) return null;
	let start = match.index + match[0].length;
	while (start < html.length && /\s/.test(html[start]!)) start++;
	if (html[start] !== "{") return null;
	let depth = 0;
	let inString = false;
	let escaped = false;
	for (let i = start; i < html.length; i++) {
		const ch = html[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === '"') inString = false;
			continue;
		}
		if (ch === '"') inString = true;
		else if (ch === "{") depth++;
		else if (ch === "}") {
			depth--;
			if (depth === 0) {
				try {
					return JSON.parse(html.slice(start, i + 1));
				} catch {
					return null;
				}
			}
		}
	}
	return null;
};
const collectYoutubeRenderers = (node: any, key: string, out: any[] = [], depth = 0): any[] => {
	if (!node || typeof node !== "object" || depth > 40) return out;
	if (Array.isArray(node)) {
		for (const child of node) collectYoutubeRenderers(child, key, out, depth + 1);
		return out;
	}
	for (const [name, value] of Object.entries(node)) {
		if (name === key && value) out.push(value);
		collectYoutubeRenderers(value, key, out, depth + 1);
	}
	return out;
};
const formatYoutubePublishDate = (value: any) => {
	if (!value || typeof value !== "string") return null;
	const parsed = new Date(value);
	if (isNaN(parsed.getTime())) return null;
	return parsed.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC",
	});
};
const formatYoutubeDuration = (value: any): string | null => {
	if (value === null || value === undefined || value === "") return null;
	let total = 0;
	if (typeof value === "string" && /^P/i.test(value)) {
		const m = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/i.exec(value);
		if (!m) return null;
		total = Number(m[1] || 0) * 86400 + Number(m[2] || 0) * 3600 + Number(m[3] || 0) * 60 + Number(m[4] || 0);
	} else {
		total = Number(value);
	}
	if (!Number.isFinite(total) || total <= 0) return null;
	const s = Math.floor(total);
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = s % 60;
	return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
};
const buildYoutubeOwnerUrls = (paths: any): string[] | null => {
	const list = (Array.isArray(paths) ? paths : [paths]).filter((p) => typeof p === "string" && p);
	if (!list.length) return null;
	return Array.from(new Set(list.map((p: string) => (HTTP_URL_RE.test(p) ? p : "https://www.youtube.com" + p))));
};
const buildYoutubeFeeds = (initialData: any) => {
	const renderers = collectYoutubeRenderers(initialData, "endScreenVideoRenderer");
	const seen = new Set<string>();
	const feeds: any[] = [];
	for (const item of renderers) {
		const rId = item?.videoId;
		if (!rId || !/^[A-Za-z0-9_-]{11}$/.test(rId) || seen.has(rId)) continue;
		seen.add(rId);
		const thumbs = item?.thumbnail?.thumbnails || [];
		const byline = item?.shortBylineText?.runs || [];
		feeds.push({
			videoId: rId,
			url: "https://www.youtube.com/watch?v=" + rId,
			altUrl: "https://www.youtube.com/watch?v=" + rId,
			title: item?.title?.simpleText || getYoutubeiText(item?.title) || null,
			thumbnail: thumbs[thumbs.length - 1]?.url || "https://i.ytimg.com/vi/" + rId + "/hq720.jpg",
			owner: {
				name: byline.map((run: any) => run?.text || "").join("") || null,
				url: buildYoutubeOwnerUrls(byline.map((run: any) => run?.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl || run?.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || null)),
				avatar: null,
			},
		});
	}
	return feeds;
};
const buildYoutubeData = (challenge: any, source: any) => ({
	_challenge: challenge,
	data: {
		videoId: source.videoId,
		thumbnail: "https://i.ytimg.com/vi/" + source.videoId + "/maxresdefault.jpg",
		previewThumbnail: "https://i.ytimg.com/vi/" + source.videoId + "/maxres1.jpg",
		title: source.title || null,
		description: source.description || null,
		releaseDate: source.releaseDate || null,
		duration: source.duration ?? null,
		isLive: source.isLive === true,
		viewCount: String(source.viewCount || 0),
		owners: {
			name: source.ownerName || null,
			url: source.ownerUrl || null,
			avatar: source.ownerAvatars?.length ? Array.from(new Set(source.ownerAvatars)) : null,
		},
		tags: (source.keywords || []).map((tag: string) => ({
			text: tag,
			url: "https://www.youtube.com/hashtag/" + encodeURIComponent(tag),
		})),
		feeds: source.feeds || [],
		captions: source.captions || [],
	},
});
const youtubeMetaFromHtml = (html: string) => {
	const map = new Map<string, string>();
	const tags: string[] = [];
	for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
		const tag = match[0];
		const key = /\b(?:property|name|itemprop)=["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
		const content = /\bcontent=["']([^"']*)["']/i.exec(tag)?.[1];
		if (!key || content === undefined) continue;
		const value = decodeHTML(content).replace(WS_COLLAPSE_RE, " ").trim();
		if (!value) continue;
		if (key === "og:video:tag") tags.push(value);
		else if (!map.has(key)) map.set(key, value);
	}
	const meta = (key: string): string | null => map.get(key) || null;
	return {
		title: meta("og:title") || meta("title"),
		description: meta("og:description") || meta("description"),
		date: meta("datepublished") || meta("og:video:release_date"),
		duration: meta("og:video:duration") || meta("duration"),
		viewCount: meta("interactioncount"),
		tags,
	};
};
const youtubeText = (node: any): string | null => {
	if (!node) return null;
	if (typeof node === "string") return node;
	if (typeof node.simpleText === "string" && node.simpleText) return node.simpleText;
	if (Array.isArray(node.runs)) {
		const text = node.runs.map((r: any) => r?.text || "").join("");
		if (text) return text;
	}
	return null;
};
export const buildYoutubePartialData = (videoId: string, playerResponse: any, initialData: any, html: string) => {
	const details = playerResponse?.videoDetails || {};
	const microformat = playerResponse?.microformat?.playerMicroformatRenderer || {};
	const primary = collectYoutubeRenderers(initialData, "videoPrimaryInfoRenderer")[0] || {};
	const secondary = collectYoutubeRenderers(initialData, "videoSecondaryInfoRenderer")[0] || {};
	const owner = collectYoutubeRenderers(initialData, "videoOwnerRenderer")[0] || {};
	const meta = youtubeMetaFromHtml(html);

	const id = details.videoId || microformat.videoId || videoId;
	const title = details.title || youtubeText(microformat.title) || youtubeText(primary.title) || meta.title;
	if (!id || !title) return null;

	const viewRaw = details.viewCount || microformat.viewCount || primary.viewCount?.videoViewCountRenderer?.originalViewCount || primary.viewCount?.videoViewCountRenderer?.viewCount?.simpleText || meta.viewCount || 0;
	const viewCount = Number(String(viewRaw).replace(/[^\d]/g, "")) || 0;

	const description = details.shortDescription || youtubeText(microformat.description) || secondary.attributedDescription?.content || youtubeText(secondary.description) || meta.description || null;

	const ownerName = microformat.ownerChannelName || youtubeText(owner.title) || details.author || null;
	const ownerUrl = owner.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl || owner.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || microformat.ownerProfileUrl || null;

	return {
		...buildYoutubeData(null, {
			videoId: id,
			title,
			description,
			releaseDate: formatYoutubePublishDate(microformat.publishDate || microformat.uploadDate || meta.date) || primary.dateText?.simpleText || null,
			duration: formatYoutubeDuration(details.lengthSeconds || microformat.lengthSeconds || meta.duration),
			isLive: !!details.isLiveContent || !!microformat.liveBroadcastDetails?.isLiveNow,
			viewCount,
			ownerName,
			ownerUrl: buildYoutubeOwnerUrls([ownerUrl]),
			ownerAvatars: (owner.thumbnail?.thumbnails || []).map((t: any) => t?.url?.replace(/=s\d+.*/, "=s0")).filter(Boolean),
			keywords: details.keywords || meta.tags || [],
			feeds: buildYoutubeFeeds(initialData),
			captions: [],
		}),
		_partial: true,
	};
};
const normalizeYoutubeCaptions = (tracks: any[], poToken: string) =>
	tracks
		.filter((track: any) => track?.baseUrl || track?.base_url)
		.map((track: any) => ({
			rawName: track.name,
			name: cleanTranscriptText(getYoutubeiText(track.name)),
			languageCode: track.languageCode || track.language_code || null,
			kind: track.kind || null,
			isTranslatable: !!(track.isTranslatable ?? track.is_translatable),
			url: withYoutubePoToken(track.baseUrl || track.base_url, poToken),
		}));
async function getYoutubeLiveCaptions(hlsUrl: string | null | undefined) {
	if (!hlsUrl) return [];
	try {
		const response = await fetch(hlsUrl);
		if (!response.ok) return [];
		const manifest = await response.text();
		return manifest
			.split("\n")
			.filter((line) => line.includes("#EXT-X-MEDIA") && line.includes("TYPE=SUBTITLES"))
			.map((line) => {
				const attrs = parseHlsAttributes(line);
				const uri = attrs.URI ? new URL(attrs.URI, hlsUrl).toString() : null;
				return {
					name: attrs.NAME || attrs.LANGUAGE || null,
					languageCode: attrs.LANGUAGE || null,
					kind: "live",
					isTranslatable: false,
					url: uri,
					content: null,
				};
			})
			.filter((track) => track.url);
	} catch {
		return [];
	}
}
export const infoYoutube = async function infoYoutube(que: string, options?: { allowPartial?: boolean }) {
	let videoId = que.match(/(?:[?&]v(?:i)?=|(?:^|\/)(?:youtu\.be|v|vi|u\/\w|embed|shorts|watch|live|source)\/)([A-Za-z0-9_-]{11})(?=$|[?#&/])/)?.[1];
	videoId = videoId || undefined;
	if (!videoId) return null;
	// Default on: a gated page still carries usable metadata, and callers can
	// opt out with { allowPartial: false } when they need the raw error.
	const allowPartial = options?.allowPartial !== false;

	try {
		// Prime poToken cache so content token binds to this session's visitor data.
		await ensurePoToken();
		const page = await fetchYoutubeWithRetry(
			async () => {
				await getYoutubeVisitorKey();
				return await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
					headers: {
						...commonHeaders,
						...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
					},
				});
			},
			async (response) => {
				const res: any = await response.text();
				const ytInitialPlayerResponse = extractYoutubePageJson(res, "ytInitialPlayerResponse");
				const ytInitialData = extractYoutubePageJson(res, "ytInitialData");
				// A gated page can omit the player response entirely; ytInitialData
				// and <meta> tags still carry metadata, so only fail when both miss.
				if (!ytInitialPlayerResponse && !ytInitialData) {
					throw new Error("YouTube returned no page data");
				}
				return { ytInitialPlayerResponse, ytInitialData, html: res };
			},
			"infoYoutube",
		);
		if (!page.ok || !page.data) return { error: "Rate-limited" };

		const { ytInitialPlayerResponse, ytInitialData, html: pageHtml } = page.data;

		const playability = ytInitialPlayerResponse?.playabilityStatus || {};
		if (playability.status && playability.status !== "OK") {
			const reason = playability.reason || playability.subreason || playability.status;
			if (allowPartial) {
				const partial = buildYoutubePartialData(videoId, ytInitialPlayerResponse, ytInitialData, pageHtml);
				if (partial?.data?.title) return partial;
			}
			return { error: reason };
		}
		if (!ytInitialPlayerResponse?.videoDetails?.videoId) {
			const reason = YT_BOT_CHECK_RE.test(pageHtml) ? "Sign in to confirm you're not a bot" : "YouTube returned an invalid info response";
			if (allowPartial) {
				const partial = buildYoutubePartialData(videoId, ytInitialPlayerResponse, ytInitialData, pageHtml);
				if (partial?.data?.title) return partial;
			}
			return { error: reason };
		}

		const poToken = await getYoutubeCaptionPoToken(videoId);
		const challenge = getYoutubeChallengeObject(videoId, poToken);

		const details = ytInitialPlayerResponse.videoDetails || {};
		const microformat = ytInitialPlayerResponse.microformat?.playerMicroformatRenderer || {};
		const streaming = ytInitialPlayerResponse.streamingData || {};

		const captions: any[] = normalizeYoutubeCaptions(ytInitialPlayerResponse.captions?.playerCaptionsTracklistRenderer?.captionTracks || [], poToken);
		const isLive = !!details.isLiveContent || !!playability.liveStreamability;

		const ownerRenderer = collectYoutubeRenderers(ytInitialData, "videoOwnerRenderer")[0] || {};

		return buildYoutubeData(challenge, {
			videoId: details.videoId,
			title: details.title || null,
			description: details.shortDescription || null,
			releaseDate: formatYoutubePublishDate(microformat.publishDate || microformat.uploadDate),
			duration: formatYoutubeDuration(details.lengthSeconds || microformat.lengthSeconds),
			isLive,
			viewCount: details.viewCount || 0,
			ownerName: ownerRenderer.title?.simpleText || details.author || null,
			ownerUrl: buildYoutubeOwnerUrls([ownerRenderer.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl || ownerRenderer.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || null]),
			ownerAvatars: (ownerRenderer.thumbnail?.thumbnails || []).map((thumbnail: any) => thumbnail?.url?.replace(/=s\d+.*/, "=s0")).filter(Boolean),
			keywords: details.keywords || [],
			feeds: buildYoutubeFeeds(ytInitialData),
			captions: captions.length || !isLive ? captions : await getYoutubeLiveCaptions(streaming.hlsManifestUrl),
		});
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoYoutubeChannel = async function infoYoutubeChannel(url: string, deepFetch: boolean = false): Promise<any> {
	if (!url) return null;

	const match = url.match(/^(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/(channel\/|c\/|user\/|@)([a-zA-Z0-9_\-.]+)/);
	if (!match) return null;

	const prefix = match[1];
	const identifier = match[2];
	const requestUrl = `https://www.youtube.com/${prefix}${identifier}`;

	try {
		await ensurePoToken();
		const pageResult = await fetchYoutubeWithRetry(
			async () => {
				await getYoutubeVisitorKey();
				return await fetch(requestUrl, {
					headers: {
						...commonHeaders,
						...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
					},
				});
			},
			parseYoutubeInitialDataResponse,
			"infoYoutubeChannel",
		);

		if (!pageResult.ok) {
			return { error: "Rate-limited" };
		}

		let data: any = pageResult.data;

		if (!data) return { data: null };

		const tabs = data?.contents?.twoColumnBrowseResultsRenderer?.tabs?.map((t: any) => t.tabRenderer || t.expandableTabRenderer).filter(Boolean) || [];

		const header = data?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
		const channelMetadataRenderer = data?.metadata?.channelMetadataRenderer;
		const microformatRenderer = data?.microformat?.microformatDataRenderer;
		const channelDescription = channelMetadataRenderer?.description || microformatRenderer?.description;

		const channelLinks: any[] = [];
		const metadataRows = header?.metadata?.contentMetadataViewModel?.metadataRows || [];
		metadataRows.forEach((row: any) => {
			row?.metadataParts?.forEach((part: any) => {
				const linkModel = part?.text?.contentMetadataAndSelectedTextViewModel?.selectedText?.contentMetadataSelectedTextModel?.linkViewModel || part?.text?.contentMetadataAndSelectedTextViewModel?.text?.contentMetadataSelectedTextModel?.linkViewModel;
				if (linkModel) {
					channelLinks.push({
						title: linkModel.text || part?.text?.contentMetadataAndSelectedTextViewModel?.text?.content,
						url: linkModel.href || linkModel.onTap?.innertubeCommand?.commandMetadata?.webCommandMetadata?.url,
					});
				}
			});
		});

		const channelMetadata: any = {};

		const extractData = (obj: any) => {
			if (!obj || typeof obj !== "object") return;

			const link = obj.aboutChannelExternalLinkViewModel || obj.channelExternalLinkViewModel;
			if (link) {
				const title = link.title?.content || link.text;
				const url = link.link?.content || link.href;
				if (url && !channelLinks.some((l) => l.url === url)) {
					channelLinks.push({ title: title || "Link", url });
				}
			}

			const meta = obj.aboutChannelViewModel || obj.aboutChannelRenderer?.metadata?.aboutChannelViewModel;
			if (meta) {
				if (meta.country) channelMetadata["location"] = meta.country;
				if (meta.joinedDateText?.content || meta.joinedDateText) {
					const dateStr = (meta.joinedDateText.content || meta.joinedDateText).replace(/^Joined\s+/i, "").trim();
					const timestamp = Date.parse(dateStr);
					if (!isNaN(timestamp)) {
						channelMetadata["joinTimestamp"] = String(Math.floor(timestamp / 1000));
					} else {
						channelMetadata["joinTimestamp"] = meta.joinedDateText.content || meta.joinedDateText;
					}
				}
				if (meta.subscriberCountText) channelMetadata["subscriberCount"] = String(parseAbbreviatedNumber(meta.subscriberCountText));
				if (meta.videoCountText) channelMetadata["videoCount"] = String(parseAbbreviatedNumber(meta.videoCountText));
				if (meta.viewCountText) channelMetadata["viewCount"] = String(parseAbbreviatedNumber(meta.viewCountText));
				if (meta.canonicalChannelUrl) channelMetadata["canonicalUrl"] = meta.canonicalChannelUrl.replace(/^http:\/\//i, "https://");
			}

			if (obj.primaryLinks || obj.secondaryLinks) {
				const links = [...(obj.primaryLinks || []), ...(obj.secondaryLinks || [])];
				links.forEach((l: any) => {
					const title = l.title?.simpleText;
					const url = l.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url;
					if (url && !channelLinks.some((lk) => lk.url === url)) {
						channelLinks.push({ title: title || "Link", url });
					}
				});
			}

			const banner = obj.banner?.thumbnails || obj.imageBannerViewModel?.image?.thumbnail?.thumbnails || obj.imageBannerViewModel?.image?.sources;
			if (banner && !channelMetadata["banner"]) {
				channelMetadata["banner"] = banner;
			}

			if (Array.isArray(obj)) {
				obj.forEach((item) => extractData(item));
			} else {
				for (const key in obj) extractData(obj[key]);
			}
		};

		const getBadgeType = (badgeId: string): string | null => {
			if (!badgeId) return null;
			const validBadges = ["CHECK_CIRCLE_THICK", "CHECK_CIRCLE_FILLED", "VERIFIED", "VERIFIED_BADGE", "OFFICIAL_ARTIST", "AUDIO_BADGE", "MUSIC_OFFICIAL_ARTIST", "OFFICIAL_ARTIST_BADGE"];
			return validBadges.includes(badgeId) ? badgeId : null;
		};

		const c4Header = data?.header?.c4TabbedHeaderRenderer;
		if (c4Header) {
			if (c4Header.avatar?.thumbnails) channelMetadata["avatar"] = c4Header.avatar.thumbnails;
			if (c4Header.banner?.thumbnails) channelMetadata["banner"] = c4Header.banner.thumbnails;
			if (c4Header.channelHandleText?.runs?.[0]?.text) channelMetadata["handle"] = c4Header.channelHandleText.runs[0].text;

			const badge = c4Header.badges?.map((b: any) => b.metadataBadgeRenderer?.icon?.iconType).find((id: string) => getBadgeType(id));
			if (badge) {
				channelMetadata["verified"] = true;
				channelMetadata["verified_type"] = getBadgeType(badge);
			}
		}

		const modernHeader = data?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
		if (modernHeader) {
			const avatar = modernHeader.image?.decoratedAvatarViewModel?.avatar?.avatarViewModel?.image?.thumbnail?.thumbnails;
			if (avatar) channelMetadata["avatar"] = avatar;

			const banner = data?.header?.pageHeaderRenderer?.banner?.imageBannerViewModel?.image?.thumbnail?.thumbnails || data?.header?.pageHeaderRenderer?.banner?.heroBannerViewModel?.banner?.imageBannerViewModel?.image?.thumbnail?.thumbnails;
			if (banner) channelMetadata["banner"] = banner;

			const title = modernHeader.title?.dynamicTextViewModel?.text?.content;
			if (title) channelMetadata["name"] = title;

			if (!channelMetadata["verified"]) {
				const headerRows = modernHeader.metadata?.contentMetadataViewModel?.metadataRows || [];
				let detectedType: string | null = null;

				headerRows.some((row: any) =>
					row.metadataParts?.some((part: any) => {
						const vm = part.text?.contentMetadataAndSelectedTextViewModel || part.text?.contentMetadataViewModel;
						const renderer = vm?.selectedText?.contentMetadataSelectedTextModel?.badgeViewModel?.badgeViewModel?.badge?.metadataBadgeRenderer || vm?.text?.contentMetadataSelectedTextModel?.badgeViewModel?.badgeViewModel?.badge?.metadataBadgeRenderer;
						const type = getBadgeType(renderer?.icon?.iconType);
						if (type) {
							detectedType = type;
							return true;
						}
						return false;
					}),
				);

				if (!detectedType) {
					const attachmentBadge = modernHeader.title?.dynamicTextViewModel?.text?.attachmentRuns?.map((run: any) => run.element?.type?.imageType?.image?.sources?.[0]?.clientResource?.imageName).find((name: string) => getBadgeType(name));

					if (attachmentBadge) detectedType = getBadgeType(attachmentBadge);
				}

				if (!detectedType) {
					const headerStr = JSON.stringify(modernHeader);
					const match = headerStr.match(/CHECK_CIRCLE_THICK|CHECK_CIRCLE_FILLED|VERIFIED_BADGE|VERIFIED|OFFICIAL_ARTIST|AUDIO_BADGE|MUSIC_OFFICIAL_ARTIST|OFFICIAL_ARTIST_BADGE/i);
					if (match) detectedType = match[0].toUpperCase();
				}

				if (detectedType) {
					channelMetadata["verified"] = true;
					channelMetadata["verified_type"] = detectedType;
				}
			}
		}

		if (channelMetadata["verified"] === undefined) {
			channelMetadata["verified"] = false;
			channelMetadata["verified_type"] = null;
		}

		// Animated banners are a looping video clip under
		// pageHeaderViewModel.background.cinematicContainerViewModel.
		const findVideoBanner = (obj: any, inside = false): any => {
			if (!obj || typeof obj !== "object") return null;
			if (Array.isArray(obj)) {
				for (const item of obj) {
					const found = findVideoBanner(item, inside);
					if (found) return found;
				}
				return null;
			}
			if (inside && obj.playbackCommand) return obj;
			for (const [key, value] of Object.entries(obj)) {
				const found = findVideoBanner(value, inside || key === "videoBannerViewModel");
				if (found) return found;
			}
			return null;
		};
		const videoBannerNode = findVideoBanner(data?.header?.pageHeaderRenderer) || findVideoBanner(modernHeader);
		let bannerVideo: any = null;
		if (videoBannerNode) {
			const watch = videoBannerNode.playbackCommand?.innertubeCommand?.watchEndpoint;
			const clip = watch?.watchEndpointClipConfig?.clipConfig;
			if (watch?.videoId) {
				bannerVideo = {
					videoId: watch.videoId,
					startMs: clip?.startTimeMs !== undefined ? Number(clip.startTimeMs) : null,
					endMs: clip?.endTimeMs !== undefined ? Number(clip.endTimeMs) : null,
				};
			}
		}

		if (!channelMetadata["banner"]) {
			const b1 = data?.header?.pageHeaderRenderer?.banner?.imageBannerViewModel?.image?.thumbnail?.thumbnails || data?.header?.pageHeaderRenderer?.banner?.imageBannerViewModel?.image?.sources;
			const b2 = modernHeader?.banner?.imageBannerViewModel?.image?.thumbnail?.thumbnails || modernHeader?.banner?.imageBannerViewModel?.image?.sources;
			const b3 = data?.header?.c4TabbedHeaderRenderer?.banner?.thumbnails;

			if (b1) channelMetadata["banner"] = b1;
			else if (b2) channelMetadata["banner"] = b2;
			else if (b3) channelMetadata["banner"] = b3;
			else if (bannerVideo) channelMetadata["banner"] = []; // keep animated banner key position like static ones
		}

		if (!channelMetadata["avatar"]) {
			const a1 = channelMetadataRenderer?.avatar?.thumbnails;
			const a2 = microformatRenderer?.thumbnail?.thumbnails;
			if (a1) channelMetadata["avatar"] = a1;
			else if (a2) channelMetadata["avatar"] = a2;
		}

		if (!channelMetadata["name"]) {
			const t1 = channelMetadataRenderer?.title;
			const t2 = microformatRenderer?.title;
			if (t1) channelMetadata["name"] = t1;
			else if (t2) channelMetadata["name"] = t2;
		}

		if (channelMetadataRenderer) {
			if (channelMetadataRenderer.externalId) channelMetadata["channelId"] = channelMetadataRenderer.externalId;
			if (channelMetadataRenderer.vanityChannelUrl) channelMetadata["vanityChannelUrl"] = channelMetadataRenderer.vanityChannelUrl.replace(/^http:\/\//i, "https://");
			if (channelMetadataRenderer.channelUrl) channelMetadata["channelUrl"] = channelMetadataRenderer.channelUrl;
			if (typeof channelMetadataRenderer.isFamilySafe === "boolean") channelMetadata["familySafe"] = channelMetadataRenderer.isFamilySafe;
			if (channelMetadataRenderer.availableCountryCodes) channelMetadata["availableCountries"] = channelMetadataRenderer.availableCountryCodes;
			if (channelMetadataRenderer.keywords) {
				const keywordsStr = channelMetadataRenderer.keywords;
				const keywordsArray = keywordsStr.match(/"[^"]+"|[^\s]+/g)?.map((k: string) => k.replace(/^"|"$/g, "")) || [];
				if (keywordsArray.length > 0) channelMetadata["keywords"] = keywordsArray;
			}
			if (channelMetadataRenderer.avatar?.thumbnails && !channelMetadata["avatar"]) {
				channelMetadata["avatar"] = channelMetadataRenderer.avatar.thumbnails;
			}
		}

		// Fallback to microformat for tags/keywords
		if (microformatRenderer) {
			if (microformatRenderer.tags && !channelMetadata["keywords"]) {
				channelMetadata["keywords"] = microformatRenderer.tags;
			}
			if (typeof microformatRenderer.familySafe === "boolean" && channelMetadata["familySafe"] === undefined) {
				channelMetadata["familySafe"] = microformatRenderer.familySafe;
			}
			if (microformatRenderer.availableCountries && !channelMetadata["availableCountries"]) {
				channelMetadata["availableCountries"] = microformatRenderer.availableCountries;
			}
		}

		// Final fallback for channelId
		if (!channelMetadata["channelId"] && identifier && prefix === "channel/") {
			channelMetadata["channelId"] = identifier;
		} else if (!channelMetadata["channelId"] && microformatRenderer?.urlCanonical) {
			const idMatch = microformatRenderer.urlCanonical.match(/\/channel\/([^\/?#]+)/);
			if (idMatch) channelMetadata["channelId"] = idMatch[1];
		}

		extractData(data);

		let continuationToken = null;

		function findAboutToken(obj: any): string | null {
			if (!obj || typeof obj !== "object") return null;
			if (obj.showEngagementPanelEndpoint) {
				const token = searchToken(obj.showEngagementPanelEndpoint);
				if (token) return token;
			}
			if (Array.isArray(obj)) {
				for (const item of obj) {
					const res = findAboutToken(item);
					if (res) return res;
				}
			} else {
				for (const key in obj) {
					const res = findAboutToken(obj[key]);
					if (res) return res;
				}
			}
			return null;
		}

		function searchToken(obj: any): string | null {
			if (!obj || typeof obj !== "object") return null;
			if (obj.continuationItemRenderer) {
				return obj.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token;
			}
			if (Array.isArray(obj)) {
				for (const item of obj) {
					const res = searchToken(item);
					if (res) return res;
				}
			} else {
				for (const key in obj) {
					const res = searchToken(obj[key]);
					if (res) return res;
				}
			}
			return null;
		}

		continuationToken = findAboutToken(data?.header) || findAboutToken(data);
		const visitorData = data?.responseContext?.visitorData;

		if (continuationToken) {
			const continuationResult = await fetchYoutubeWithRetry(
				async () => {
					return await fetch("https://m.youtube.com/youtubei/v1/browse?prettyPrint=false", {
						method: "POST",
						headers: commonHeaders,
						body: JSON.stringify({
							continuation: continuationToken,
							context: {
								client: {
									clientName: "WEB",
									clientVersion: "2.20261230",
									hl: "en",
									gl: "US",
									visitorData: visitorData,
								},
							},
							...(poTokenCache?.po_token
								? {
										serviceIntegrityDimensions: {
											poToken: poTokenCache.po_token,
										},
									}
								: {}),
						}),
					});
				},
				parseYoutubeJsonResponse,
				"infoYoutubeChannel",
			);

			if (!continuationResult.ok) {
				return { error: "Rate-limited" };
			}

			extractData(continuationResult.data);
		}

		const extraEndpoints: any[] = [];

		const findAllButtons = (obj: any): any[] => {
			const buttons: any[] = [];
			if (!obj || typeof obj !== "object") return buttons;

			if (obj.buttonViewModel || obj.buttonRenderer) {
				buttons.push(obj.buttonViewModel || obj.buttonRenderer);
			}

			if (Array.isArray(obj)) {
				obj.forEach((item) => buttons.push(...findAllButtons(item)));
			} else {
				for (const key of Object.keys(obj)) {
					if (["trackingParams", "loggingDirectives", "rendererContext"].includes(key)) continue;
					buttons.push(...findAllButtons(obj[key]));
				}
			}
			return buttons;
		};

		const vm = data?.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
		const allButtons = findAllButtons(vm?.actions || data?.header?.c4TabbedHeaderRenderer?.buttons);

		allButtons.forEach((btn: any) => {
			const endpoint = btn?.command?.browseEndpoint || btn?.onTap?.innertubeCommand?.browseEndpoint || btn?.navigationEndpoint?.browseEndpoint;

			if (endpoint && endpoint.browseId === "FEcommunity_page") {
				if (!tabs.some((t: any) => t.endpoint?.browseEndpoint?.browseId === endpoint.browseId)) {
					extraEndpoints.push({
						title: "Community",
						endpoint: { browseEndpoint: endpoint },
					});
				}
			}
		});

		const combinedTabs = [...tabs, ...extraEndpoints];

		const tabsObj: any = {
			home: null,
			videos: null,
			shorts: null,
			live: null,
			playlists: null,
			community: null,
			posts: null,
			podcasts: null,
			releases: null,
			store: null,
			courses: null,
			about: null,
			playables: null,
		};

		if (deepFetch) {
			const results: any[] = await Promise.all(
				combinedTabs.map(async (tab: any) => {
					if (tab.content) return { title: tab.title, content: tab.content };
					if (!tab.endpoint?.browseEndpoint) return null;

					const { browseId, params } = tab.endpoint.browseEndpoint;

					try {
						const tabResult = await fetchYoutubeWithRetry(
							async () => {
								const bodyload = JSON.stringify({
									browseId: browseId,
									params: params,
									context: {
										client: {
											clientName: "WEB",
											clientVersion: "2.20261230",
											hl: "en",
											gl: "US",
											visitorData: visitorData,
										},
									},
									...(poTokenCache?.po_token
										? {
												serviceIntegrityDimensions: {
													poToken: poTokenCache.po_token,
												},
											}
										: {}),
								});

								return await fetch("https://m.youtube.com/youtubei/v1/browse?prettyPrint=false", {
									method: "POST",
									headers: {
										...commonHeaders,
										"Content-Type": "application/json",
									},
									body: bodyload,
								});
							},
							parseYoutubeJsonResponse,
							"infoYoutubeChannel",
						);

						if (!tabResult.ok) {
							return { title: tab.title, rateLimited: true };
						}

						const res: any = tabResult.data;
						const tabContent = res?.contents?.twoColumnBrowseResultsRenderer?.tabs?.find((t: any) => t?.tabRenderer?.selected)?.tabRenderer?.content || res?.contents?.sectionListRenderer || res?.contents || res;

						return {
							title: tab.title,
							content: tabContent,
						};
					} catch {
						return { error: "Failed to fetch" };
					}
				}),
			);

			const finalResults = results.filter(Boolean);
			if (finalResults.some((result: any) => result?.rateLimited)) {
				return { error: "Rate-limited" };
			}

			const flatten = (obj: any): any => {
				if (!obj || typeof obj !== "object") return obj;

				if (Array.isArray(obj)) {
					return obj.flatMap((item) => {
						const res = flatten(item);
						if (res === null || res === undefined) return [];
						return Array.isArray(res) ? res : [res];
					});
				}

				const keys = Object.keys(obj);
				const metadata = ["trackingParams", "accessibility", "accessibilityData", "clickTrackingParams", "commandMetadata", "loggingContext", "loggingDirectives", "type", "style", "targetId", "identifier", "entityId", "onTap", "command", "navigationEndpoint", "params", "menu", "title"];
				const dataKeys = keys.filter((k) => !metadata.includes(k));

				if (dataKeys.length === 0) return null;

				if (Array.isArray(obj.contents)) return flatten(obj.contents);
				if (Array.isArray(obj.items)) return flatten(obj.items);
				if (Array.isArray(obj.content)) return flatten(obj.content);

				if (obj.post && typeof obj.post === "object" && dataKeys.includes("post")) {
					return flatten(obj.post);
				}

				if (dataKeys.length === 1) {
					const key = dataKeys[0];
					if (key.endsWith("Renderer") || key.endsWith("ViewModel") || ["content", "item", "contents", "items", "post", "posts"].includes(key)) {
						return flatten(obj[key]);
					}
				}

				const res: any = {};
				for (const key of dataKeys) {
					res[key] = flatten(obj[key]);
				}
				return res;
			};

			finalResults.forEach((r: any) => {
				const title = typeof r.title === "string" ? r.title.toLowerCase() : (r.title?.untranslatedTitle?.runs?.[0]?.text || r.title?.runs?.[0]?.text)?.toLowerCase() || "";
				if (title && title !== "search") {
					const flattened = flatten(r.content);
					if (title === "posts") {
						tabsObj["posts"] = flattened;
					} else if (title === "community") {
						tabsObj["community"] = flattened;
					} else {
						tabsObj[title] = flattened;
					}
				}
			});
		}

		const normalizedLinks = channelLinks.map((link) => ({
			title: link.title,
			url: link.url && !link.url.match(/^https?:\/\//i) ? `https://${link.url}` : link.url,
		}));

		const processBanner = (images: any[]) => {
			if (!Array.isArray(images) || images.length === 0) return null;
			const sorted = [...images].sort((a, b) => (b.width || 0) - (a.width || 0));
			const highestUrl = sorted[0]?.url || null;

			if (!highestUrl) return null;

			const baseUrl = highestUrl.split("=")[0];

			return {
				highest: `${baseUrl}=w2560-fcrop64=1,0000000ffffffff`,
				highest_cropped: `${baseUrl}=w2560-fcrop64=1,00005a57ffffa5a8`,
				original: `${baseUrl}=s0`,
			};
		};

		const processAvatar = (images: any[]) => {
			if (!Array.isArray(images) || images.length === 0) return null;
			const sorted = [...images].sort((a, b) => (b.width || 0) - (a.width || 0));
			const highestUrl = sorted[0]?.url || null;

			if (!highestUrl) return null;

			const baseUrl = highestUrl.split("=")[0];

			const urlParts = highestUrl.split("=");
			let suffix = "c-k-c0x00ffffff-no-rj";

			if (urlParts.length > 1) {
				const params = urlParts.slice(1).join("=");
				const match = params.match(/[sc]\d+-(.+)/);
				if (match) suffix = match[1];
			}

			return {
				normal: `${baseUrl}=s900-${suffix}`,
				highest: `${baseUrl}=s2160-${suffix}`,
				original: `${baseUrl}=s0`,
			};
		};

		const processedMetadata = { ...channelMetadata };
		const processedBanner = processedMetadata["banner"] ? processBanner(processedMetadata["banner"]) : null;
		if (processedBanner || bannerVideo) {
			processedMetadata["banner"] = { ...(processedBanner ?? {}), ...(bannerVideo ?? {}) };
		} else if ("banner" in processedMetadata) {
			processedMetadata["banner"] = processedBanner;
		}
		if (processedMetadata["avatar"]) processedMetadata["avatar"] = processAvatar(processedMetadata["avatar"]);

		return {
			data: {
				links: normalizedLinks.length > 0 ? normalizedLinks : null,
				metadata: {
					description: channelDescription || null,
					...processedMetadata,
				},
				...(deepFetch ? { tabs: tabsObj } : {}),
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoSoundcloud = async function infoSoundcloud(que: string, refresh_auth: boolean = false): Promise<any> {
	if (!que) return null;
	if (refresh_auth || !keysc) {
		keysc = await soundcloudKey();
	}
	try {
		const test = new URL(que);
		if (!test.host.endsWith("soundcloud.com")) return null;

		const [res, res2] = await Promise.all([
			fetch(`https://api-v2.soundcloud.com/resolve?client_id=${keysc}&url=https://soundcloud.com${test.pathname}`, {
				headers: commonHeaders,
			}),
			fetch("https://mobi.soundcloud.com" + test.pathname, {
				headers: commonHeaders,
			}),
		]);

		if (res.status === 401 && !refresh_auth) {
			return await infoSoundcloud(que, true);
		}
		const pull = res.status === 200 ? await res.json() : null;

		let pull2: any = null;
		try {
			const res2Text = await res2.text();
			pull2 = parseScriptJsonAfter(res2Text, 'type="application/json">');
		} catch {}

		return {
			data: [pull || null, pull2?.props?.pageProps?.initialStoreState?.entities || null],
		};
	} catch (e) {
		console.error("infoSoundcloud error:", e);
		return null;
	}
};
export const infoSoundcloudStreams = async function infoSoundcloudStreams(url: string, refresh_auth: boolean = false): Promise<SoundcloudStreamCandidate[]> {
	if (!url) return [];
	if (refresh_auth || !keysc) {
		keysc = await soundcloudKey();
	}
	try {
		const res = await fetch(`https://api-v2.soundcloud.com/resolve?client_id=${keysc}&url=${encodeURIComponent(url)}`, {
			headers: commonHeaders,
		});
		if (res.status === 401 && !refresh_auth) return await infoSoundcloudStreams(url, true);

		const data: any = res.status === 200 ? await res.json() : null;
		if (!data) return [];

		const transcodings: any[] = Array.isArray(data.media?.transcodings) ? data.media.transcodings : [];
		const orderedTranscodings = [
			...transcodings.filter((t: any) => {
				const p = String(t?.format?.protocol || "").toLowerCase();
				return p.includes("dash");
			}),
			...transcodings.filter((t: any) => String(t?.format?.protocol || "").toLowerCase() === "hls"),
			...transcodings.filter((t: any) => {
				const p = String(t?.format?.protocol || "").toLowerCase();
				return !p.includes("dash") && p !== "hls";
			}),
		];

		const candidates: SoundcloudStreamCandidate[] = [];
		const seen = new Set<string>();

		for (const transcoding of orderedTranscodings) {
			if (!transcoding?.url || seen.has(transcoding.url)) continue;
			seen.add(transcoding.url);

			try {
				const streamUrl = new URL(transcoding.url);
				streamUrl.searchParams.set("client_id", keysc || "");
				const streamRes = await fetch(streamUrl.toString(), {
					headers: commonHeaders,
				});
				const streamData: any = streamRes.status === 200 ? await streamRes.json() : null;
				if (streamData?.url) {
					candidates.push({
						protocol: transcoding.format?.protocol || "unknown",
						mimeType: transcoding.format?.mime_type,
						url: streamData.url,
					});
				}
			} catch {}
		}

		return candidates;
	} catch (e) {
		console.error("infoSoundcloudStreams error:", e);
		return [];
	}
};
export const infoSoundcloudStream = async function infoSoundcloudStream(url: string, refresh_auth: boolean = false): Promise<string | null> {
	const streams = await infoSoundcloudStreams(url, refresh_auth);
	return streams[0]?.url || null;
};
export const infoSpotify = async function infoSpotify(que: string) {
	if (!que) return null;
	try {
		const test = new URL(que);
		if (test.host !== "open.spotify.com") return null;

		const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(que)}`, {
			headers: commonHeaders,
		});

		const pull: any = await res.json();

		const res2 = await fetch(pull.iframe_url, {
			headers: {
				...commonHeaders,
				"User-Agent": "Bot",
			},
		});

		const pull2 = await res2.text();
		const test2 = parseScriptJsonAfter(pull2, 'type="application/json">');
		return { data: test2?.props?.pageProps?.state?.data?.entity || null };
	} catch {
		return null;
	}
};
export const infoITunes = async function infoITunes(que: string) {
	if (!que) return null;
	try {
		const test = new URL(que);
		if (test.host !== "music.apple.com") return null;

		const res = await fetch(que, {
			headers: {
				...commonHeaders,
				"User-Agent": "Bot",
			},
		});

		const pull = await res.text();
		const serverDataMatch = pull.match(/<script[^>]*id=["']serialized-server-data["'][^>]*>([\s\S]*?)<\/script>/);
		if (!serverDataMatch) {
			return { data: null };
		}
		const trypar = JSON.parse(serverDataMatch[1]);
		const sections = trypar[0]?.data?.sections;
		if (!sections?.[0]) {
			return { data: null };
		}

		const target = sections[0]?.items?.[0] || null;
		const other = sections
			.slice(1)
			.map((s: any) => s?.items)
			.filter(Boolean);

		return { data: { target, other } };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const pinterest = async function pinterest(que: string, type: string = "all", limit_number: number = 20, ratio: string = "all") {
	if (!que) return null;
	let fallbackCount = 0;
	try {
		const isVideo = type === "video";
		if (!pinterestCookies) pinterestCookies = (await refreshPinterestAuth(false)) || "";
		let activeCookies = pinterestCookies;
		const buildHeaders = (cookies: string = activeCookies) => {
			const csrf = cookies
				.split(";")
				.map((part) => part.trim())
				.find((part) => part.startsWith("csrftoken="))
				?.slice("csrftoken=".length);
			return {
				...commonHeaders,
				Referer: "https://www.pinterest.com/",
				"Sec-Fetch-Dest": "empty",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Site": "same-origin",
				"X-Pinterest-PWS-Handler": "www/index.js",
				"X-Pinterest-Source-Url": "/",
				"X-Requested-With": "XMLHttpRequest",
				...(cookies ? { Cookie: cookies } : {}),
				...(csrf ? { "X-CSRFToken": csrf } : {}),
			};
		};
		let headers = buildHeaders();
		let retriedPinterestAuth = false;

		const ratioFilter = (r: any): boolean => {
			if (ratio === "all") return true;
			const img = r?.images?.orig || Object.values(r?.images ?? {})?.[0] || null;
			const w = img?.width || 0;
			const h = img?.height || 0;
			if (!w || !h) return true;
			if (ratio === "portrait") return h > w;
			if (ratio === "landscape") return w > h;
			if (ratio === "square") return Math.abs(w - h) <= Math.min(w, h) * 0.1;
			return true;
		};

		const buildResults = (res: any) => {
			if (res?.resource_response?.http_status != 200) {
				return {
					error: `Can't process this: ${res?.resource_response?.message}`,
				};
			}
			const rawResults = res.resource_response?.data?.results;
			if (rawResults?.[0]) {
				const results = rawResults.filter((r: any) => r?.type === "pin" && ratioFilter(r));
				let finalResults: any;
				if (results?.[0]) {
					if (type === "gif") {
						finalResults = results.filter((r: any) => r?.is_gif || Object.values(r?.images ?? {}).some((i: any) => (i?.url ?? "").toLowerCase().endsWith(".gif")));
					} else if (type === "image") {
						finalResults = results.filter((r: any) => !r?.is_gif && !Object.values(r?.images ?? {}).some((i: any) => (i?.url ?? "").toLowerCase().endsWith(".gif")) && !(r?.videos?.video_list ?? null));
					} else {
						finalResults = results;
					}
					if (!finalResults?.[0] && fallbackCount <= 2) return null;
					return {
						isFallback: fallbackCount !== 0,
						...(finalResults?.[0] ? { data: finalResults } : { error: "Pins not found" }),
					};
				}
			}
			// Check Sensitive Content (Regional based usually)
			if (res?.resource_response?.data?.sensitivity?.type) return null;

			return { error: "Pins not found" };
		};

		const search = async (query: string, sourceUrl: string, forceShow: boolean) => {
			const feat = {
				options: {
					query: query + (type === "gif" && !forceShow ? " gif" : ""),
					scope: isVideo ? "videos" : "pins",
					rs: "typed",
					page_size: 50,
					gated: null,
				},
				context: {},
			};
			for (let attempt = 0; attempt < 2; attempt++) {
				const req = await fetch(`https://www.pinterest.com/resource/BaseSearchResource/get/?source_url=${encodeURIComponent(sourceUrl)}&data=${encodeURIComponent(JSON.stringify(feat))}`, { headers });
				activeCookies = syncPinterestCookies(req, activeCookies);
				if (!retriedPinterestAuth) pinterestCookies = activeCookies;
				if (req.status === 403) {
					if (!retriedPinterestAuth) {
						retriedPinterestAuth = true;
						activeCookies = (await refreshPinterestAuth()) || activeCookies;
						headers = buildHeaders(activeCookies);
						continue;
					}
					return {
						error: "This network has been flagged and require to login",
					};
				}
				headers = buildHeaders(activeCookies);
				return buildResults(await req.json());
			}
			return { error: "This network has been flagged and require to login" };
		};

		let result = await search(que, `/search/pins/?q=${encodeURIComponent(que)}`, false);

		// Retry via autocomplete query; auto-skipped for NSFW queries.
		if (!result) {
			fallbackCount += 1;
			try {
				const words = que.trim().split(/\s+/);
				const termQue = words.length > 1 ? words.slice(0, -1).join(" ") : que;
				const acData = {
					options: {
						pin_scope: "pins",
						autocomplete_request_surface: 0,
						count: null,
						term: termQue,
					},
					context: {},
				};
				const acReq = await fetch(`https://www.pinterest.com/resource/AdvancedTypeaheadResource/get/?source_url=/&data=${encodeURIComponent(JSON.stringify(acData))}`, { headers });
				activeCookies = syncPinterestCookies(acReq, activeCookies);
				if (!retriedPinterestAuth) pinterestCookies = activeCookies;
				headers = buildHeaders(activeCookies);
				const acRes: any = await acReq.json();
				const items = acRes?.resource_response?.data?.items || [];
				const queryItems = items.filter((k: any) => k?.type === "query" && typeof k?.query === "string");
				const targetItem = queryItems.find((k: any) => que.toLowerCase() !== k.query.toLowerCase()) || queryItems[0];
				const suggestionUrl: string | null = targetItem?.url ?? null;
				if (suggestionUrl) {
					const suggestedQuery = decodeURIComponent(new URL(suggestionUrl, "https://www.pinterest.com").searchParams.get("q") || que);
					result = await search(suggestedQuery, suggestionUrl, false);
					if (!result) {
						fallbackCount += 1;
						result = await search(suggestedQuery, suggestionUrl, true);
					}
				}
			} catch {}
		}

		if (!result) {
			return {
				error: "Pins not found. Your query may violate terms of service",
			};
		}
		if ("data" in result && Array.isArray(result.data)) result.data = result.data.slice(0, limit_number);
		return result;
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const pinterestExplore = async function pinterestExplore(que: string, ratio: string = "all") {
	if (!que) return null;
	let fallbackCount = 0;
	try {
		if (!pinterestCookies) pinterestCookies = (await refreshPinterestAuth(false)) || "";
		let activeCookies = pinterestCookies;
		const buildHeaders = (cookies: string = activeCookies) => {
			const csrf = cookies
				.split(";")
				.map((part) => part.trim())
				.find((part) => part.startsWith("csrftoken="))
				?.slice("csrftoken=".length);
			return {
				...commonHeaders,
				Referer: "https://www.pinterest.com/",
				"Sec-Fetch-Dest": "empty",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Site": "same-origin",
				"X-Pinterest-PWS-Handler": "www/[scope].js",
				"X-Pinterest-Source-Url": "/search/boards/",
				"X-Requested-With": "XMLHttpRequest",
				...(cookies ? { Cookie: cookies } : {}),
				...(csrf ? { "X-CSRFToken": csrf } : {}),
			};
		};
		let headers = buildHeaders();
		let retriedPinterestAuth = false;

		let activeRatio = ratio;
		const ratioFilter = (r: any): boolean => {
			if (activeRatio === "all") return true;
			const thumb = r?.images?.["236x"]?.[0];
			const w = thumb?.width || 0;
			const h = thumb?.height || 0;
			if (!w || !h) return true;
			if (activeRatio === "portrait") return h > w;
			if (activeRatio === "landscape") return w > h;
			if (activeRatio === "square") return Math.abs(w - h) <= Math.min(w, h) * 0.1;
			return true;
		};

		const buildResults = (res: any) => {
			if (res?.resource_response?.http_status != 200) {
				return {
					error: `Can't process this: ${res?.resource_response?.message}`,
				};
			}
			const rawResults = res.resource_response?.data?.results;
			if (rawResults?.[0]) {
				const results = rawResults.filter((r: any) => r?.type === "board" && ratioFilter(r));
				if (results?.[0]) return { isFallback: fallbackCount !== 0, data: results };
				return null;
			}
			return null;
		};

		const search = async (query: string, sourceUrl: string) => {
			const options = {
				query,
				scope: "boards",
				source_url: sourceUrl,
				static_feed: false,
				gated: null,
				rs: "direct_navigation",
			};
			for (let attempt = 0; attempt < 2; attempt++) {
				const req = await fetch(`https://id.pinterest.com/resource/BaseSearchResource/get/?source_url=${encodeURIComponent(sourceUrl)}&data=${encodeURIComponent(JSON.stringify({ options, context: {} }))}&_=${Date.now()}`, { headers });
				activeCookies = syncPinterestCookies(req, activeCookies);
				if (!retriedPinterestAuth) pinterestCookies = activeCookies;
				if (req.status === 403) {
					if (!retriedPinterestAuth) {
						retriedPinterestAuth = true;
						activeCookies = (await refreshPinterestAuth()) || activeCookies;
						headers = buildHeaders(activeCookies);
						continue;
					}
					return {
						error: "This network has been flagged and require to login",
					};
				}
				headers = buildHeaders(activeCookies);
				return buildResults(await req.json());
			}
			return { error: "This network has been flagged and require to login" };
		};

		const boardsUrl = (q: string) => `/search/boards/?filter_location=1&q=${encodeURIComponent(q)}`;

		let result = await search(que, boardsUrl(que));

		if (!result) {
			fallbackCount += 1;
			activeRatio = "all";
			result = await search(que, boardsUrl(que));
		}

		if (!result) {
			fallbackCount += 1;
			try {
				const words = que.trim().split(/\s+/);
				const termQue = words.length > 1 ? words.slice(0, -1).join(" ") : que;
				const acData = {
					options: {
						pin_scope: "pins",
						autocomplete_request_surface: 0,
						count: null,
						term: termQue,
					},
					context: {},
				};
				const acReq = await fetch(`https://id.pinterest.com/resource/AdvancedTypeaheadResource/get/?source_url=/&data=${encodeURIComponent(JSON.stringify(acData))}`, { headers });
				activeCookies = syncPinterestCookies(acReq, activeCookies);
				if (!retriedPinterestAuth) pinterestCookies = activeCookies;
				headers = buildHeaders(activeCookies);
				const acRes: any = await acReq.json();
				const items = acRes?.resource_response?.data?.items || [];
				const queryItems = items.filter((k: any) => k?.type === "query" && typeof k?.query === "string");
				const targetItem = queryItems.find((k: any) => que.toLowerCase() !== k.query.toLowerCase()) || queryItems[0];
				if (targetItem?.query) {
					result = await search(targetItem.query, boardsUrl(targetItem.query));
				}
			} catch {}
		}

		if (!result) {
			return {
				error: "Boards not found. Your query may violate terms of service",
			};
		}
		return result;
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoPinterest = async function infoPinterest(que: string) {
	if (!que) return null;
	try {
		const test = new URL(que);
		if (!test.host.includes("pinterest.") && !test.host.includes("pin.it")) return null;

		// Primary source for pin URLs: the widgets/Pidgets embed endpoint.
		const directPinId = que.match(/\/pin\/(\d+)/)?.[1];
		if (directPinId) {
			try {
				const widgetRes = await fetch(`https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=${directPinId}`, {
					headers: {
						...commonHeaders,
						Referer: "https://www.pinterest.com/",
					},
				});
				const widgetJson: any = await widgetRes.json().catch(() => null);
				const pin = widgetJson?.data?.[0];
				if (pin)
					return {
						data: [
							{
								api_query: {
									endpoint_name: "v3_pin_info",
									pin_id: directPinId,
								},
								data: pin,
							},
						],
					};
			} catch {}
		}

		// Primary source for board/profile URLs: widgets/Pidgets pins endpoints.
		if (test.host.includes("pinterest.")) {
			const segments = test.pathname
				.split("/")
				.filter(Boolean)
				.map((s) => {
					try {
						return decodeURIComponent(s);
					} catch {
						return s;
					}
				});
			const reserved = new Set(["pin", "search", "ideas", "login", "signup", "explore", "topics", "settings", "account", "business", "home", "following", "notifications", "messages", "boards", "pins"]);
			const [seg0, seg1] = segments;
			const isBoard = seg0 && seg1 && !reserved.has(seg0.toLowerCase()) && !reserved.has(seg1.toLowerCase());
			const widgetPath = isBoard ? `/v3/pidgets/boards/${encodeURIComponent(seg0)}/${encodeURIComponent(seg1)}/pins/` : seg0 && segments.length === 1 && !reserved.has(seg0.toLowerCase()) ? `/v3/pidgets/users/${encodeURIComponent(seg0)}/pins/` : null;
			if (widgetPath && seg0) {
				try {
					const widgetRes = await fetch(`https://widgets.pinterest.com${widgetPath}`, {
						headers: {
							...commonHeaders,
							Referer: "https://www.pinterest.com/",
						},
					});
					const widgetJson: any = await widgetRes.json().catch(() => null);
					if (Array.isArray(widgetJson?.data?.pins) && widgetJson.data.pins.length > 0) {
						return {
							data: [
								{
									api_query: {
										endpoint_name: widgetJson.endpoint_name || (isBoard ? "v3_pidget_get_board_pins" : "v3_pidget_get_user_pins"),
										username: seg0,
										...(isBoard ? { board: seg1 } : {}),
									},
									data: widgetJson.data,
								},
							],
						};
					}
				} catch {}
			}
		}

		const res = await fetch(que, {
			headers: commonHeaders,
		});

		const html = await res.text();

		const data: any[] = [];
		const scriptRegex = /<script\s+data-relay-completed-request="true"[^>]*>([\s\S]*?)<\/script>/g;
		let match;

		while ((match = scriptRegex.exec(html)) !== null) {
			const scriptContent = match[1];
			const funcMatch = scriptContent.match(/window\.__PWS_RELAY_REGISTER_COMPLETED_REQUEST__\("([^"]+)",\s*(\{[\s\S]*?\})\);?/);
			if (funcMatch) {
				try {
					const api_query = JSON.parse(decodeURIComponent(funcMatch[1]));
					const content = JSON.parse(funcMatch[2]);
					let relayData = content;
					if (relayData.data) relayData = relayData.data;

					const entries = Object.entries(relayData);
					if (entries.length > 0) {
						const firstValue: any = entries[0][1];
						const finalData = firstValue && typeof firstValue === "object" && "data" in firstValue ? firstValue.data : firstValue;

						data.push({
							api_query,
							data: finalData,
						});
					}
				} catch (e) {}
			}
		}

		if (data.length === 0) {
			const pinId = (res.url || que).match(/\/pin\/(\d+)/)?.[1];
			if (pinId) {
				try {
					const widgetRes = await fetch(`https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=${pinId}`, {
						headers: {
							...commonHeaders,
							Referer: "https://www.pinterest.com/",
						},
					});
					const widgetJson: any = await widgetRes.json().catch(() => null);
					const pin = widgetJson?.data?.[0];
					if (pin)
						return {
							data: [
								{
									api_query: { endpoint_name: "v3_pin_info", pin_id: pinId },
									data: pin,
								},
							],
						};
				} catch {}
			}
		}

		return { data: data.length > 0 ? data.reverse() : null };
	} catch {
		return null;
	}
};
export const Discord = async (token: string, guildId: string, payload: any, payloadError: any, reasonAudit?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };
	const url = `https://discord.com/api/v10/guilds/${guildId}`;

	try {
		const req = await discordFetch(url, {
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
		});

		let currentInfo: any = null;
		try {
			currentInfo = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: [null, null],
				error: currentInfo || {
					status: req.status,
					statusText: req.statusText,
				},
			};
		}

		if (Object.keys(payload).length === 0) {
			return { data: [currentInfo, null] };
		}

		const allSame = Object.keys(payload).every((key) => {
			const currentVal = currentInfo[key] ?? null;
			const payloadVal = payload[key] ?? null;
			return currentVal === payloadVal;
		});

		if (allSame) {
			return { data: [false, null, 204] };
		}

		const response = await discordFetch(url, {
			method: "PATCH",
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
				...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
			},
			body: JSON.stringify(payload),
		});

		let patchResponse: any = null;
		try {
			patchResponse = await response.json();
		} catch (e) {}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: [currentInfo.code === 0 ? null : currentInfo, null],
				error: patchResponse || { status: response.status },
			};
		}

		return {
			data: [currentInfo, patchResponse, response.status, ...(reasonAudit ? [reasonAudit] : [])],
			...(payloadError?.[0] && {
				error: payloadError,
				errorMessage: "Continuing anyways",
			}),
		};
	} catch {
		return { error: "Something just happened" };
	}
};
export const DiscordMember = async (token: string, guildId: string, payload: any, payloadError: any, reasonAudit?: string, isReset: boolean = false) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const url = `https://discord.com/api/v10/guilds/${guildId}/members/@me`;

	try {
		const req = await discordFetch(url, {
			method: "PATCH",
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
			body: JSON.stringify({}),
		});

		let currentInfo: any = null;
		try {
			currentInfo = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: [null, null],
				error: currentInfo || {
					status: req.status,
					statusText: req.statusText,
				},
			};
		}

		if (Object.keys(payload).length === 0) {
			return { data: [currentInfo, null] };
		}

		// Normalize values for comparison (treat null, undefined, empty string, and empty array as the same "empty" state)
		const normalize = (v: any) => (v === "" || v === undefined || v === null || (Array.isArray(v) && v.length === 0) ? null : v);

		// Style fields live under display_name_styles, so flat lookups read undefined and look like no-ops.
		const STYLE_KEYS: Record<string, string> = {
			display_name_font_id: "font_id",
			display_name_effect_id: "effect_id",
			display_name_colors: "colors",
		};

		const readField = (source: any, key: string) => {
			const styleKey = STYLE_KEYS[key];
			if (styleKey) return source?.display_name_styles?.[styleKey];
			return source?.[key] !== undefined ? source[key] : source?.user?.[key];
		};

		// Arrays compare by identity in JS, so compare colors by value
		const sameValue = (a: any, b: any) => (Array.isArray(a) || Array.isArray(b) ? JSON.stringify(a) === JSON.stringify(b) : a === b);

		// Style triple must be all-set or all-null: mixing returns 400/670009 even with current values.
		// A partial completion can't rescue a clear, so warn instead.
		const styleFields = Object.keys(payload).filter((k) => STYLE_KEYS[k]);
		if (styleFields.some((f) => payload[f] === null) && styleFields.some((f) => payload[f] !== null)) {
			payloadError = [...(Array.isArray(payloadError) ? payloadError : []), "[effectStyle/fontStyle/colorsStyle] Discord rejects mixing a clear with a set (400/670009). Try with another combination."];
		}

		// Check if payload values already match current info — skip PATCH if nothing changed
		const allSame = Object.keys(payload).every((key) => sameValue(normalize(readField(currentInfo, key)), normalize(payload[key])));

		// Helper to generate changes object: all requested keys are present, true if successful AND actually changed state
		const getChanges = (requested: any, successful: any, current: any) => {
			return Object.keys(requested).reduce((acc: any, key) => {
				const newVal = normalize(readField(successful, key));
				const currentVal = normalize(readField(current, key));
				acc[key] = !sameValue(newVal, currentVal);
				return acc;
			}, {});
		};

		const changes = (p?: any) => (isReset ? getChanges(payload, p || payload, currentInfo) : null);

		if (allSame) {
			return { data: [false, null, 204, changes()] };
		}

		const response = await discordFetch(url, {
			method: "PATCH",
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
				...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
			},
			body: JSON.stringify(payload),
		});

		let patchResponse: any = null;
		try {
			patchResponse = await response.json();

			if (response.status === 403 && patchResponse?.code === 50013 && payload.nick !== undefined) {
				const { nick, ...retryPayload } = payload;
				if (Object.keys(retryPayload).length > 0) {
					const retryResponse = await discordFetch(url, {
						method: "PATCH",
						headers: {
							Authorization: `Bot ${token}`,
							"Content-Type": "application/json",
							"User-Agent": discordUserAgent,
							...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
						},
						body: JSON.stringify(retryPayload),
					});
					const retryJson = await retryResponse.json();

					if (retryResponse.status >= 200 && retryResponse.status < 300) {
						return {
							data: [currentInfo, retryJson, retryResponse.status, changes(retryJson), ...(reasonAudit ? [reasonAudit] : [])],
							...(payloadError?.[0] && {
								error: payloadError,
								errorMessage: "Continuing anyways (Retried without nickname)",
							}),
						};
					} else {
						patchResponse = retryJson;
					}
				}
			}
		} catch (e) {}

		// display_name_styles cooldown is separate from HTTP rate limits: in-window writes return 200 with stale values, so detect it.
		const unreappliedStyles = (p: any) => {
			const requested = Object.keys(payload).filter((k) => STYLE_KEYS[k]);
			if (requested.length === 0) return [];
			return requested.filter((key) => !sameValue(normalize(readField(p, key)), normalize(payload[key]))).map((key) => key.replace("display_name_", ""));
		};

		if (response.status < 200 || response.status >= 300) {
			// Include our own validation notes so the cause is visible next to Discord's error
			const notes = Array.isArray(payloadError) && payloadError.length > 0 ? payloadError : null;
			return {
				error: patchResponse || { status: response.status },
				...(notes && { payloadErrors: notes }),
				data: [currentInfo.code === 0 ? null : currentInfo, null, response.status, null],
			};
		}

		const stale = unreappliedStyles(patchResponse);
		if (stale.length > 0) {
			payloadError = [...(Array.isArray(payloadError) ? payloadError : []), `[${stale.join(", ")}] Accepted but not applied — Discord throttles display name style changes (HTTP 200, values unchanged). Wait ~10s between style edits.`];
		}

		return {
			...(payloadError?.[0] && {
				error: payloadError,
				errorMessage: "Continuing anyways",
			}),
			data: [currentInfo, patchResponse, response.status, changes(patchResponse), ...(reasonAudit ? [reasonAudit] : [])],
		};
	} catch {
		return { error: "Something just happened" };
	}
};
export const DiscordWebhook = async (token: string | null, guildId: string | null | undefined, payload: any) => {
	const action = payload.action;

	if (payload.webhookUrl) {
		const match = payload.webhookUrl.match(/webhooks\/(\d+)(?:\/([a-zA-Z0-9_-]+))?(?:[/?]|$)/);
		if (match) {
			payload.webhookId = match[1];
			if (match[2]) payload.webhookToken = match[2];
		}
	}

	const webhookId = payload.webhookId || (action !== "create" && action !== "list" ? guildId : null);
	const channelId = payload.channelId || (action === "create" || action === "list" ? guildId : null);

	let url = "";
	let method = "GET";

	const webhookToken = payload.webhookToken;

	if (action === "create") {
		if (!token || token === "null") return { error: "Missing token" };
		if (!channelId) return { error: "Missing channelId" };
		url = `https://discord.com/api/v10/channels/${channelId}/webhooks`;
		method = "POST";

		if (payload.avatar && payload.avatar.startsWith("http")) {
			try {
				const res = await fetch(payload.avatar, {
					headers: commonHeaders,
				});
				if (res.ok) {
					const contentType = res.headers.get("content-type");
					if (/^(?:image|video)\//.test(contentType || "")) {
						const arrayBuffer = await res.arrayBuffer();
						const buffer = Buffer.from(arrayBuffer);
						payload.avatar = `data:${contentType};base64,${buffer.toString("base64")}`;
					}
				}
			} catch (e) {}
		}
	} else if (action === "info") {
		if (!webhookId) return { error: "Missing webhookId" };
		url = `https://discord.com/api/v10/webhooks/${webhookId}${!token && webhookToken ? `/${webhookToken}` : ""}`;
		method = "GET";
	} else if (action === "delete") {
		if (!webhookId) return { error: "Missing webhookId" };
		url = `https://discord.com/api/v10/webhooks/${webhookId}${!token && webhookToken ? `/${webhookToken}` : ""}`;
		method = "DELETE";
	} else if (action === "send") {
		if (!webhookId) return { error: "Missing webhookId" };
		if (!webhookToken) return { error: "Missing webhookToken" };
		url = `https://discord.com/api/v10/webhooks/${webhookId}/${webhookToken}`;
		method = "POST";
	} else if (action === "list") {
		if (!token || token === "null") return { error: "Missing token" };
		if (!channelId) return { error: "Missing channelId" };
		url = `https://discord.com/api/v10/channels/${channelId}/webhooks`;
		method = "GET";
	} else {
		return { error: "Nothing to do" };
	}

	try {
		const headers: any = {
			"Content-Type": "application/json",
			"User-Agent": discordUserAgent,
		};

		if (token && token !== "null") {
			headers["Authorization"] = `Bot ${token}`;
		}

		let bodyPayload: any = null;
		let checkUserFill: boolean = false;
		if (method === "POST") {
			if (action === "create") {
				bodyPayload = {
					name: payload.name || "New Webhook",
					avatar: payload.avatar || null,
				};
			} else if (action === "send") {
				bodyPayload = {
					content: payload.content || "",
					username: payload.username || null,
					avatar_url: payload.avatar_url || null,
				};
				Object.keys(bodyPayload).forEach((key) => bodyPayload[key] === null && delete bodyPayload[key]);
			}
		}

		let response = await discordFetch(url, {
			method: method,
			headers: headers,
			...(bodyPayload && { body: JSON.stringify(bodyPayload) }),
		});

		let result: any = null;
		if (response.status !== 204) {
			try {
				result = await response.json();
			} catch (e) {}
		}

		if (token && webhookToken && (action === "info" || action === "delete") && (response.status === 403 || result?.code === 50013)) {
			const fallbackUrl = `https://discord.com/api/v10/webhooks/${webhookId}/${webhookToken}`;
			const fallbackHeaders = { ...headers };
			delete fallbackHeaders["Authorization"];

			response = await discordFetch(fallbackUrl, {
				method: method,
				headers: fallbackHeaders,
				...(bodyPayload && { body: JSON.stringify(bodyPayload) }),
			});

			if (response.status !== 204) {
				try {
					result = await response.json();
					checkUserFill = true;
				} catch (e) {
					result = null;
				}
			} else {
				result = null;
			}
		}

		if (result) {
			if (Array.isArray(result)) {
				result = result.map((w: any) => ({
					...w,
					created_at: w.id ? String(getSnowflakeDate(w.id)) : null,
				}));
			} else if (typeof result === "object" && result.id) {
				result.created_at = String(getSnowflakeDate(result.id));
			}
		}

		if (action === "info" && result && typeof result === "object" && !Array.isArray(result)) {
			if (result.user === undefined) {
				if (checkUserFill && response.status === 200) {
					result.user = {
						error: "Cannot access to this channel, " + result.channel_id,
					};
				} else {
					result.user = null;
				}
			}
		}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: null,
				error: result || { status: response.status },
			};
		}

		return { data: [result || true, null, response.status] };
	} catch (e: any) {
		return { error: e.message };
	}
};
export const GettyImage = async function GettyImage(que: string) {
	if (!que) return null;
	try {
		const req = await fetch(`https://www.istockphoto.com/en/search/2/image?phrase=${encodeURIComponent(que)}&page=1`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
			},
		});

		const res: any = await req.json();
		return {
			data: [res?.gallery?.assets ?? null, res?.relatedTerms ?? null],
		};
	} catch {
		return null;
	}
};
export const Unsplash = async function Unsplash(que: string, orientation?: string) {
	if (!que) return null;

	const napiUrl = `https://unsplash.com/napi/search/photos?page=1&per_page=20&query=${encodeURIComponent(que)}&xp=search-affiliate%3Aexperiment${orientation ? `&orientation=${orientation}` : ""}`;

	const doFetch = (cookie?: string) =>
		fetch(napiUrl, {
			headers: {
				...commonHeaders,
				Accept: "*/*",
				Referer: `https://unsplash.com/s/photos/${encodeURIComponent(que)}`,
				"client-geo-region": "global",
				"x-client-version": unsplashClientHash,
				"Sec-Fetch-Dest": "empty",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Site": "same-origin",
				...(cookie ? { Cookie: cookie } : {}),
			},
		});

	try {
		let pull = await doFetch(unsplashWafCookie ?? "");
		let waf = unsplashWafCookie !== "";
		if (pull.status === 401 || pull.status === 403) {
			if (!unsplashWafCookie) {
				const cookie = await qcq_6uj();
				if (cookie) {
					unsplashWafCookie = cookie;
					return await Unsplash(que, orientation);
				}
			}
		}

		if (pull.status === 403) {
			return { error: "IP Blocked" };
		}
		if (pull.status === 401) {
			return { error: "Unresolved challenge. Your IP may be temp-blocked" };
		}

		const res: any = await pull.json();
		return {
			_wafChallenge: waf,
			data: res?.results?.[0]
				? {
						non_premium: res?.results.filter((a: any) => !a.premium),
						premium: res?.results.filter((a: any) => a.premium),
					}
				: null,
		};
	} catch {
		return null;
	}
};
export const Pixiv = async function Pixiv(que: string, opts?: { order?: string; mode?: string }) {
	if (!que) return null;

	try {
		const per = await fetch(`https://www.pixiv.net/ajax/search/artworks/${encodeURIComponent(que)}?word=${encodeURIComponent(que)}&order=${encodeURIComponent(opts?.order || "date_d")}&mode=${encodeURIComponent(opts?.mode || "all")}&p=1&csw=0&s_mode=s_tag&type=all&ai_type=0&lang=en`, {
			headers: commonHeaders,
		});

		const res: any = await per.json();
		const items = res?.body?.illust?.data || res?.body?.illustManga?.data || [];
		return {
			data: {
				data:
					items?.map((item: any) => {
						const { url, profileImageUrl, ...rest } = item;
						return rest;
					}) || null,
				relatedTags: res?.body?.relatedTags || null,
				tagTranslation: res?.body?.tagTranslation || null,
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const DiscordServers = async function DiscordServers(que: string) {
	if (!que) return null;

	try {
		const per = await discordFetch(`https://discord.com/api/v10/index/servers/search?limit=10&query=${encodeURIComponent(que)}`, {
			headers: { ...commonHeaders, "User-Agent": discordUserAgent },
		});

		if (per.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		const res: any = await per.json();
		return { data: res?.data?.hits || null };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const BilibiliGlobal = async function BilibiliGlobal(que: string, type: string = "video", order?: string) {
	if (!que) return null;

	try {
		const wts = String(Math.floor(Date.now() / 1000));
		const baseParams: Record<string, string> = {
			keyword: que,
			page: "1",
			pagesize: "10",
			search_type: type,
			highlight: "1",
			wts,
			...(order ? { order } : {}),
		};
		const signedPayload = Object.entries(baseParams)
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([key, value]) => `${key}=${value}`)
			.join("&");
		const w_rid = new Bun.CryptoHasher("md5").update(`${signedPayload}XgB5zU5l`).digest("hex");
		const params = new URLSearchParams({ ...baseParams, w_rid });

		const per = await fetch(`https://api.bilibili.com/x/web-interface/wbi/search/all/v2?${params.toString()}`, {
			headers: {
				...commonHeaders,
				Referer: "https://www.bilibili.com/",
				Origin: "https://www.bilibili.com",
			},
		});

		if (per.status === 403) {
			return {
				error: "Bilibili WBI search is asking to verify you're not a bot",
			};
		}

		const res: any = await per.json();
		const prefix = type === "user" ? "bili_user" : type;
		return {
			data: res?.data?.result?.find((f: any) => new RegExp(`^${prefix}`).test(f?.result_type || ""))?.data || res?.data?.result?.find((f: any) => Array.isArray(f?.data))?.data || null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Bilibili = async function Bilibili(que: string) {
	if (!que) return null;

	try {
		const per = await fetch(`https://api.bilibili.tv/intl/gateway/web/v2/search_v2?s_locale=en_US&platform=web&keyword=${encodeURIComponent(que)}&highlight=1&pn=1&ps=10&qid=&sort=0`, {
			headers: commonHeaders,
		});

		if (per.status === 403) {
			return {
				error: "Akamai asking to verify you're not a bot",
			};
		}

		const res: any = await per.json();
		return {
			data: res?.data?.modules?.[0]?.items || res?.data?.modules?.[1]?.items || null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const DiscordApps = async function DiscordApps(que: string) {
	if (!que) return null;

	try {
		const per = await discordFetch(`https://discord.com/api/v10/application-directory/search?query=${encodeURIComponent(que)}&page=1&page_size=10&category_id=1&locale=en-US&source=0`, {
			headers: { ...commonHeaders, "User-Agent": discordUserAgent },
		});

		if (per.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		const res: any = await per.json();
		return { data: res?.results || null };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Jiosaavn = async function Jiosaavn(que: string) {
	if (!que) return null;

	try {
		const per = await fetch(`https://www.jiosaavn.com/api.php?_format=json&n=10&__call=search.getResults&q=${encodeURIComponent(que)}`, {
			headers: commonHeaders,
		});

		const res: any = await per.json();
		const items = res?.results || [];

		return {
			data:
				items?.map((item: any) => {
					const { encrypted_media_url, encrypted_drm_media_url, encrypted_media_path, ...rest } = item;
					return rest;
				}) || null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Twitch = async function Twitch(que: string) {
	if (!que) return null;

	try {
		const bodyhttp = [
			{
				operationName: "SearchResultsPage_SearchResults",
				variables: { platform: "web", query: que, options: { targets: null, shouldSkipDiscoveryControl: false }, requestID: crypto.randomUUID() },
				extensions: {
					persistedQuery: {
						version: 1,
						sha256Hash: "ee645fed322a59291288b848838f8c307451462ae10e78c66e8e8a11297447f4",
					},
				},
			},
			{
				operationName: "SearchTray_SearchSuggestions",
				variables: { queryFragment: que, withOfflineChannelContent: true },
				extensions: {
					persistedQuery: {
						version: 1,
						sha256Hash: "176dee782d1da7f1913242153c4abc4ef2a2b0b5ccb490d4a7b679e72bf1f45e",
					},
				},
			},
		];
		// Alternate app client-id (kd1unb…) — its SearchResultsPage is not integrity-gated, unlike the web client.
		const per = await fetch(`https://gql.twitch.tv/gql`, {
			method: "POST",
			body: JSON.stringify(bodyhttp),
			headers: {
				...commonHeaders,
				"Client-Id": "kd1unb4b3q4t58fwlpcbzcbnm76a8fp",
				"Content-Type": "application/json",
			},
		});

		const res: any = await per.json();
		const { __typename, ...finalres } = {
			...res?.[1]?.data,
			...res?.[0]?.data?.searchFor,
		};

		return { data: finalres || null };
	} catch (e) {
		console.error(e);
		return null;
	}
};
const getTwitchStreaming = async (masterUrl: string): Promise<any> => {
	try {
		const res = await fetch(masterUrl, { headers: { ...commonHeaders } });
		if (!res.ok) return null;
		const text = await res.text();
		if (!text.startsWith("#EXTM3U")) return null;
		const lines = text.split("\n").map((l) => l.trim());
		let video: string | null = null;
		let audio: string | null = null;
		let bestBw = -1;
		for (let i = 0; i < lines.length; i++) {
			const inf = lines[i].match(/^#EXT-X-STREAM-INF:(.+)/)?.[1];
			if (!inf) continue;
			const uri = lines.slice(i + 1).find((l) => l && !l.startsWith("#"));
			if (!uri) continue;
			const abs = new URL(uri, masterUrl).toString();
			if (/VIDEO="audio_only"/.test(inf)) {
				if (!audio) audio = abs;
				continue;
			}
			const bw = Number(inf.match(/BANDWIDTH=(\d+)/)?.[1]);
			if (bw > bestBw) {
				bestBw = bw;
				video = abs;
			}
		}
		if (!video) return null;
		const info: Record<string, string> = {};
		const tag = lines.find((l) => l.startsWith("#EXT-X-TWITCH-INFO:"));
		if (tag) for (const m of tag.matchAll(/([A-Z-]+)="([^"]*)"/g)) info[m[1]] = m[2];
		const streamTime = Number(info["STREAM-TIME"]);
		return {
			nodeLocation: info["NODE"] || null,
			nodeCluster: info["MANIFEST-NODE"] || null,
			serverCluster: info["CLUSTER"] || null,
			sessionId: info["VIDEO-SESSION-ID"] || null,
			broadcastId: info["BROADCAST-ID"] || null,
			startsAt: Number.isFinite(streamTime) ? Math.floor(Date.now() / 1000 - streamTime) : null,
			urls: { video, audio },
		};
	} catch {
		return null;
	}
};
export const TwitchProfile = async function TwitchProfile(que: string) {
	if (!que) return null;
	const segs = que.split(/[?#]/)[0].split("/").filter(Boolean);
	let slug = segs.pop()?.trim().toLowerCase() || "";
	if (/^(about|videos|clips|collections|schedule|events|subscribers|mods|community|chat|directory|search)$/.test(slug)) slug = segs.pop()?.trim().toLowerCase() || "";
	const login = slug;
	if (!login || !/^[a-z0-9_]{3,25}$/.test(login)) return { data: null };

	try {
		const bodyhttp = [
			{
				operationName: "TwitchProfile_Main",
				variables: { login },
				query: 'query TwitchProfile_Main($login:String!){user(login:$login){id login displayName description avatar70:profileImageURL(width:70) avatar150:profileImageURL(width:150) avatar300:profileImageURL(width:300) createdAt followers{totalCount} roles{isAffiliate isPartner} primaryTeam{name displayName} channel{socialMedias{name url}} lastBroadcast{startedAt title} broadcastSettings{language title game{displayName}} stream{title language viewersCount previewImageURL(height:720) game{displayName} createdAt playbackAccessToken(params:{platform:"web" playerBackend:"mediaplayer" playerType:"site"}){value signature}} chatSettings{chatDelayMs slowModeDurationSeconds followersOnlyDurationMinutes isSubscribersOnlyModeEnabled isEmoteOnlyModeEnabled}}}',
			},
			{
				operationName: "TwitchProfile_Extra",
				variables: { login },
				query: "query TwitchProfile_Extra($login:String!){user(login:$login){videos(first:5 sort:TIME){totalCount edges{node{id title viewCount createdAt lengthSeconds previewThumbnailURL(width:320)}}} topClips:clips(first:5){edges{node{id title viewCount createdAt thumbnailURL}}} subscriptionProducts{name price emotes{id token}}}}",
			},
			{
				operationName: "ChannelShell",
				variables: { login },
				extensions: {
					persistedQuery: {
						version: 1,
						sha256Hash: "22a9e108f0a729c3c0f9fbc87bc03891b4f54c7da2aa4a97f228002ba3257e4f",
					},
				},
			},
			{
				operationName: "StreamTagsTrackingChannel",
				variables: { channel: login },
				extensions: {
					persistedQuery: {
						version: 1,
						sha256Hash: "6aa3851aaaf88c320d514eb173563d430b28ed70fdaaf7eeef6ed4b812f48608",
					},
				},
			},
			{
				operationName: "ContentClassificationContext",
				variables: {
					clipSlug: "",
					isStream: true,
					isClip: false,
					isVOD: false,
					login,
				},
				extensions: {
					persistedQuery: {
						version: 1,
						sha256Hash: "57bb6c1aca3631b2b3e74b1c3c8adbecbbcc3becb70ec52d7c5ef0f90d7c3b02",
					},
				},
			},
		];
		const per = await fetch(`https://gql.twitch.tv/gql`, {
			method: "POST",
			body: JSON.stringify(bodyhttp),
			headers: {
				...commonHeaders,
				"Client-Id": "kimne78kx3ncx6brgo4mv6wki5h1ko",
				"Content-Type": "application/json",
			},
		});

		const pres: any = await per.json().catch(() => null);
		const main = pres?.[0]?.data?.user;
		const extra = pres?.[1]?.data?.user;
		if (!main) return { data: null };
		const shell = pres?.[2]?.data?.userOrError;
		const tags = pres?.[3]?.data?.user?.stream?.freeformTags;
		const cls = pres?.[4]?.data?.user?.stream;
		const { playbackAccessToken: _pat, ...streamRest } = main?.stream || {};
		const bareThumb = (u: any): any => (typeof u === "string" ? u.replace(/-(\d+|{width})x(\d+|{height})(\.\w+)([?#]|$)/, "$3$4") : u);
		let streaming: any = null;
		if (_pat?.value && _pat?.signature) {
			const master = `https://usher.ttvnw.net/api/channel/hls/${login}.m3u8?allow_source=true&allow_audio_only=true&allow_spectre=true&p=${Math.floor(Math.random() * 9000000 + 1000000)}&platform=web&player=twitchweb&supported_codecs=av1,h265,h264&playlist_include_framerate=true&sig=${_pat.signature}&token=${encodeURIComponent(_pat.value)}`;
			streaming = await getTwitchStreaming(master);
		}

		return {
			data: {
				...main,
				bannerImageURL: shell?.bannerImageURL || null,
				primaryColorHex: shell?.primaryColorHex || null,
				socials: main?.channel?.socialMedias || null,
				freeformTags: Array.isArray(tags) ? tags.map((t: any) => t?.name).filter(Boolean) : null,
				contentClassificationLabels: cls?.contentClassificationLabels || null,
				stream: main?.stream
					? {
							...streamRest,
							previewImageURL: bareThumb(streamRest?.previewImageURL),
							id: cls?.id || null,
							gameId: cls?.game?.id || null,
							streaming,
						}
					: null,
				videos: extra?.videos?.edges
					? {
							totalCount: extra.videos.totalCount,
							edges: extra.videos.edges.map((e: any) => ({
								node: {
									...e?.node,
									previewThumbnailURL: typeof e?.node?.previewThumbnailURL === "string" ? e.node.previewThumbnailURL.replace("{width}", "320").replace("{height}", "180") : e?.node?.previewThumbnailURL,
								},
							})),
						}
					: extra?.videos || null,
				topClips: extra?.topClips?.edges ? extra.topClips.edges.map((e: any) => e?.node) : null,
				subscriptionProducts: extra?.subscriptionProducts || null,
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
const pickHighestKickThumbnail = (thumb: any): string | null => {
	try {
		if (!thumb) return null;
		if (typeof thumb === "string") return thumb;
		const srcset = typeof thumb?.srcset === "string" ? thumb.srcset : "";
		let best: string | null = null;
		let bestW = -1;
		for (const part of srcset.split(",")) {
			const m = part.trim().match(/^(\S+)\s+(\d+)w$/);
			if (m && Number(m[2]) > bestW) {
				bestW = Number(m[2]);
				best = m[1];
			}
		}
		if (best) return best;
		return typeof thumb?.src === "string" ? thumb.src : null;
	} catch {
		return typeof thumb?.src === "string" ? thumb.src : null;
	}
};
export const KickSearch = async function KickSearch(que: string, withStream: boolean = false) {
	if (!que) return null;

	try {
		const per = await fetch(`https://search.kick.com/api/v1/search/enriched?query=${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
			},
		});

		if (per.status !== 200) return { data: null };
		const res: any = await per.json().catch(() => null);
		const data = res?.data || null;
		if (data) {
			// withStream=false stays a single upstream request; per-stream playback tokens are opt-in.
			if (withStream && (Array.isArray(data.livestreams) || Array.isArray(data.channels))) {
				// Playback URLs are signed per-request: one extra fetch per stream, slugs deduped and parallel.
				// Best-effort with one retry; failures become null without breaking the response.
				const slugs: string[] = [];
				const seen = new Set<string>();
				for (const ls of data.livestreams ?? []) {
					const slug = ls?.channel?.slug;
					if (slug && !seen.has(slug)) {
						seen.add(slug);
						slugs.push(slug);
					}
				}
				for (const ch of data.channels ?? []) {
					const slug = ch?.slug;
					if (ch?.is_live && slug && !seen.has(slug)) {
						seen.add(slug);
						slugs.push(slug);
					}
				}
				const settled = await Promise.allSettled(
					slugs.map(async (slug: string) => {
						for (let attempt = 0; attempt < 2; attempt++) {
							try {
								const r = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`, {
									headers: {
										...commonHeaders,
										Accept: "application/json",
									},
								});
								if (r.status === 200) {
									const j: any = await r.json().catch(() => null);
									if (typeof j?.playback_url === "string") return j.playback_url;
								}
							} catch {}
							if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 800));
						}
						return null;
					}),
				);
				const playbackBySlug = new Map<string, string | null>();
				settled.forEach((s, i) => playbackBySlug.set(slugs[i], s.status === "fulfilled" ? (s as PromiseFulfilledResult<string | null>).value : null));
				if (Array.isArray(data.livestreams)) {
					data.livestreams = data.livestreams.map((ls: any) => ({
						...ls,
						thumbnail: pickHighestKickThumbnail(ls?.thumbnail),
						playback_url: playbackBySlug.get(ls?.channel?.slug) ?? null,
						channel: ls?.channel
							? {
									...ls.channel,
									thumbnail_url: ls.channel?.id ? `https://web.kick.com/api/v1/channels/${ls.channel.id}/thumbnail.jpeg` : null,
									preview_url: ls.channel?.id ? `https://web.kick.com/api/v1/channels/${ls.channel.id}/preview.mp4` : null,
								}
							: (ls?.channel ?? null),
					}));
				}
				if (Array.isArray(data.channels)) {
					data.channels = data.channels.map((ch: any) => ({
						...ch,
						thumbnail_url: ch?.is_live && ch?.id ? `https://web.kick.com/api/v1/channels/${ch.id}/thumbnail.jpeg` : null,
						preview_url: ch?.is_live && ch?.id ? `https://web.kick.com/api/v1/channels/${ch.id}/preview.mp4` : null,
						// Offline channels 404 on playback, so only live ones get a URL.
						playback_url: ch?.is_live ? (playbackBySlug.get(ch?.slug) ?? null) : null,
					}));
				}
			} else {
				// withoutStream: skip the per-stream fetches, keep free media fields
				if (Array.isArray(data.livestreams)) {
					data.livestreams = data.livestreams.map((ls: any) => ({
						...ls,
						thumbnail: pickHighestKickThumbnail(ls?.thumbnail),
						channel: ls?.channel
							? {
									...ls.channel,
									thumbnail_url: ls.channel?.id ? `https://web.kick.com/api/v1/channels/${ls.channel.id}/thumbnail.jpeg` : null,
									preview_url: ls.channel?.id ? `https://web.kick.com/api/v1/channels/${ls.channel.id}/preview.mp4` : null,
								}
							: (ls?.channel ?? null),
					}));
				}
				if (Array.isArray(data.channels)) {
					data.channels = data.channels.map((ch: any) => ({
						...ch,
						thumbnail_url: ch?.is_live && ch?.id ? `https://web.kick.com/api/v1/channels/${ch.id}/thumbnail.jpeg` : null,
						preview_url: ch?.is_live && ch?.id ? `https://web.kick.com/api/v1/channels/${ch.id}/preview.mp4` : null,
					}));
				}
			}
		}
		return { data };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const KickProfile = async function KickProfile(que: string) {
	if (!que) return null;
	const slug = que.split(/[?#]/)[0].split("/").filter(Boolean).pop()?.trim();
	if (!slug) return null;

	try {
		const per = await fetch(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
			},
		});

		if (per.status !== 200) return { data: null };
		const res: any = await per.json().catch(() => null);
		if (!res) return { data: null };
		// Live preview media is keyed by channel id; offline channels 404, so null them.
		if (res?.livestream && res.livestream?.thumbnail && typeof res.livestream.thumbnail === "object") {
			res.livestream.thumbnail = pickHighestKickThumbnail(res.livestream.thumbnail);
		}
		return {
			data: {
				...res,
				thumbnail_url: res?.livestream && res?.id ? `https://web.kick.com/api/v1/channels/${res.id}/thumbnail.jpeg` : null,
				preview_url: res?.livestream && res?.id ? `https://web.kick.com/api/v1/channels/${res.id}/preview.mp4` : null,
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const ThreadUser = async function ThreadUser(que: string) {
	if (!que) return null;

	try {
		const bodyhttp = {
			query: que,
			first: 50,
			should_fetch_ig_inactive_on_text_app: true,
			should_fetch_friendship_status: false,
			should_fetch_fediverse_profiles: true,
			hide_unconnected_private: false,
			__relay_internal__pv__BarcelonaIsLoggedInrelayprovider: false,
			__relay_internal__pv__BarcelonaIsCrawlerrelayprovider: false,
			__relay_internal__pv__BarcelonaHasDisplayNamesrelayprovider: false,
		};
		const per = await fetch(`https://www.threads.com/graphql/query?doc_id=24871030029227550&variables=${JSON.stringify(bodyhttp)}`, {
			headers: {
				...commonHeaders,
				Origin: "https://www.threads.com",
				"X-IG-App-ID": "1412234116260832",
				"X-LOGGED-OUT-THREADS-MIGRATED-REQUEST": "true",
			},
		});

		const res: any = await per.json();

		return {
			data: res?.data?.xdt_api__v1__users__search_connection?.edges?.map((a: any) => a?.node) || null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Pexels = async function Pexels(que: string, opts?: { orientation?: string; size?: string; color?: string }) {
	if (!que) return null;

	try {
		const extraQs = `${opts?.orientation ? `&orientation=${opts.orientation}` : ""}${opts?.size ? `&size=${opts.size}` : ""}${opts?.color ? `&color=${opts.color}` : ""}`;
		const response = await fetch(`https://api.pexels.com/en-us/api/v2/search?per_page=20&query=${encodeURIComponent(que)}${extraQs}`, {
			headers: {
				...commonHeaders,
				"Secret-Key": process.env.PEXELS || "",
			},
		});

		if (response.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if (response.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const html = await response.text();
		let pull = null;
		try {
			pull = JSON.parse(html);
		} catch {}
		return { data: pull || null };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const TiktokMusicDetail = async function TiktokMusicDetail(query: string) {
	if (!query) return null;

	const musicId = /^\d+$/.test(query.trim()) ? query.trim() : /-(\d+)\/?(?:[?#]|$)/.exec(query)?.[1] || "";
	if (!musicId) {
		return {
			error: "Invalid TikTok music url or id",
		};
	}

	try {
		if (!tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();
		if (!tiktokSessionKeys?.device_id) return null;
		const sess = tiktokSessionKeys;

		const params: Array<[string, string]> = [
			["WebIdLastTime", String(sess.deviceIdCreate)],
			["aid", "1988"],
			["app_language", "en"],
			["app_name", "tiktok_web"],
			["browser_language", "en-US"],
			["browser_name", "Mozilla"],
			["browser_online", "true"],
			["browser_platform", "Win32"],
			["browser_version", TIKTOK_WEB_UA_VERSION],
			["channel", "tiktok_web"],
			["cookie_enabled", "true"],
			["data_collection_enabled", "false"],
			["device_id", String(sess.device_id)],
			["device_platform", "web_pc"],
			["focus_state", "true"],
			["from_page", "music"],
			["history_len", "1"],
			["is_fullscreen", "false"],
			["is_page_visible", "true"],
			["language", "en"],
			["musicId", musicId],
			["odinId", String(sess.odin_id)],
			["os", "windows"],
			["priority_region", ""],
			["referer", ""],
			["region", "US"],
			["root_referer", ""],
			["screen_height", "768"],
			["screen_width", "1366"],
			["tz_name", "Asia/Jakarta"],
			["user_is_login", "false"],
			["webcast_language", "en"],
		];
		const { payload, error } = await tiktokWebApiGet("/api/music/detail/", params, "https://www.tiktok.com/");
		if (error) return { error };
		if (payload?.status_code !== 0) {
			return {
				error: "Tiktok blocked this request",
			};
		}
		const music = payload?.musicInfo || payload?.musicinfo || payload?.music_detail || payload?.music || payload?.data || null;
		return {
			data: music,
		};
	} catch {
		return null;
	}
};
// Guest TikTok identities for web search: a small pool of minted devices,
// rotated when an identity comes back empty (flagged/throttled), with a
// minimum per-identity pacing gap between search calls.
const tiktokPoolMint = async (): Promise<any | null> => {
	try {
		const fresh = await tiktokSessions();
		return fresh?.device_id ? fresh : null;
	} catch {
		return null;
	}
};
const tiktokPoolEnsure = async (): Promise<void> => {
	while (tiktokSessionPool.length < TIKTOK_SESSION_POOL_SIZE) {
		const fresh = await tiktokPoolMint();
		if (!fresh) break;
		if (tiktokSessionPool.some((s: any) => s.device_id === fresh.device_id)) break;
		tiktokSessionPool.push(fresh);
	}
};
const tiktokPoolAcquire = async (): Promise<any | null> => {
	await tiktokPoolEnsure();
	if (!tiktokSessionPool.length) return null;
	tiktokSessionPool.sort((a: any, b: any) => (a._tiktokLastUsed ?? 0) - (b._tiktokLastUsed ?? 0));
	const sess = tiktokSessionPool[0]!;
	const wait = TIKTOK_POOL_PACE_MS - (Date.now() - (sess._tiktokLastUsed ?? 0));
	if (wait > 0) await new Promise((r) => setTimeout(r, wait));
	sess._tiktokLastUsed = Date.now();
	return sess;
};
const tiktokPoolRetire = (sess: any): void => {
	tiktokSessionPool = tiktokSessionPool.filter((s: any) => s !== sess);
};
const tiktokPoolRotate = async (retired: any): Promise<any | null> => {
	if (retired) tiktokPoolRetire(retired);
	const fresh = await tiktokPoolAcquire();
	if (fresh) tiktokSessionKeys = fresh;
	return fresh;
};
const tiktokSearchVideoOnce = async function tiktokSearchVideoOnce(que: string, limit: number = 1, sort_type: number = 0) {
	if (!que) return null;

	const sortType = Number(sort_type) === 1 ? 1 : 0;
	if (!que) return null;

	try {
		let sess = await tiktokPoolAcquire();
		if (!sess?.device_id) return null;
		tiktokSessionKeys = sess;

		// TikTok answers blank for small counts; always request at least 10
		// and slice the final response down to the caller's limit below.
		const perPage = Math.min(Math.max(limit || 1, 10), 12);
		const items: any[] = [];
		let cursor = 0;
		let historyLen = 2;
		let lastText = "";
		let lastNil = "";

		for (let page = 0; page < 5 && items.length < limit; page++) {
			const params: Array<[string, string]> = [["WebIdLastTime", String(sess.deviceIdCreate)], ["aid", "1340"], ["app_language", "en"], ["app_name", "tiktok_web"], ["browser_language", "en-US"], ["browser_name", "Mozilla"], ["browser_online", "true"], ["browser_platform", "Win32"], ["browser_version", TIKTOK_WEB_UA_VERSION], ["channel", "tiktok_web"], ["cookie_enabled", "true"], ["count", String(perPage)], ["cursor", String(cursor)], ["data_collection_enabled", "false"], ["device_id", String(sess.device_id)], ["device_platform", "web_pc"], ["focus_state", "true"], ["from_page", "search"], ["history_len", String(historyLen)], ["is_fullscreen", "false"], ["is_non_personalized_search", "0"], ["is_page_visible", "true"], ["keyword", que], ...(sortType === 1 ? [["sort_type", "1"] as [string, string]] : []), ["language", "en"], ["odinId", String(sess.odin_id)], ["offset", String(cursor)], ["os", "windows"], ["priority_region", ""], ["referer", ""], ["region", "US"], ["root_referer", ""], ["screen_height", "768"], ["screen_width", "1366"], ["tz_name", "Asia/Jakarta"], ["user_is_login", "false"], ["web_search_code", TIKTOK_WEB_SEARCH_CODE], ["webcast_language", "en"]];
			if (sess.abVersion) {
				const at = params.findIndex(([k]) => k === "cookie_enabled");
				params.splice(at < 0 ? params.length : at, 0, ["client_ab_versions", String(sess.abVersion)]);
			}
			const sp = new URLSearchParams();
			for (const [k, v] of params) sp.append(k, v);
			const baseQs = sp.toString();
			const dynosaur = webDynosaurEncrypt(baseQs, "", TIKTOK_WEB_UA, TIKTOK_WEB_SIGN_OPTS);
			const preGnarly = `${baseQs}&X-Dynosaur=${dynosaur}`;
			const gnarly = webGnarlyEncrypt(`${preGnarly}&X-Bogus=1`, "", TIKTOK_WEB_UA, { ...TIKTOK_WEB_SIGN_OPTS, enc_reqs: 6 });
			// general/full is the endpoint the web search page uses; item/full
			// is kept as a fallback for pages where general answers empty.
			const fetchSearchPage = async (apiPath: string): Promise<{ payload: any | null; pageItems: any[] }> => {
				const url = `https://www.tiktok.com${apiPath}?${preGnarly}&X-Bogus=1&X-Gnarly=${gnarly}`;
				const res: any = await tiktokWebSearchCloak.get(url, {
					headers: {
						...commonHeaders,
						Accept: "*/*",
						Referer: `https://www.tiktok.com/search/video?q=${encodeURIComponent(que)}`,
						"Sec-Fetch-Dest": "empty",
						"Sec-Fetch-Mode": "cors",
						"Sec-Fetch-Site": "same-origin",
						"User-Agent": TIKTOK_WEB_UA,
					},
				});
				const text = String(res?.text ?? "");
				if (text) lastText = text;
				const minted = String(res?.headers?.["x-ms-token"] || "");
				if (minted) {
					try {
						tiktokWebSearchCloak.setCookie("msToken", minted, {
							domain: ".tiktok.com",
							path: "/",
							secure: true,
						});
					} catch {}
				}
				if (Number(res?.statusCode ?? 0) !== 200 || !text) return { payload: null, pageItems: [] };
				let payload: any = null;
				try {
					payload = JSON.parse(text);
				} catch {
					return { payload: null, pageItems: [] };
				}
				// general/full wraps video hits as { type: 1, item }, mixed with
				// users and other types; item/full returned a flat item_list.
				const pageItems: any[] = Array.isArray(payload?.item_list) ? payload.item_list : Array.isArray(payload?.data) ? payload.data.map((entry: any) => entry?.item).filter((item: any) => item?.id) : [];
				return { payload, pageItems };
			};

			try {
				const ttwid = /ttwid=([^;]+)/.exec(sess.cookie || "")?.[1] || "";
				const csrf = /tt_csrf_token=([^;]+)/.exec(sess.cookie || "")?.[1] || "";
				if (ttwid)
					tiktokWebSearchCloak.setCookie("ttwid", decodeURIComponent(ttwid), {
						domain: ".tiktok.com",
						path: "/",
						secure: true,
					});
				if (csrf)
					tiktokWebSearchCloak.setCookie("tt_csrf_token", csrf, {
						domain: ".tiktok.com",
						path: "/",
						secure: true,
					});
			} catch {}

			let { payload, pageItems } = await fetchSearchPage("/api/search/general/full/");
			if (!items.length && (payload?.status_code !== 0 || pageItems.length === 0)) {
				const fallback = await fetchSearchPage("/api/search/item/full/");
				if (fallback.pageItems.length) {
					payload = fallback.payload;
					pageItems = fallback.pageItems;
				}
			}
			if (payload?.status_code !== 0 || pageItems.length === 0) {
				if (items.length) break;
				lastNil = payload?.search_nil_info?.search_nil_item || payload?.status_msg || "";
				if (page % 2 === 1) {
					const rotated = await tiktokPoolRotate(sess);
					if (rotated) sess = rotated;
				}
				continue;
			}
			for (const item of pageItems) {
				if (item?.id && !items.some((x: any) => x.id === item.id)) items.push(item);
			}
			if (!payload.has_more) break;
			cursor = Number(payload.cursor ?? cursor + perPage) || 0;
			historyLen += 1;
		}

		if (!lastText) {
			return {
				error: "Akamai asking to verify you're not a bot",
			};
		}

		if (!items.length) {
			return {
				error: lastNil ? `Tiktok hid for this results (${lastNil})` : "Tiktok hid for this results",
			};
		}

		const data = await Promise.all(
			items.slice(0, limit).map(async (item: any) => {
				const video = item.video || {};
				const bestGear = tiktokBestGear(video.bitrateInfo);
				const rawPlayUrl = bestGear?.PlayAddr?.UrlList?.find((u: string) => u.includes("aweme/v1/play")) || bestGear?.PlayAddr?.UrlList?.[0] || video.playAddr || video.downloadAddr;
				const playUrl = await resolveTiktokPlayUrl(rawPlayUrl);
				const restVideo = { ...video };
				delete restVideo.bitrateInfo;
				return {
					...item,
					video: {
						...restVideo,
						...(playUrl ? { playUrl } : {}),
						...(bestGear
							? {
									quality: {
										resolution: `${bestGear.PlayAddr?.Width}x${bestGear.PlayAddr?.Height}`,
										bitrate: bestGear.Bitrate,
										codec: bestGear.CodecType,
									},
								}
							: {}),
					},
				};
			}),
		);
		return {
			data,
		};
	} catch {
		return null;
	}
};

// Serializes video searches (single shared cloak jar) while identities
// rotate from the guest pool when one comes back empty.
export const TiktokSearchVideo = async function TiktokSearchVideo(que: string, limit: number = 1, sort_type: number = 0) {
	if (!que) return null;
	let release!: () => void;
	const prev = tiktokSearchChain;
	tiktokSearchChain = new Promise<void>((r) => {
		release = r;
	});
	await prev;
	try {
		return await tiktokSearchVideoOnce(que, limit, sort_type);
	} finally {
		release();
	}
};

export const TiktokSearchLive = async function TiktokSearchLive(que: string, limit: number = 1, cursor: number = 0) {
	if (!que) return null;

	try {
		if (!tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();
		const cookie = tiktokSessionKeys?.cookie || "";
		const sp = new URLSearchParams();
		const params: Array<[string, string]> = [
			["aid", "1988"],
			["app_language", "en"],
			["app_name", "tiktok_web"],
			["browser_language", "en-US"],
			["browser_name", "Mozilla"],
			["browser_platform", "Linux x86_64"],
			["browser_version", "5.0 (X11)"],
			["cookie_enabled", "true"],
			["count", String(Math.min(Math.max(limit || 1, 1), 20))],
			["device_platform", "web_pc"],
			["focus_state", "true"],
			["from_page", "search"],
			["history_len", "4"],
			["is_fullscreen", "false"],
			["is_page_visible", "true"],
			["keyword", que],
			["offset", String(Math.max(0, Number(cursor) || 0))],
			["os", "linux"],
			["priority_region", ""],
			["referer", ""],
			["region", "US"],
			["screen_height", "1080"],
			["screen_width", "1920"],
			["tz_name", "America/New_York"],
			["webcast_language", "en"],
		];
		for (const [k, v] of params) sp.append(k, v);
		const res = await fetch(`https://www.tiktok.com/api/search/live/full/?${sp.toString()}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Origin: "https://www.tiktok.com",
				Referer: "https://www.tiktok.com/",
				...(cookie ? { Cookie: cookie } : {}),
			},
			signal: AbortSignal.timeout(15000),
		});
		const text = await res.text();
		if (res.status !== 200 || !text) return { error: "Tiktok blocked this request" };
		let payload: any = null;
		try {
			payload = JSON.parse(text);
		} catch {
			return { error: "Tiktok blocked this request" };
		}
		if (payload?.status_code !== 0) {
			return {
				error: payload?.status_msg || "Tiktok blocked this request",
				status_code: payload?.status_code,
			};
		}
		const rawItems = Array.isArray(payload?.data) ? payload.data : [];
		const data = rawItems.slice(0, Math.min(Math.max(limit || 1, 1), 20)).map((item: any) => {
			let room = null;
			const raw = item?.live_info?.raw_data;
			if (typeof raw === "string") {
				try {
					room = JSON.parse(raw);
				} catch {}
			}
			return { ...item, ...(room ? { room } : {}) };
		});
		return {
			data,
			cursor: Number(payload?.cursor ?? Math.max(0, Number(cursor) || 0) + rawItems.length) || 0,
			has_more: !!payload?.has_more,
		};
	} catch {
		return null;
	}
};
export const TiktokMusic = async function TiktokMusic(que: string, limit: number = 1, refresh_auth: boolean = false) {
	if (!que) return null;

	try {
		if (refresh_auth || !tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();
		if (!tiktokSessionKeys?.device_id) return null;
		const sess = tiktokSessionKeys;
		const params: Array<[string, string]> = [
			["WebIdLastTime", String(sess.deviceIdCreate)],
			["aid", "1988"],
			["app_language", "en"],
			["app_name", "tiktok_web"],
			["browser_language", "en-US"],
			["browser_name", "Mozilla"],
			["browser_online", "true"],
			["browser_platform", "Win32"],
			["browser_version", TIKTOK_WEB_UA_VERSION],
			["channel", "tiktok_web"],
			["cookie_enabled", "true"],
			["count", String(Math.min(Math.max(limit || 1, 1), 20))],
			["cursor", "0"],
			["data_collection_enabled", "false"],
			["device_id", String(sess.device_id)],
			["device_platform", "web_pc"],
			["focus_state", "true"],
			["from_page", "search"],
			["history_len", "2"],
			["is_fullscreen", "false"],
			["is_page_visible", "true"],
			["keyword", que],
			["language", "en"],
			["odinId", String(sess.odin_id)],
			["offset", "0"],
			["os", "windows"],
			["priority_region", ""],
			["referer", ""],
			["region", "US"],
			["screen_height", "768"],
			["screen_width", "1366"],
			["tz_name", "Asia/Jakarta"],
			["user_is_login", "false"],
			["web_search_code", TIKTOK_WEB_SEARCH_CODE],
			["webcast_language", "en"],
		];
		if (sess.abVersion) {
			const at = params.findIndex(([k]) => k === "cookie_enabled");
			params.splice(at < 0 ? params.length : at, 0, ["client_ab_versions", String(sess.abVersion)]);
		}
		const { payload, error } = await tiktokWebApiGet("/api/search/music/full/", params, `https://www.tiktok.com/search/music?q=${encodeURIComponent(que)}`);
		if (error) return { error };
		const items = Array.isArray(payload?.data) ? payload.data : [];
		if (payload?.status_code !== 0 || !items.length) {
			if (!refresh_auth) return await TiktokMusic(que, limit, true);
			if (payload?.status_code !== 0) return { error: payload?.status_msg || "Tiktok blocked this request" };
			return {
				_warning: "This endpoint may stop working in future as tiktok keep updating anti-bot protect",
				data: [null, null],
			};
		}
		const infos = items.map((a: any) => a?.music_info || a).filter(Boolean);
		return {
			_warning: "This endpoint may stop working in future as tiktok keep updating anti-bot protect",
			data: [infos[0] || null, infos.length ? infos : null],
		};
	} catch {
		return null;
	}
};
export const TiktokUser = async function TiktokUser(que: string, limit: number = 1, refresh_auth: boolean = false) {
	if (!que) return null;

	try {
		if (refresh_auth || !tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();
		if (!tiktokSessionKeys?.device_id) return null;
		const sess = tiktokSessionKeys;
		const params: Array<[string, string]> = [
			["WebIdLastTime", String(sess.deviceIdCreate)],
			["aid", "1340"],
			["app_language", "en"],
			["app_name", "tiktok_web"],
			["browser_language", "en-US"],
			["browser_name", "Mozilla"],
			["browser_online", "true"],
			["browser_platform", "Win32"],
			["browser_version", TIKTOK_WEB_UA_VERSION],
			["channel", "tiktok_web"],
			["cookie_enabled", "true"],
			["count", String(Math.min(Math.max(limit || 1, 1), 20))],
			["cursor", "0"],
			["data_collection_enabled", "false"],
			["device_id", String(sess.device_id)],
			["device_platform", "web_pc"],
			["focus_state", "true"],
			["from_page", "search"],
			["history_len", "2"],
			["is_fullscreen", "false"],
			["is_page_visible", "true"],
			["keyword", que],
			["language", "en"],
			["odinId", String(sess.odin_id)],
			["offset", "0"],
			["os", "windows"],
			["priority_region", ""],
			["referer", ""],
			["region", "US"],
			["screen_height", "768"],
			["screen_width", "1366"],
			["tz_name", "Asia/Jakarta"],
			["user_is_login", "false"],
			["web_search_code", TIKTOK_WEB_SEARCH_CODE],
			["webcast_language", "en"],
		];
		if (sess.abVersion) {
			const at = params.findIndex(([k]) => k === "cookie_enabled");
			params.splice(at < 0 ? params.length : at, 0, ["client_ab_versions", String(sess.abVersion)]);
		}
		const { payload, error } = await tiktokWebApiGet("/api/search/user/full/", params, `https://www.tiktok.com/search/user?q=${encodeURIComponent(que)}`);
		if (error) return { error };
		const items = Array.isArray(payload?.user_list) ? payload.user_list : [];
		if (payload?.status_code !== 0 || !items.length) {
			if (!refresh_auth) return await TiktokUser(que, limit, true);
			if (payload?.status_code !== 0) return { error: payload?.status_msg || "Tiktok blocked this request" };
			return {
				_warning: "This endpoint may stop working in future as tiktok keep updating anti-bot protect",
				data: null,
			};
		}
		return {
			_warning: "This endpoint may stop working in future as tiktok keep updating anti-bot protect",
			data: items.slice(0, Math.min(Math.max(limit || 1, 1), 20)).map((a: any) => a.user_info),
		};
	} catch {
		return null;
	}
};
// Have TLS Fingerprint, require http2 or above
export const TiktokFeed = async function TiktokFeed(region_code: string = "") {
	if (!tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();

	const clientABVersions: string = tiktokSessionKeys.abVersion || "";
	const region = region_code || "ID";
	const now = new Date();
	const params: Array<[string, string]> = [
		["WebIdLastTime", String(tiktokSessionKeys.deviceIdCreate)],
		["aid", "1988"],
		["app_language", "en"],
		["app_name", "tiktok_web"],
		["browser_language", "en-US"],
		["browser_name", "Mozilla"],
		["browser_online", "true"],
		["browser_platform", "Win32"],
		["browser_version", TIKTOK_WEB_UA_VERSION],
		["channel", "tiktok_web"],
		["clientABVersions", clientABVersions],
		["cookie_enabled", "true"],
		["count", "1"],
		["coverFormat", "2"],
		["cpu_core_number", "8"],
		["dark_mode", "false"],
		["data_collection_enabled", "false"],
		["day_of_week", String(now.getDay())],
		["device_id", String(tiktokSessionKeys.device_id)],
		["device_platform", "web_pc"],
		["device_score", "5.25"],
		["device_type", "web_h265"],
		["enable_cache", "false"],
		["focus_state", "true"],
		["from_page", "fyp"],
		["history_len", "3"],
		["isNonPersonalized", "false"],
		["is_fullscreen", "false"],
		["is_new_user", "true"],
		["is_page_visible", "true"],
		["itemID", ""],
		["language", "en"],
		["launch_mode", "direct"],
		["network", "10"],
		["odinId", String(tiktokSessionKeys.odin_id)],
		["os", "windows"],
		["priority_region", region_code],
		["pullType", "1"],
		["referer", "https://www.tiktok.com/404?fromUrl=/"],
		["region", region],
		["root_referer", "https://www.tiktok.com/404?fromUrl=/"],
		["screen_height", "768"],
		["screen_width", "1366"],
		["showAboutThisAd", "true"],
		["showAds", "false"],
		["store_region", region],
		["time_of_day", String(now.getHours())],
		["tz_name", "Asia/Jakarta"],
		["video_encoding", "dash"],
		["vv_count", "0"],
		["vv_count_fyp", "0"],
		["watchLiveLastTime", ""],
		["webcast_language", "en"],
		["window_height", "721"],
		["window_width", "1078"],
	];
	const sp = new URLSearchParams();
	for (const [k, v] of params) sp.append(k, v);
	const baseQs = sp.toString();
	const dynosaur = webDynosaurEncrypt(baseQs, "", TIKTOK_WEB_UA, {
		...TIKTOK_WEB_SIGN_OPTS,
		field_53: "www.tiktok.com",
	});
	const preGnarly = `${baseQs}&X-Dynosaur=${dynosaur}&msToken=`;
	const gnarly = webGnarlyEncrypt(`${preGnarly}&X-Bogus=1`, "", TIKTOK_WEB_UA, {
		...TIKTOK_WEB_SIGN_OPTS,
		enc_reqs: 6,
	});
	const signedUrl = `https://www.tiktok.com/api/recommend/item_list/?${preGnarly}&X-Bogus=1&X-Gnarly=${gnarly}`;
	const headers = {
		...commonHeaders,
		"User-Agent": TIKTOK_WEB_UA,
		Cookie: tiktokSessionKeys?.cookie,
		Referer: "https://www.tiktok.com/foryou",
		"Sec-Fetch-Dest": "empty",
		"Sec-Fetch-Mode": "cors",
		"Sec-Fetch-Site": "same-origin",
	};

	for (let i = 0; i < 3; i++) {
		try {
			const pul = await fetch(signedUrl, { headers });
			const res = await pul.text();

			if (res === "" || pul.status !== 200) {
				if (i === 2 || res === "") return { error: "Akamai asking to verify you're not a bot" };
				await new Promise((r) => setTimeout(r, 1000));
				continue;
			}

			let testres: any;
			try {
				testres = JSON.parse(res);
			} catch {
				if (i === 2) return { data: null };
				await new Promise((r) => setTimeout(r, 1000));
				continue;
			}

			const itemList = testres?.itemList || [];
			if (itemList.length === 0 || !itemList?.[0]?.video?.playAddr) {
				if (i === 2) return { data: null };
				await new Promise((r) => setTimeout(r, 1000));
				continue;
			}

			const data = await Promise.all(
				itemList.map(async (item: any) => {
					const videoInfo = item.video || {};
					const bitrateInfo = videoInfo.bitrateInfo || [];

					const sortedBitrateAsc = [...bitrateInfo].sort((a: any, b: any) => (a.Bitrate || 0) - (b.Bitrate || 0));
					const sortedBitrateDesc = [...bitrateInfo].sort((a: any, b: any) => (b.PlayAddr?.Width || 0) * (b.PlayAddr?.Height || 0) - (a.PlayAddr?.Width || 0) * (a.PlayAddr?.Height || 0));

					const videoUrl = tiktokPlayUrl((videoInfo.PlayAddrStruct?.UrlList || []).find((u: string) => u.includes("aweme/v1/play")));
					const highestVideoUrl = tiktokPlayUrl(sortedBitrateDesc[0]?.PlayAddr?.UrlList?.find((u: string) => u.includes("aweme/v1/play")));
					const lowestVideoUrl = tiktokPlayUrl(sortedBitrateAsc[0]?.PlayAddr?.UrlList?.find((u: string) => u.includes("aweme/v1/play")));

					const extractRedirect = async (url: string) => {
						try {
							const res = await fetch(url, {
								headers: headers,
								redirect: "manual",
							});
							return res.headers.get("location") || url;
						} catch {
							return url;
						}
					};

					const [finalVideoUrl, finalLowestVideoUrl, finalHighestVideoUrl] = await Promise.all([videoUrl ? extractRedirect(videoUrl) : Promise.resolve(null), lowestVideoUrl ? extractRedirect(lowestVideoUrl) : Promise.resolve(null), highestVideoUrl ? extractRedirect(highestVideoUrl) : Promise.resolve(null)]);

					return {
						aweme_id: item.id,
						videoId: item.video?.videoID,
						url: "https://www.tiktok.com/@" + item.author?.uniqueId + "/video/" + item.id,
						desc: item.desc,
						descLanguage: item?.textLanguage || null,
						challenges: item?.challenges || [],
						create_time: item.createTime.toString(),
						duration: item.video?.duration,
						video_url: finalVideoUrl,
						lowest_video_url: finalLowestVideoUrl || finalVideoUrl,
						highest_video_url: finalHighestVideoUrl || finalVideoUrl,
						bit_rate: sortedBitrateDesc.map((br: any) => ({
							gear: br.GearName,
							bitrate: br.Bitrate,
							res: `${br.PlayAddr?.Width}x${br.PlayAddr?.Height}`,
							format: br.Format,
							codec: br.CodecType,
							play_url: tiktokPlayUrl(br.PlayAddr?.UrlList?.[2]),
						})),
						author: {
							url: "https://www.tiktok.com/@" + item.author?.uniqueId,
							id: item.author?.id,
							secUid: item.author?.secUid,
							unique_id: item.author?.uniqueId,
							nickname: item.author?.nickname,
							desc: item.author?.signature,
							createTime: item.author?.createTime?.toString(),
							verified: item.author?.verified,
							tiktokSeller: item.author?.ttSeller,
							followerCount: item.authorStatsV2?.followerCount.toString(),
							followingCount: item.authorStatsV2?.followingCount.toString(),
							totalLikesCount: item.authorStatsV2?.heartCount.toString(),
							likeCount: item.authorStatsV2?.diggCount.toString(),
							videoCount: item.authorStatsV2?.videoCount.toString(),
							avatar: item.author?.avatarLarger,
						},
						music: {
							url: "https://www.tiktok.com/music/-" + item.music?.id,
							id: item.music?.id,
							title: item.music?.title,
							author: item.music?.authorName,
							cover: item.music?.coverLarge,
							duration: item.music?.duration,
							play_url: item.music?.playUrl,
						},
						statistics: {
							comment_count: item.stats?.commentCount.toString(),
							digg_count: item.stats?.diggCount.toString(),
							play_count: item.stats?.playCount.toString(),
							share_count: item.stats?.shareCount.toString(),
						},
						cover: item.video?.cover,
						origin_cover: item.video?.originCover,
						dynamic_cover: item.video?.dynamicCover,
					};
				}),
			);

			return {
				_warning: "This endpoint may stop working in future as tiktok keep updating anti-bot protect",
				data: data?.[0] || null,
				altData: testres?.itemList?.[0] || null,
			};
		} catch (err) {
			if (i === 2) return null;
			await new Promise((r) => setTimeout(r, 1000));
		}
	}
	return null;
};
export const DiscordTiktokFeed = async function DiscordTiktokFeed(token: string, channelId: string, messageId?: string) {
	if (!token) return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };

	try {
		const channelCheck = await discordFetch(`https://discord.com/api/v10/channels/${channelId}`, {
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
		});

		const channelData: any = await channelCheck.json();

		if (channelCheck.status !== 200) {
			return { error: channelData || "Channel verification failed" };
		}

		if (messageId) {
			const messageCheck = await discordFetch(`https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`, {
				headers: {
					Authorization: `Bot ${token}`,
					"Content-Type": "application/json",
					"User-Agent": discordUserAgent,
				},
			});

			const messageData: any = await messageCheck.json();

			if (messageCheck.status !== 200) {
				return { error: messageData || "Message verification failed" };
			}
		}
	} catch (e: any) {
		return { error: e.message || "Failed to verify Discord resources" };
	}

	const feed = await TiktokFeed();
	if (!feed || !feed.data) return { error: "Akamai asking to verify you're not a bot" };

	const item = feed.data;
	const footerText = "TikTok | " + new Date(Number(item.create_time) * 1000).toLocaleString() + " | ❤️ " + formatAbbreviatedNumber(item.statistics.digg_count) + " 👁️ " + formatAbbreviatedNumber(item.statistics.play_count) + " 💬 " + formatAbbreviatedNumber(item.statistics.comment_count);

	const embed = {
		color: 0x000000,
		author: {
			name: item.author.unique_id,
			url: item.author.url,
			icon_url: item.author.avatar,
		},
		description: item.desc,
		url: item.url,
		footer: {
			text: footerText,
			icon_url: "https://sf16-sg.tiktokcdn.com/obj/eden-sg/uvkuhyieh7lpqpbj/pwa/512x512.png",
		},
	};

	const MAX_DISCORD_SIZE = 8388608;
	const urlsToTry = [item.highest_video_url, item.video_url].filter((u, i, a) => u && a.indexOf(u) === i);
	let videoBuffer: ArrayBuffer | null = null;

	for (const url of urlsToTry) {
		try {
			const vidReq = await fetch(url as string, {
				headers: {
					...commonHeaders,
					Referer: "https://www.tiktok.com/",
				},
			});

			const contentLength = parseInt(vidReq.headers.get("content-length") || "0");

			if (contentLength > MAX_DISCORD_SIZE) {
				continue;
			}

			const buffer = await vidReq.arrayBuffer();
			if (buffer.byteLength <= MAX_DISCORD_SIZE) {
				videoBuffer = buffer as ArrayBuffer;
				break;
			}
		} catch (e) {
			continue;
		}
	}

	let filename =
		item.desc
			?.replace(/[^a-z0-9 ]/gi, "_")
			.replace(/_{2,}/g, "_")
			.trim()
			.substring(0, 50) || "video-" + item.aweme_id;

	filename += ".mp4";

	const form = new FormData();
	const payload: any = {
		embeds: [embed],
		content: "",
	};

	if (videoBuffer) {
		payload.attachments = [
			{
				id: 0,
				filename: filename,
			},
		];
		// @ts-ignore
		form.append("files[0]", new Blob([videoBuffer]), filename);
	}

	form.append("payload_json", JSON.stringify(payload));

	try {
		const url = messageId ? `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}` : `https://discord.com/api/v10/channels/${channelId}/messages`;

		const response = await discordFetch(url, {
			method: messageId ? "PATCH" : "POST",
			headers: {
				Authorization: `Bot ${token}`,
				"User-Agent": discordUserAgent,
			},
			body: form,
		});

		const resJson: any = await response.json();
		return { data: resJson };
	} catch (e: any) {
		return { error: e.message };
	}
};
export const DiscordStream = async function DiscordStream(token: string, channelId: string, messageId?: string, url?: string, clone?: boolean, onEmbed?: boolean, name?: string, fallbackEmbed?: boolean) {
	if (!token) return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };
	if (!url) return { error: "Missing url" };

	let messageData: any = null;

	try {
		const channelCheck = await discordFetch(`https://discord.com/api/v10/channels/${channelId}`, {
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
		});

		const channelData: any = await channelCheck.json();

		if (channelCheck.status !== 200) {
			return { error: channelData || "Channel verification failed" };
		}

		if (messageId) {
			const messageCheck = await discordFetch(`https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`, {
				headers: {
					Authorization: `Bot ${token}`,
					"Content-Type": "application/json",
					"User-Agent": discordUserAgent,
				},
			});

			messageData = await messageCheck.json();

			if (messageCheck.status !== 200) {
				return { error: messageData || "Message verification failed" };
			}
		}
	} catch (e: any) {
		return { error: e.message || "Failed to verify Discord resources" };
	}

	const MAX_DISCORD_SIZE = 8388608;

	let videoBuffer: ArrayBuffer | null = null;
	let filename = "file";
	let contentType = "application/octet-stream";
	let fileTooLarge = false;

	try {
		const vidReq = await fetch(url, {
			headers: {
				...commonHeaders,
				referer: new URL(url).origin,
			},
		});

		const contentLength = parseInt(vidReq.headers.get("content-length") || "0");
		contentType = vidReq.headers.get("content-type") || contentType;

		const contentDisposition = vidReq.headers.get("content-disposition");
		if (contentDisposition) {
			const fileNameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
			if (fileNameMatch) {
				filename = fileNameMatch[1];
			}
		} else {
			try {
				const urlObj = new URL(url);
				const pathParts = urlObj.pathname.split("/");
				const lastPart = pathParts[pathParts.length - 1];
				if (lastPart && lastPart.includes(".")) {
					filename = lastPart;
				}
			} catch {}
		}

		if (contentLength > MAX_DISCORD_SIZE) {
			await vidReq.body?.cancel();
			fileTooLarge = true;
		}

		if (!fileTooLarge) {
			videoBuffer = await vidReq.arrayBuffer();
			if (videoBuffer.byteLength > MAX_DISCORD_SIZE) {
				fileTooLarge = true;
				videoBuffer = null;
			}
		}
	} catch (e: any) {
		return { error: "Failed to download content: " + e.message };
	}

	if (!filename.includes(".") && contentType !== "application/octet-stream") {
		if (contentType.includes("video/mp4")) filename += ".mp4";
		else if (contentType.includes("audio/mp4")) filename += ".m4a";
		else if (contentType.includes("audio/mpeg")) filename += ".mp3";
		else if (contentType.includes("video/")) filename += "." + contentType.split("/")[1].split(";")[0];
		else if (contentType.includes("audio/")) filename += "." + contentType.split("/")[1].split(";")[0];
		else if (contentType.includes("image/")) filename += "." + contentType.split("/")[1].split(";")[0].replace("jpeg", "jpg");
	}

	if (name) {
		const ext = filename.includes(".") ? filename.split(".").pop() : "";
		filename = ext ? `${name}.${ext}` : name;
	}

	const form = new FormData();
	const payload: any = {};

	if (clone && messageId && messageData) {
		if (onEmbed && messageData.embeds && messageData.embeds.length > 0) {
			payload.embeds = messageData.embeds;
			payload.embeds[0].image = { url: `attachment://${filename}` };
		}
	} else if (messageId) {
		payload.content = "";
		payload.embeds = [];
		payload.components = [];
		payload.attachments = [];
	} else {
		payload.content = "";
	}

	if (fileTooLarge) {
		if (fallbackEmbed && clone && messageData && messageData.embeds && messageData.embeds.length > 0) {
			payload.embeds = messageData.embeds;
			if (!payload.embeds[0].image) payload.embeds[0].image = {};
			payload.embeds[0].image.url = url;
			if (payload.content === undefined && messageData.content) payload.content = messageData.content;
			if (payload.components === undefined && messageData.components) payload.components = messageData.components;
		} else {
			let currentContent = payload.content;
			if (currentContent === undefined && clone && messageData) {
				currentContent = messageData.content;
			}
			currentContent = currentContent || "";

			const separator = currentContent.length > 0 ? "\n" : "";
			payload.content = currentContent + separator + url;
		}
	}

	if (videoBuffer) {
		payload.attachments = [
			{
				id: 0,
				filename: filename,
			},
		];
		// @ts-ignore
		form.append("files[0]", new Blob([videoBuffer]), filename);
	}

	form.append("payload_json", JSON.stringify(payload));

	try {
		const discordUrl = messageId ? `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}` : `https://discord.com/api/v10/channels/${channelId}/messages`;

		const response = await discordFetch(discordUrl, {
			method: messageId ? "PATCH" : "POST",
			headers: {
				Authorization: `Bot ${token}`,
				"User-Agent": discordUserAgent,
			},
			body: form,
		});

		const resJson: any = await response.json();
		return { data: resJson };
	} catch (e: any) {
		return { error: "Failed to upload to Discord: " + e.message };
	}
};
export const DiscordTTS = async function DiscordTTS(token: string, channelId: string, q: string, file_name?: string, messageId?: string, clone?: boolean, lang?: string, quality?: string) {
	if (!token) return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };
	if (!q) return { error: "Missing q" };

	let messageData: any = null;

	try {
		const channelCheck = await discordFetch(`https://discord.com/api/v10/channels/${channelId}`, {
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
		});

		const channelData: any = await channelCheck.json();

		if (channelCheck.status !== 200) {
			return { error: channelData || "Channel verification failed" };
		}

		if (messageId) {
			const messageCheck = await discordFetch(`https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`, {
				headers: {
					Authorization: `Bot ${token}`,
					"Content-Type": "application/json",
					"User-Agent": discordUserAgent,
				},
			});

			messageData = await messageCheck.json();

			if (messageCheck.status !== 200) {
				return { error: messageData || "Message verification failed" };
			}
		}
	} catch (e: any) {
		return { error: e.message || "Failed to verify Discord resources" };
	}

	const audio = quality && quality !== "low" ? await googleCloudTTS(q, lang || "en") : await googleTTS(q, lang || "en");
	if (!audio || audio.byteLength === 0) return { error: "Failed to synthesize speech" };

	const MAX_DISCORD_SIZE = 10485760;
	if (audio.byteLength > MAX_DISCORD_SIZE) {
		return { error: "Synthesized audio exceeds Discord's 10MB limit" };
	}

	let filename = file_name && file_name.length > 0 ? file_name : "tts.mp3";
	if (!filename.includes(".")) filename += ".mp3";

	const form = new FormData();
	const payload: any = { content: "" };

	if (clone && messageId && messageData) {
		payload.content = messageData.content || "";
		if (messageData.embeds && messageData.embeds.length > 0) {
			payload.embeds = messageData.embeds;
		}
		if (messageData.components && messageData.components.length > 0) {
			payload.components = messageData.components;
		}
	} else if (messageId) {
		payload.embeds = [];
		payload.components = [];
	}

	payload.attachments = [
		{
			id: 0,
			filename,
		},
	];
	// @ts-ignore
	form.append("files[0]", new Blob([audio]), filename);
	form.append("payload_json", JSON.stringify(payload));

	try {
		const discordUrl = messageId ? `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}` : `https://discord.com/api/v10/channels/${channelId}/messages`;

		const response = await discordFetch(discordUrl, {
			method: messageId ? "PATCH" : "POST",
			headers: {
				Authorization: `Bot ${token}`,
				"User-Agent": discordUserAgent,
			},
			body: form,
		});

		const resJson: any = await response.json();
		const ttsData = {
			text: q,
			lang: [lang || "en", findLangCode(lang || "en")],
			quality: quality || "low",
			size: audio.byteLength,
			filename,
		};
		return { data: resJson, altData: ttsData };
	} catch (e: any) {
		return { error: "Failed to upload to Discord: " + e.message };
	}
};
export const infoTwitterUser = async function infoTwitterUser(que: string, refresh_auth?: boolean): Promise<any> {
	if (!que) return null;
	if (refresh_auth || !twitterAuth || !twitterObj?.UserByScreenName || !twitterObj?.UserTweets) {
		await twitterKey("UserByScreenName");
		await twitterKey("UserTweets");
	}

	try {
		const queryId = twitterObj?.UserByScreenName?.[0];
		const features = JSON.stringify(twitterObj?.UserByScreenName?.[1]);
		const variables = JSON.stringify({
			screen_name: que,
			withGrokTranslatedBio: true,
		});
		const fieldToggles = JSON.stringify({
			withPayments: true,
			withAuxiliaryUserLabels: true,
		});

		const pul = await fetch(`https://api.x.com/graphql/${queryId}/UserByScreenName?variables=${encodeURIComponent(variables)}&features=${encodeURIComponent(features)}&fieldToggles=${encodeURIComponent(fieldToggles)}`, {
			headers: {
				...commonHeaders,
				"content-type": "application/json",
				authorization: "Bearer " + twitterAuth,
				"x-client-transaction-id": twitterObj?.UserByScreenName?.[2],
			},
		});

		if (pul.status === 403) {
			return {
				error: "Bad auth",
			};
		}

		if ((pul.status === 401 || pul.status === 400) && !refresh_auth) return await infoTwitterUser(que, true);

		const responseText = await pul.text();
		let res;
		try {
			res = JSON.parse(responseText);
		} catch {
			return null;
		}
		let res2: any = {};
		let res3: any = {};
		if (res?.data?.user?.result?.rest_id) {
			const queryId2 = twitterObj?.UserTweets?.[0];
			const features2 = JSON.stringify(twitterObj?.UserTweets?.[1]);
			const variables2 = JSON.stringify({
				userId: res?.data?.user?.result?.rest_id,
				includePromotedContent: false,
				withQuickPromoteEligibilityTweetFields: true,
				withVoice: true,
			});
			const fieldToggles2 = JSON.stringify({ withArticlePlainText: true });
			const [pul2, pul3] = await Promise.all([
				fetch(`https://syndication.twitter.com/srv/timeline-profile/user-id/${res?.data?.user?.result?.rest_id}`, {
					headers: commonHeaders,
				}),
				fetch(`https://api.x.com/graphql/${queryId2}/UserTweets?variables=${encodeURIComponent(variables2)}&features=${encodeURIComponent(features2)}&fieldToggles=${encodeURIComponent(fieldToggles2)}`, {
					headers: {
						...commonHeaders,
						"content-type": "application/json",
						authorization: "Bearer " + twitterAuth,
						"x-client-transaction-id": twitterObj?.UserTweets?.[2],
					},
				}),
			]);
			try {
				const body2 = await pul2.text();
				if (body2 && body2.includes('type="application/json">')) {
					res2 = parseScriptJsonAfter(body2, 'type="application/json">');
				}
			} catch (e) {
				console.error("Twitter Syndication Parse Error:", e);
			}

			try {
				if (pul3.status === 200) {
					const res3_raw: any = await pul3.json();
					res3 = res3_raw?.data?.user?.result?.timeline?.timeline?.instructions?.flatMap((f: any) => f?.entries || (f?.entry ? [f.entry] : []));
				} else {
					res3 = {
						error: await pul3.text(),
					};
				}
			} catch (e) {
				console.error("Twitter API JSON Parse Error:", e);
			}
		}

		const finalres = {
			...(res?.data?.user?.result || null),
			timeline: {
				page: res3?.[0] ? res3 : { error: "Not available / Geo-restrict" },
				embed: res2?.props?.pageProps?.timeline?.entries?.[0] ? res2?.props?.pageProps?.timeline?.entries?.map((k: any) => k.content.tweet) : res2?.props?.pageProps?.contextProvider?.hasResults ? { error: "Not available / Geo-restrict" } : null,
			},
		};

		return {
			_warning: "This endpoint may stop working in future due to ongoing migration from Twitter",
			data: finalres?.rest_id ? finalres : null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoTwitterTweet = async function infoTwitterTweet(que: string, refresh_auth?: boolean): Promise<any> {
	if (!que) return null;
	if (refresh_auth || !twitterAuth || !twitterObj?.TweetResultByRestId) {
		await twitterKey("TweetResultByRestId");
	}

	try {
		const queryId = twitterObj?.TweetResultByRestId?.[0];
		const features = JSON.stringify(twitterObj?.TweetResultByRestId?.[1]);
		const variables = JSON.stringify({
			tweetId: que,
			includePromotedContent: false,
			withBirdwatchNotes: true,
			withVoice: true,
			withCommunity: true,
		});

		const [pul, pul2] = await Promise.all([
			fetch(`https://api.x.com/graphql/${queryId}/TweetResultByRestId?variables=${encodeURIComponent(variables)}&features=${encodeURIComponent(features)}`, {
				headers: {
					...commonHeaders,
					"content-type": "application/json",
					authorization: "Bearer " + twitterAuth,
					"x-client-transaction-id": twitterObj?.TweetResultByRestId?.[2],
				},
			}),
			fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${encodeURIComponent(que)}&lang=en&token=abc`, {
				headers: commonHeaders,
			}),
		]);

		if ((pul.status === 401 || pul.status === 400) && !refresh_auth) return await infoTwitterTweet(que, true);

		const tryParseJson = async (p: any) => {
			if (p.status !== 200) return null;
			try {
				return await p.json();
			} catch {
				return null;
			}
		};

		const [res, res2] = await Promise.all([pul.status === 403 ? Promise.resolve({ error: "Bad auth" }) : tryParseJson(pul), tryParseJson(pul2)]);

		return { data: [res?.data?.tweetResult?.result || null, res2 || null] };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const robloxGames = async function robloxGames(que: string) {
	if (!que) return null;

	try {
		const pul1 = await fetch(`https://apis.roblox.com/search-api/omni-search?searchQuery=${encodeURIComponent(que)}&sessionId=abc`, {
			headers: commonHeaders,
		});

		const res1: any = await pul1.json();
		const gamesList = res1.searchResults?.flatMap((group: any) => group.contents) || [];
		const restIds = gamesList
			.filter((b: any) => b?.universeId)
			.map((b: any) => b.universeId)
			.join(",");

		if (!restIds) return { data: gamesList };

		const pul2 = await fetch(`https://games.roblox.com/v1/games?universeIds=${restIds}`, {
			headers: commonHeaders,
		});

		const res2: any = await pul2.json();
		const detailsMap = new Map(res2.data.map((game: any) => [game.id, game]));

		return {
			data: gamesList.map((b: any) => ({
				...b,
				details: b.universeId ? detailsMap.get(b.universeId) || null : null,
			})),
		};
	} catch {
		return null;
	}
};
export const YTChannel = async function YTChannel(que: string) {
	if (!que) return null;
	try {
		await ensurePoToken();
		const jsonResult = await fetchYoutubeWithRetry(
			async () => {
				await getYoutubeVisitorKey();
				const bodyload = JSON.stringify({
					query: que,
					params: "EgIQAg%3D%3D",
					context: {
						client: {
							clientName: "MWEB",
							clientVersion: "2.20271230",
							hl: "en",
							gl: "US",
							...(poTokenCache?.visitor_data ? { visitorData: poTokenCache.visitor_data } : {}),
						},
					},
					...(poTokenCache?.po_token ? { serviceIntegrityDimensions: { poToken: poTokenCache.po_token } } : {}),
				});

				return await fetch("https://m.youtube.com/youtubei/v1/search?prettyPrint=false&fields=contents.sectionListRenderer.contents.itemSectionRenderer.contents.compactChannelRenderer", {
					headers: {
						...commonHeaders,
						"content-type": "application/json",
						...(keyYoutubeVisitor?.cookie ? { Cookie: keyYoutubeVisitor.cookie } : {}),
					},
					body: bodyload,
					method: "POST",
				});
			},
			parseYoutubeJsonResponse,
			"YTChannel",
		);

		if (!jsonResult.ok) {
			return { error: "Rate-limited" };
		}

		const res: any = jsonResult.data;
		const contents = res?.contents?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer?.contents || [];

		let alk: any[] = [];
		contents.forEach((item: any) => {
			const a = item.compactChannelRenderer;
			if (!a) return;

			try {
				const subRuns = a.subscriberCountText?.runs?.map((r: any) => r.text) || [];
				const videoRuns = a.videoCountText?.runs?.map((r: any) => r.text) || [];
				const allMetadata = [...subRuns, ...videoRuns, a.subscriberCountText?.simpleText, a.videoCountText?.simpleText].filter(Boolean);

				const handle = allMetadata.find((t) => t.startsWith("@"));
				const subs = allMetadata.find((t) => t.toLowerCase().includes("subscriber"));
				const videos = allMetadata.find((t) => t.toLowerCase().includes("video") || (t.match(/^\d+/) && !t.includes("subscriber") && !t.startsWith("@")));

				const ava = a.thumbnail?.thumbnails?.[0]?.url?.replace(/=s\d+.*/, "=s0");
				const fom = {
					channelId: a.channelId,
					url: "https://www.youtube.com/channel/" + a.channelId,
					handle: handle || null,
					avatar: absHttps(ava) || null,
					banner: a.tvBanner?.thumbnails?.[0]?.url?.replace(/=w\d+.*/, "=s0") || null,
					name: a.title?.simpleText || a.title?.untranslatedTitle?.runs?.[0]?.text || a.title?.runs?.[0]?.text,
					subscriberCount: parseAbbreviatedNumber(subs),
					videoCount: parseAbbreviatedNumber(videos),
					verified: !!a.ownerBadges?.find((b: any) => b.metadataBadgeRenderer?.style === "BADGE_STYLE_TYPE_VERIFIED" || b.metadataBadgeRenderer?.style === "BADGE_STYLE_TYPE_VERIFIED_ARTIST"),
				};
				alk.push(fom);
			} catch (err) {
				console.error("Error parsing YouTube Channel item:", err);
			}
		});

		if (alk.length === 0) {
			return {
				error: "This search may be inappropriate, Youtube asking to sign-in",
			};
		}

		return { data: alk };
	} catch (e) {
		console.error("YTChannel Global Error:", e);
		return null;
	}
};
export const robloxAudio = async function robloxAudio(que: string) {
	if (!que) return null;

	try {
		const apiHeaders = {
			...commonHeaders,
			Accept: "application/json, text/plain, */*",
			Origin: "https://create.roblox.com",
			Referer: "https://create.roblox.com/",
			"Sec-Fetch-Dest": "empty",
			"Sec-Fetch-Mode": "cors",
			"Sec-Fetch-Site": "same-site",
		};
		const deliveryHeaders = {
			...apiHeaders,
			"Content-Type": "application/json",
		};
		const mapWithConcurrency = async <T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> => {
			const results = new Array<R>(items.length);
			let index = 0;
			await Promise.all(
				Array.from({ length: Math.min(limit, items.length) }, async () => {
					while (index < items.length) {
						const current = index++;
						results[current] = await fn(items[current]!);
					}
				}),
			);
			return results;
		};
		const parseStreamExpiry = (location: string | null): string | null => {
			if (!location) return null;
			try {
				const raw = new URL(location).searchParams.get("Expires") || location.match(/exp=(\d+)/)?.[1];
				const exp = Number(raw);
				return Number.isFinite(exp) && exp > 0 ? new Date(exp * 1000).toISOString() : null;
			} catch {
				return null;
			}
		};

		const pul1 = await fetch(`https://apis.roblox.com/toolbox-service/v1/marketplace/3?limit=40&keyword=${encodeURIComponent(que)}`, {
			headers: commonHeaders,
		});

		const res1: any = await pul1.json();
		const assetList = res1.data || [];
		const ids = assetList.map((b: any) => b.id);
		const assetIds = ids.join(",");

		if (!assetIds) return { data: null };

		const [pul2, pul3, deliveryResponse, reviewCounts] = await Promise.all([
			fetch(`https://apis.roblox.com/toolbox-service/v1/items/details?assetIds=${assetIds}`, {
				headers: commonHeaders,
			}),
			fetch(`https://thumbnails.roblox.com/v1/assets?assetIds=${assetIds}&size=420x420&format=Webp`, {
				headers: commonHeaders,
			}),
			fetch("https://assetdelivery.roblox.com/v1/assets/batch", {
				method: "POST",
				headers: deliveryHeaders,
				body: JSON.stringify(ids.map((id: any) => ({ requestId: `${id}`, assetId: Number(id) }))),
			}).catch(() => null),
			mapWithConcurrency(ids, 8, async (id: any) => {
				try {
					const response = await fetch(`https://apis.roblox.com/asset-reviews-api/v1/assets/${encodeURIComponent(id)}/comments/count`, {
						headers: apiHeaders,
					});
					if (!response.ok) return null;
					const count = Number(await response.text());
					return Number.isFinite(count) ? count : null;
				} catch {
					return null;
				}
			}),
		]);

		const [res2, res3] = await Promise.all([pul2.json() as Promise<any>, pul3.json() as Promise<any>]);
		let deliveryData: any[] = [];
		try {
			const parsed = deliveryResponse ? await deliveryResponse.json() : null;
			if (Array.isArray(parsed)) deliveryData = parsed;
		} catch {}

		const thumbnails = res3.data || [];
		const details = res2.data || [];
		const deliveryByRequestId = new Map<string, any>(deliveryData.map((entry: any) => [String(entry?.requestId), entry]));
		const reviewCountsById = new Map<string, number | null>(ids.map((id: any, index: number) => [String(id), reviewCounts[index] ?? null]));

		return {
			data: details.map((item: any) => {
				const assetId = item.asset?.id;
				const thumb = thumbnails.find((t: any) => t.targetId === assetId);
				const deliveryEntry = deliveryByRequestId.get(String(assetId));
				const streamLocation = deliveryEntry?.location || null;
				const streamUrl = streamLocation ? [{ url: streamLocation }] : Array.isArray(deliveryEntry?.errors) && deliveryEntry.errors.length > 0 ? deliveryEntry.errors : null;
				return {
					title: item.asset.audioDetails?.title || item.asset.name,
					duration: item.asset.duration || 0,
					thumbnail: thumb?.imageUrl || "https://prod.docsiteassets.roblox.com/assets/feeds/robloxYoutubeAvatar.webp",
					url: `https://create.roblox.com/store/asset/${assetId}`,
					stream: streamUrl,
					streamExpiresAt: parseStreamExpiry(streamLocation),
					reviewCount: reviewCountsById.get(String(assetId)) ?? null,
					...item,
				};
			}),
		};
	} catch {
		return null;
	}
};
export const RobloxUsers = async function RobloxUsers(que: string) {
	if (!que) return null;
	const hcSession = new HttpcloakSession({ timeout: 30 });
	const hcOk = (r: any) => {
		const s = responseStatus(r);
		return s >= 200 && s < 300;
	};
	const hcJson = (r: any): any => {
		try {
			if (typeof r?.json === "function") return r.json();
		} catch {}
		try {
			return JSON.parse(typeof r?.text === "string" ? r.text : "");
		} catch {
			return null;
		}
	};
	const hcHeader = (r: any, name: string): string | null => {
		const h = r?.headers || {};
		const k = Object.keys(h).find((x) => x.toLowerCase() === name.toLowerCase());
		if (!k) return null;
		const v = h[k];
		if (Array.isArray(v)) return v[0] ? String(v[0]) : null;
		return v ? String(v) : null;
	};

	try {
		const sessionId = crypto.randomUUID();
		const searchUrl = new URL("https://apis.roblox.com/search-api/omni-search");
		searchUrl.searchParams.set("verticalType", "user");
		searchUrl.searchParams.set("searchQuery", que);
		searchUrl.searchParams.set("pageToken", "");
		searchUrl.searchParams.set("globalSessionId", sessionId);
		searchUrl.searchParams.set("sessionId", sessionId);
		const pul1: any = await hcSession.get(searchUrl.toString(), {
			headers: { ...commonHeaders },
		});

		if (responseStatus(pul1) === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const res1: any = hcJson(pul1) || {};
		const users = (Array.isArray(res1.searchResults) ? res1.searchResults : [])
			.flatMap((group: any) => (Array.isArray(group?.contents) ? group.contents : []))
			.filter((user: any) => user?.contentType === "User" && user.contentId != null)
			.slice(0, 10)
			.map((user: any) => ({ ...user, id: user.contentId }));
		if (!users.length) return { data: [] };

		const profileComponents = ["UserProfileHeader", "ProfileBackground", "Actions", "About", "CurrentlyPlaying", "CurrentlyWearing", "Friends", "Collections", "Communities", "FavoriteExperiences", "RobloxBadges", "PlayerBadges", "Experiences", "Store"];
		const supportedActions = ["EditProfile", "QrCode", "Chat", "JoinExperience", "Block", "Unblock", "AddFriend", "Unfriend", "AcceptFriendRequest", "PendingFriendRequest", "IgnoreFriendRequest", "CannotAddFriend", "AcceptOffNetworkFriendRequest", "AddFriendFromContacts", "AddFriendFromContactsSent", "Follow", "Unfollow", "EditAlias", "Report", "JoinCommunity", "CancelJoinCommunityRequest", "ViewCommunity", "ViewFullProfile", "CopyLink", "LeaveCommunity", "MakePrimaryCommunity", "RemovePrimaryCommunity", "ShareProfile", "ConfigureCommunity", "ClaimCommunityOwnership", "ChangeCommunityOwner", "ViewInventory", "ViewFavorites", "TradeItems", "ImpersonateUser", "EditAvatar", "AddTrustedConnection", "AddTrustedConnectionViaLink", "AddIncomingTrustedConnection", "PendingTrustedConnection", "RemoveTrustedConnection", "PendingIncomingTrustedConnection", "CurrencyTransfer"];
		const components = profileComponents.map((component) => (component === "Actions" ? { component, supportedActions, isActionsV2Supported: false } : { component }));
		const thumbnailRequests: any[] = users.flatMap((user: any) => [
			{
				requestId: `${user.id}::Avatar:720x720:webp:regular:::false:false`,
				type: "Avatar",
				targetId: user.id,
				token: "",
				format: "webp",
				size: "720x720",
				version: "",
			},
			{
				requestId: `${user.id}::AvatarHeadshot:720x720:webp:regular:::false:true`,
				type: "AvatarHeadShot",
				targetId: user.id,
				token: "",
				format: "webp",
				size: "720x720",
				version: "",
				includeProfileFrame: true,
			},
			{
				requestId: `${user.id}::AvatarHeadshot:720x720:webp:regular:::true:true`,
				type: "AvatarHeadShot",
				targetId: user.id,
				token: "",
				format: "webp",
				size: "720x720",
				version: "",
				includeBackground: true,
				includeProfileFrame: true,
			},
		]);
		const requestedThumbnails = new Map(thumbnailRequests.map((request) => [request.requestId, request]));

		const [thumbnailData, profileData, userDetailsById] = await Promise.all([
			(async () => {
				const mapped = new Map<
					number,
					{
						headshot: string | null;
						background: string | null;
						full: string | null;
					}
				>();
				try {
					const thumbRes: any = await hcSession.post("https://thumbnails.roblox.com/v1/batch?urlLocale=en_us", {
						headers: { ...commonHeaders, "Content-Type": "application/json" },
						body: JSON.stringify(thumbnailRequests),
					});
					if (hcOk(thumbRes)) {
						const thumbJson: any = hcJson(thumbRes) || {};
						for (const thumbnail of thumbJson?.data || []) {
							const request = requestedThumbnails.get(thumbnail.requestId);
							if (!request) continue;
							const images = mapped.get(request.targetId) || {
								headshot: null,
								background: null,
								full: null,
							};
							if (request.includeBackground) images.background = thumbnail.imageUrl || null;
							else if (request.type === "AvatarHeadShot") images.headshot = thumbnail.imageUrl || null;
							else images.full = thumbnail.imageUrl || null;
							mapped.set(request.targetId, images);
						}
					}
				} catch {}
				return mapped;
			})(),
			Promise.all(
				users.map(async (user: any) => {
					try {
						const response: any = await hcSession.post("https://apis.roblox.com/profile-platform-api/v1/profiles/get?urlLocale=en_us", {
							headers: {
								...commonHeaders,
								"Content-Type": "application/json;charset=UTF-8",
							},
							body: JSON.stringify({
								profileId: String(user.id),
								profileType: "User",
								components,
								includeComponentOrdering: true,
							}),
						});
						if (!hcOk(response)) return [user.id, null] as const;
						return [user.id, hcJson(response)] as const;
					} catch {
						return [user.id, null] as const;
					}
				}),
			),
			(async () => {
				const mapped = new Map<number, any>();
				const userIds = users.map((u: any) => Number(u.id)).filter((id: number) => Number.isSafeInteger(id) && id > 0);
				for (let attempt = 0; attempt < 3; attempt++) {
					try {
						const response: any = await hcSession.post("https://users.roblox.com/v1/users", {
							headers: {
								...commonHeaders,
								"Content-Type": "application/json",
							},
							body: JSON.stringify({ userIds }),
						});
						if (hcOk(response)) {
							const result: any = hcJson(response) || {};
							for (const d of Array.isArray(result?.data) ? result.data : []) {
								if (d?.id != null) mapped.set(Number(d.id), d);
							}
							break;
						}
						const ustatus = responseStatus(response);
						if (ustatus === 429 || ustatus < 500) break;
					} catch {}
				}
				return mapped;
			})(),
		]);
		const profilesById = new Map<number, any>(profileData);
		const catalogItemsByKey = new Map<string, { itemType: string; id: number }>();
		for (const profile of profilesById.values()) {
			const wornAssets = profile?.components?.CurrentlyWearing?.assets;
			if (!Array.isArray(wornAssets)) continue;
			for (const asset of wornAssets) {
				const id = Number(asset?.assetId ?? asset?.id);
				const itemType = typeof asset?.itemType === "string" ? asset.itemType : "Asset";
				if (Number.isSafeInteger(id) && id > 0) catalogItemsByKey.set(`${itemType}:${id}`, { itemType, id });
			}
		}
		const catalogItems = Array.from(catalogItemsByKey.values());
		const catalogChunks = Array.from({ length: Math.ceil(catalogItems.length / 10) }, (_, index) => catalogItems.slice(index * 10, index * 10 + 10));
		const fetchCatalogBatch = async (items: { itemType: string; id: number }[], csrfToken: string | null = null) => {
			const sendRequest = (token: string | null) =>
				hcSession.post("https://catalog.roblox.com/v1/catalog/items/details?urlLocale=en_us", {
					headers: {
						...commonHeaders,
						"Content-Type": "application/json",
						...(token ? { "x-csrf-token": token } : {}),
					},
					body: JSON.stringify({ items }),
				});
			try {
				let response: any = await sendRequest(csrfToken);
				let nextCsrfToken = csrfToken;
				if (responseStatus(response) === 403) {
					const challengeToken = hcHeader(response, "x-csrf-token");
					if (challengeToken) {
						nextCsrfToken = challengeToken;
						response = await sendRequest(nextCsrfToken);
					}
				}
				if (!hcOk(response)) return { data: [], csrfToken: nextCsrfToken };
				const result: any = hcJson(response) || {};
				return {
					data: Array.isArray(result?.data) ? result.data : [],
					csrfToken: nextCsrfToken,
				};
			} catch {
				return { data: [], csrfToken };
			}
		};
		const wornAssetIds = Array.from(
			new Set(
				Array.from(profilesById.values())
					.flatMap((profile) => (Array.isArray(profile?.components?.CurrentlyWearing?.assets) ? profile.components.CurrentlyWearing.assets : []))
					.filter((asset: any) => !asset?.itemType || asset.itemType === "Asset")
					.map((asset: any) => Number(asset?.assetId ?? asset?.id))
					.filter((id: number) => Number.isSafeInteger(id) && id > 0),
			),
		);
		const backgroundAssetIds = Array.from(
			new Set(
				Array.from(profilesById.values())
					.map((profile) => Number(profile?.components?.ProfileBackground?.assetId))
					.filter((id: number) => Number.isSafeInteger(id) && id > 0),
			),
		);
		const assetIdsForThumbnails = Array.from(new Set([...wornAssetIds, ...backgroundAssetIds]));
		const assetIdChunks = Array.from({ length: Math.ceil(assetIdsForThumbnails.length / 100) }, (_, index) => assetIdsForThumbnails.slice(index * 100, index * 100 + 100));
		const fetchAssetThumbnails = async (assetIds: number[]): Promise<any[]> => {
			const pending = new Set(assetIds);
			const completed: any[] = [];
			for (let attempt = 0; attempt < 3 && pending.size > 0; attempt++) {
				if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
				try {
					const params = new URLSearchParams({
						assetIds: Array.from(pending).join(","),
						size: "512x512",
						format: "Png",
					});
					const response: any = await hcSession.get(`https://thumbnails.roblox.com/v1/assets?${params}`, { headers: { ...commonHeaders } });
					if (!hcOk(response)) continue;
					const result: any = hcJson(response) || {};
					for (const thumbnail of Array.isArray(result?.data) ? result.data : []) {
						const id = Number(thumbnail?.targetId);
						if (thumbnail?.state === "Completed" && thumbnail?.imageUrl && pending.has(id)) {
							completed.push(thumbnail);
							pending.delete(id);
						}
					}
				} catch {}
			}
			if (pending.size > 0) {
				try {
					const requests = Array.from(pending).map((id) => ({
						requestId: `${id}::Asset:150x150:webp:regular:::false:false`,
						type: "Asset",
						targetId: id,
						token: "",
						format: "webp",
						size: "150x150",
						version: "",
					}));
					const response: any = await hcSession.post("https://thumbnails.roblox.com/v1/batch?urlLocale=en_us", {
						headers: { ...commonHeaders, "Content-Type": "application/json" },
						body: JSON.stringify(requests),
					});
					if (hcOk(response)) {
						const result: any = hcJson(response) || {};
						for (const thumbnail of Array.isArray(result?.data) ? result.data : []) {
							if (thumbnail?.state === "Completed" && thumbnail?.imageUrl) {
								completed.push({
									targetId: thumbnail.targetId,
									imageUrl: thumbnail.imageUrl,
								});
							}
						}
					}
				} catch {}
			}
			return completed;
		};
		const [catalogDetails, assetThumbnails] = await Promise.all([
			(async () => {
				if (catalogChunks.length === 0) return [];
				const firstBatch = await fetchCatalogBatch(catalogChunks[0]!);
				const details = firstBatch.data;
				if (catalogChunks.length > 1) {
					const remainingBatches = await Promise.all(catalogChunks.slice(1).map((items) => fetchCatalogBatch(items, firstBatch.csrfToken)));
					details.push(...remainingBatches.flatMap((batch) => batch.data));
				}
				return details;
			})(),
			Promise.all(assetIdChunks.map((assetIds) => fetchAssetThumbnails(assetIds))),
		]);
		const catalogDetailsByKey = new Map<string, any>();
		for (const detail of catalogDetails) {
			if (detail?.id != null && detail?.itemType) catalogDetailsByKey.set(`${detail.itemType}:${detail.id}`, detail);
		}
		const assetThumbnailsById = new Map<number, string>(
			assetThumbnails
				.flat()
				.filter((thumbnail: any) => thumbnail?.targetId != null && thumbnail?.imageUrl)
				.map((thumbnail: any) => [Number(thumbnail.targetId), thumbnail.imageUrl]),
		);

		return {
			data: users.map((u: any) => {
				const images = thumbnailData.get(u.id);
				const details = userDetailsById.get(Number(u.id));
				const originalProfile = profilesById.get(u.id) || null;
				const backgroundAssetId = Number(originalProfile?.components?.ProfileBackground?.assetId);
				const currentlyWearing = originalProfile?.components?.CurrentlyWearing;
				const profile =
					originalProfile && Array.isArray(currentlyWearing?.assets)
						? {
								...originalProfile,
								components: {
									...originalProfile.components,
									CurrentlyWearing: {
										...currentlyWearing,
										assets: currentlyWearing.assets.map((asset: any) => {
											const assetId = Number(asset?.assetId ?? asset?.id);
											const itemType = typeof asset?.itemType === "string" ? asset.itemType : "Asset";
											return {
												...asset,
												details: catalogDetailsByKey.get(`${itemType}:${assetId}`) || null,
												thumbnail: assetThumbnailsById.get(assetId) || null,
											};
										}),
									},
								},
							}
						: originalProfile;
				return {
					...u,
					username: details?.name || null,
					displayName: details?.displayName || null,
					avatar: images?.headshot || null,
					avatarFull: images?.full || null,
					avatarBackground: images?.background || null,
					background: Number.isSafeInteger(backgroundAssetId) && backgroundAssetId > 0 ? assetThumbnailsById.get(backgroundAssetId) || null : null,
					profileUrl: `https://www.roblox.com/users/${u.id}/profile`,
					profile,
				};
			}),
		};
	} catch {
		return null;
	} finally {
		try {
			hcSession.close();
		} catch {}
	}
};
// Have TLS Fingerprint, require http2 or above
// Recommended using Firefox UA as it's get less bot signal
export const Bandcamp = async function Bandcamp(que: string, type?: string) {
	if (!que) return null;

	try {
		// Filter codes match the site's own item_type radios: a=albums, b=artists & labels, t=tracks, f=fans, ""=all.
		const searchFilter = type === "album" ? "a" : type === "artist" ? "b" : type === "fan" ? "f" : type === "all" ? "" : "t";
		const body = {
			search_text: que,
			search_filter: searchFilter,
			full_page: false,
		};

		const pul = await fetch(`https://bandcamp.com/api/bcsearch_public_api/1/autocomplete_elastic`, {
			method: "POST",
			body: JSON.stringify(body),
			headers: {
				...commonHeaders,
				"Content-Type": "application/json",
				Origin: "https://bandcamp.com",
			},
		});

		const res: any = await pul.json();
		const results = res?.auto?.results || [];

		return {
			data: results.map((b: any) => ({
				title: b.name,
				thumbnail: b.img_id === null ? (b.img ? b.img.replace("/img/", "/img/a") : null) : `https://f4.bcbits.com/img/a${b.art_id || b.img_id}_10.jpg`,
				url: b.item_url_path,
				...b,
			})),
		};
	} catch (e) {
		return null;
	}
};
export const Capcut = async function Capcut(que: string, limit_number: number = 1) {
	if (!que) return null;

	try {
		const time = Math.round(Date.now() / 1000);
		const linkhost = "https://edit-api-sg.capcut.com/lv/v1/cc_web/replicate/search_templates";

		const croppedHost = linkhost.slice(-7);

		const signStr = `9e2c|${croppedHost}|7|5.8.0|${time}||11ac`;
		const sign = new Bun.CryptoHasher("md5").update(signStr).digest("hex");

		const body = {
			sdk_version: "100.0.0",
			count: limit_number,
			cursor: "0",
			query: que,
			scene: 1,
			search_version: 2,
		};

		const pul = await fetch(linkhost, {
			method: "POST",
			body: JSON.stringify(body),
			headers: {
				...commonHeaders,
				"Content-Type": "application/json",
				Sign: sign,
				"Sign-Ver": "1",
				"Device-Time": time.toString(),
				Pf: "7",
				Appvr: "5.8.0",
				"App-Sdk-Version": "48.0.0",
				Lan: "en",
				Loc: "sg",
				Origin: "https://www.capcut.com",
				Referer: "https://www.capcut.com",
				"Sec-Fetch-Site": "same-site",
			},
		});

		const res: any = await pul.json();
		const templates = res?.data?.video_templates || [];

		return {
			data: templates.map((tp: any) => ({
				url: `https://www.capcut.com/template-detail/${tp.web_id}`,
				title: tp.short_title || tp.title,
				duration: tp.duration,
				thumbnail: tp.optimized_cover_url?.cover_url_large || tp.cover_url,
				...tp,
			})),
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const parseModernRedditSearch = (html: string) => {
	const entries: any[] = [];
	let pos = html.indexOf(REDDIT_SEARCH_MARK);
	while (pos !== -1) {
		const next = html.indexOf(REDDIT_SEARCH_MARK, pos + REDDIT_SEARCH_MARK.length);
		const block = next === -1 ? html.slice(pos) : html.slice(pos, next);
		REDDIT_CTX_RE.lastIndex = 0;
		let ctx: any = null;
		let cm: RegExpExecArray | null;
		while ((cm = REDDIT_CTX_RE.exec(block))) {
			try {
				const parsed = JSON.parse(decodeHTML(cm[1]));
				if (parsed?.action_info?.type === "post" && parsed?.post?.id) {
					ctx = parsed;
					break;
				}
			} catch {}
		}
		if (ctx?.post?.id) {
			const titleHref = REDDIT_TITLE_RE.exec(block)?.[1] || "";
			const thumbM = REDDIT_THUMB_RE.exec(block) || REDDIT_THUMB_CDN_RE.exec(block);
			const votesM = REDDIT_VOTES_RE.exec(block);
			const commentsM = REDDIT_COMMENTS_RE.exec(block);
			entries.push({
				...ctx,
				id: ctx.post?.id || null,
				url: !titleHref ? null : titleHref.charCodeAt(0) === 47 ? "https://www.reddit.com" + titleHref : titleHref,
				permalink: !titleHref ? null : titleHref.charCodeAt(0) === 47 ? "https://www.reddit.com" + titleHref : titleHref,
				authorUrl: ctx.profile?.name ? "https://www.reddit.com/user/" + ctx.profile.name + "/" : null,
				thumbnail: thumbM?.[1] ? decodeHTML(thumbM[1]) : null,
				score: votesM?.[1] ? Number(votesM[1]) : null,
				comments: commentsM?.[1] ? Number(commentsM[1]) : null,
				created: REDDIT_TIME_RE.exec(block)?.[1] || null,
				source: "html",
			});
		}
		pos = next;
	}
	return entries;
};
export const parseModernRedditListing = (html: string) => {
	const entries: any[] = [];
	REDDIT_LISTING_TAG_RE.lastIndex = 0;
	let tm: RegExpExecArray | null;
	while ((tm = REDDIT_LISTING_TAG_RE.exec(html))) {
		const tag = tm[1];
		REDDIT_LISTING_ATTR_RE.lastIndex = 0;
		let raw: Record<string, any> | null = null;
		let am: RegExpExecArray | null;
		while ((am = REDDIT_LISTING_ATTR_RE.exec(tag))) {
			if (am[1] === "class") continue;
			raw ??= {};
			raw[am[1]] = am[2] ?? true;
		}
		if (!raw) continue;
		const id = raw["id"] || "";
		if (!REDDIT_LISTING_ID_RE.test(id)) continue;
		const permalink = raw["permalink"] || "";
		const contentHref = raw["content-href"] || "";
		const score = raw["score"] || "";
		const ratio = raw["upvote-ratio"] || "";
		const commentCount = raw["comment-count"] || "";
		const thumbM = REDDIT_THUMB_CDN_RE.exec(html.slice(tm.index, tm.index + 20000));
		entries.push({
			...raw,
			id,
			title: raw["post-title"] ? decodeHTML(raw["post-title"]) : null,
			url: "https://www.reddit.com" + permalink,
			permalink: "https://www.reddit.com" + permalink,
			contentUrl: contentHref ? decodeHTML(contentHref) : null,
			author: raw["author"] ? decodeHTML(raw["author"]) : null,
			authorId: raw["author-id"] || null,
			subreddit: raw["subreddit-name"] || REDDIT_SUB_PREFIX_RE.exec(raw["subreddit-prefixed-name"] || "")?.[1] || null,
			subredditId: raw["subreddit-id"] || null,
			thumbnail: thumbM?.[1] ? decodeHTML(thumbM[1]) : null,
			score: score && REDDIT_NUM_RE.test(score) ? Number(score) : null,
			upvoteRatio: ratio ? Number(ratio) : null,
			comments: commentCount && REDDIT_NUM_RE.test(commentCount) ? Number(commentCount) : null,
			created: raw["created-timestamp"] || null,
			domain: raw["domain"] || null,
			postType: raw["post-type"] || null,
			nsfw: "nsfw" in raw,
			subredditNsfw: "subreddit-nsfw" in raw,
			stickied: "stickied" in raw || "pinned" in raw,
			source: "html",
		});
	}
	return entries;
};
export const redditSubreddit = async function redditSubreddit(que: string, refresh_auth: boolean = false) {
	if (!que) return null;

	try {
		if (refresh_auth || redditCookies === "") redditCookies = (await refreshRedditAuth()) || "";
		let subCookies = redditCookies;

		const headers: any = { ...commonHeaders };
		if (subCookies) headers["Cookie"] = subCookies;
		const sentIdent = ((subCookies || "").match(/(?:^|;\s*)(?:loid|session_tracker)=[^;]*/g) || []).sort().join(";");

		const name = que.toLowerCase()?.split(" ")?.[0];

		const req = await fetch(`https://www.reddit.com/svc/shreddit/community-more-posts/best/?t=DAY&name=${encodeURIComponent(name)}&render-mode=partial`, { headers });
		redditCookies = syncRedditCookies(req, redditCookies);

		if (req.status === 451) {
			return { error: "This subreddit is not available in your country" };
		}

		if (req.status === 403) {
			if (!refresh_auth) return redditSubreddit(que, true);
			return { error: "IP Blocked" };
		}

		const entries = parseModernRedditListing(await req.text());
		const freshIdent = ((redditCookies || "").match(/(?:^|;\s*)(?:loid|session_tracker)=[^;]*/g) || []).sort().join(";");
		if (!entries.length && !refresh_auth && freshIdent !== sentIdent) return redditSubreddit(que, true);
		return {
			_wafChallenge: redditCookies !== "",
			_warning: "Reddit has updated all endpoints to require authentication, and may change in the future",
			data: entries,
		};
	} catch {
		return null;
	}
};
export const RedditPost = async (url: string, refresh_auth: boolean = false): Promise<any> => {
	if (!url) return null;

	try {
		let urlObj: URL;
		try {
			const urlRedirect = await fetch(url, {
				method: "HEAD",
				headers: {
					...commonHeaders,
					...(redditCookies ? { Cookie: redditCookies } : {}),
				},
			});
			if (/reddit\.com/i.test(urlRedirect.url)) redditCookies = syncRedditCookies(urlRedirect, redditCookies);
			const location = urlRedirect.url;
			urlObj = new URL(location);
		} catch {
			return { error: "Invalid URL" };
		}
		const pathname = urlObj.pathname.replace(/\/+$/, "");
		const jsonUrl = `https://www.reddit.com${pathname}.json`;

		if (refresh_auth || redditCookies === "") redditCookies = (await refreshRedditAuth()) || "";

		const headers: any = { ...commonHeaders };
		if (redditCookies) headers["Cookie"] = redditCookies;

		const req = await fetch(jsonUrl, { headers });
		if (/reddit\.com/i.test(req.url)) redditCookies = syncRedditCookies(req, redditCookies);

		if (req.status === 451) {
			return { error: "This subreddit is not available in your country" };
		}

		if (req.status === 403) {
			if (!refresh_auth) return RedditPost(url, true);
			return { error: "IP Blocked" };
		}

		const res: any = await req.json();
		const finalres: any = collectListingData(res);
		return {
			_wafChallenge: redditCookies !== "",
			_warning: "Reddit has updated all endpoints to require authentication, and may change in the future",
			data: JSON.parse(decodeHTML(JSON.stringify(finalres.length ? finalres : null))),
		};
	} catch (e: any) {
		return null;
	}
};
const collectListingData = (listing: any): any[] => {
	if (Array.isArray(listing)) {
		const out: any[] = [];
		for (const item of listing) out.push(...collectListingData(item));
		return out;
	}
	const out: any[] = [];
	const children = listing?.data?.children;
	if (!children) return out;
	for (const child of children) {
		out.push(child?.data);
		out.push(...collectListingData(child?.data?.replies));
	}
	return out;
};
const parseRedditTagAttrs = (tag: string): Record<string, string> => {
	const attrs: Record<string, string> = {};
	REDDIT_ATTR_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = REDDIT_ATTR_RE.exec(tag))) {
		if (m[1] === "class") continue;
		attrs[m[1]] = m[2] ?? "";
	}
	return attrs;
};
const extractRedditImages = (html: string): string[] => {
	const primary: string[] = [];
	const preview: string[] = [];
	const seen = new Set<string>();
	REDDIT_IMG_URL_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = REDDIT_IMG_URL_RE.exec(html))) {
		const raw = decodeHTML(m[0]).split(/["'\s]/)[0];
		if (!raw) continue;
		let u: URL;
		try {
			u = new URL(raw);
		} catch {
			continue;
		}
		const host = u.hostname.toLowerCase();
		const isPrimary = host === "i.redd.it";
		const isPreview = host === "preview.redd.it" || host === "cf.preview.redd.it" || host === "external-preview.redd.it";
		if (!isPrimary && !isPreview) continue;
		if (u.pathname.includes("/snoovatar/")) continue;
		if (isPreview) {
			const width = u.searchParams.get("width");
			if (width && width !== "1080") continue;
		}
		const key = u.toString();
		if (seen.has(key)) continue;
		seen.add(key);
		(isPrimary ? primary : preview).push(key);
	}
	return primary.length ? primary : preview;
};
const parseRedditShredditHtml = (html: string) => {
	const postTag = /<shreddit-post\b([^>]*)>/i.exec(html)?.[1] || "";
	const postAttrs = parseRedditTagAttrs(postTag);
	const playerTag = /<shreddit-player\b([^>]*)>/i.exec(html)?.[1] || "";
	const playerAttrs = parseRedditTagAttrs(playerTag);
	let media: string | null = null;
	const packagedRaw = playerAttrs["packaged-media-json"];
	if (packagedRaw) {
		try {
			const packaged = JSON.parse(decodeHTML(packagedRaw));
			const perms = packaged?.playbackMp4s?.permutations;
			if (Array.isArray(perms)) {
				const sorted = [...perms].sort((a: any, b: any) => {
					const ah = Number(a?.source?.dimensions?.height) || 0;
					const bh = Number(b?.source?.dimensions?.height) || 0;
					if (ah !== bh) return bh - ah;
					const ab = Number(a?.source?.bitrateBps) || 0;
					const bb = Number(b?.source?.bitrateBps) || 0;
					return bb - ab;
				});
				const best = sorted.find((p: any) => typeof p?.source?.url === "string" && p.source.url);
				if (best) media = decodeHTML(best.source.url);
			}
		} catch {}
	}
	if (!media) {
		const vid = /v\.redd\.it\/([A-Za-z0-9]+)/.exec(playerAttrs["src"] || "")?.[1];
		if (vid) media = `https://v.redd.it/${vid}`;
	}
	return {
		title: postAttrs["post-title"] ? decodeHTML(postAttrs["post-title"]) : null,
		author: postAttrs["author"] ? decodeHTML(postAttrs["author"]) : null,
		media,
		images: extractRedditImages(html),
	};
};
const parseRedditRss = (xml: string) => {
	const entry = /<entry>([\s\S]*?)<\/entry>/i.exec(xml)?.[1] || "";
	const title = /<title>([\s\S]*?)<\/title>/i.exec(entry)?.[1] || "";
	const author = /<name>([\s\S]*?)<\/name>/i.exec(entry)?.[1] || "";
	const content = /<content type="html">([\s\S]*?)<\/content>/i.exec(entry)?.[1] || "";
	const decodedContent = decodeHTML(content);
	const vid = /v\.redd\.it\/([A-Za-z0-9]+)/.exec(decodedContent)?.[1];
	return {
		title: title ? decodeHTML(title) : null,
		author: author ? decodeHTML(author).replace(/^\/u\//, "") : null,
		media: vid ? `https://v.redd.it/${vid}` : null,
		images: extractRedditImages(decodedContent),
	};
};
const getRedgifsToken = async (): Promise<string> => {
	if (redgifsToken && Date.now() < redgifsTokenExpiry) return redgifsToken;
	try {
		const res = await fetch("https://api.redgifs.com/v2/auth/temporary", {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Origin: "https://www.redgifs.com",
				Referer: "https://www.redgifs.com/",
			},
		});
		const json: any = await res.json();
		const token = typeof json?.token === "string" ? json.token : "";
		if (!token) return "";
		redgifsToken = token;
		try {
			const payload = JSON.parse(Buffer.from(token.split(".")[1] || "", "base64").toString());
			redgifsTokenExpiry = Number(payload?.exp || 0) * 1000 - 60_000;
		} catch {
			redgifsTokenExpiry = Date.now() + 10 * 60_000;
		}
		return token;
	} catch {
		return "";
	}
};
const fetchRedgifs = async (id: string): Promise<{ media: string | null; poster: string | null }> => {
	for (let attempt = 0; attempt < 2; attempt++) {
		const token = await getRedgifsToken();
		if (!token) return { media: null, poster: null };
		try {
			const res = await fetch(`https://api.redgifs.com/v2/gifs/${encodeURIComponent(id)}`, {
				headers: {
					...commonHeaders,
					Accept: "application/json",
					Authorization: `Bearer ${token}`,
					Origin: "https://www.redgifs.com",
					Referer: "https://www.redgifs.com/",
				},
			});
			if (res.status === 401 || res.status === 403) {
				redgifsToken = "";
				redgifsTokenExpiry = 0;
				continue;
			}
			const json: any = await res.json();
			const urls = json?.gif?.urls;
			return {
				media: urls?.hd || urls?.sd || null,
				poster: urls?.poster || json?.gif?.thumbnail || null,
			};
		} catch {
			return { media: null, poster: null };
		}
	}
	return { media: null, poster: null };
};
export const RedditDownload = async (url: string, refresh_auth: boolean = false): Promise<any> => {
	if (!url) return null;
	try {
		let refreshed = refresh_auth;
		if (refreshed || redditCookies === "") redditCookies = (await refreshRedditAuth()) || "";
		const headers = (extra: Record<string, string> = {}) => ({
			...commonHeaders,
			...(redditCookies ? { Cookie: redditCookies } : {}),
			...extra,
		});
		const redditGet = async (target: string, extra: Record<string, string> = {}, method = "GET"): Promise<Response> => {
			let res = await fetch(target, {
				method,
				headers: headers(extra),
				redirect: "follow",
			});
			redditCookies = syncRedditCookies(res, redditCookies);
			if (res.status === 403 && !refreshed) {
				refreshed = true;
				redditCookies = (await refreshRedditAuth()) || redditCookies;
				res = await fetch(target, {
					method,
					headers: headers(extra),
					redirect: "follow",
				});
				redditCookies = syncRedditCookies(res, redditCookies);
			}
			return res;
		};

		let finalUrl = url;
		for (const method of ["HEAD", "GET"]) {
			try {
				const res = await redditGet(url, {}, method);
				if (res.url) finalUrl = res.url;
				if (finalUrl !== url) break;
			} catch {}
		}
		const idMatch = /(?:comments|redd\.it)\/([a-z0-9]+)/i.exec(finalUrl) || /t3_([a-z0-9]+)/i.exec(finalUrl);
		const postId = idMatch?.[1];
		if (!postId) return { error: "Invalid Reddit URL" };

		let title: string | null = null;
		let author: string | null = null;
		let media: string | null = null;
		let images: string[] = [];
		let source = "";
		let canonical = `https://www.reddit.com/comments/${postId}/`;
		let partialHtml = "";
		let embedHtml = "";
		let rssContent = "";

		const oembed = await redditGet(`https://www.reddit.com/oembed?url=${encodeURIComponent(`https://www.reddit.com/r/reddit/comments/${postId}`)}`, { Accept: "application/json" });
		if (oembed.status === 200) {
			try {
				const j: any = await oembed.json();
				if (typeof j?.title === "string") title = j.title;
				if (typeof j?.author_name === "string") author = j.author_name;
				const href = /href="([^"]+)"/i.exec(String(j?.html || ""))?.[1];
				if (href) {
					const decodedHref = decodeHTML(href);
					canonical = decodedHref.startsWith("/") ? `https://www.reddit.com${decodedHref}` : decodedHref;
				}
			} catch {}
		}

		const partial = await redditGet(`https://www.reddit.com/svc/shreddit/partial-post/reddit/t3_${postId}?render-mode=partial`, {
			Accept: "text/vnd.reddit.partial+html, text/html",
			Referer: "https://www.reddit.com/",
		});
		if (partial.status === 200) {
			partialHtml = await partial.text();
			if (partialHtml.includes("<shreddit-post")) {
				const parsed = parseRedditShredditHtml(partialHtml);
				title = parsed.title || title;
				author = parsed.author || author;
				media = parsed.media || media;
				images = parsed.images.length ? parsed.images : images;
				source = "partial";
			}
		}

		if (!media && !images.length) {
			const embedBase = canonical.replace(/^https?:\/\/www\.reddit\.com/i, "https://embed.reddit.com").replace(/\?.*$/, "");
			const embedUrl = `${embedBase}${embedBase.includes("?") ? "&" : "?"}render-mode=partial`;
			const embed = await redditGet(embedUrl, {
				Accept: "text/vnd.reddit.partial+html, text/html, */*",
				Referer: "https://www.reddit.com/",
			});
			if (embed.status === 200) {
				embedHtml = await embed.text();
				if (embedHtml.includes("<shreddit-player") || embedHtml.includes("i.redd.it") || embedHtml.includes("preview.redd.it")) {
					const parsed = parseRedditShredditHtml(embedHtml);
					title = parsed.title || title;
					author = parsed.author || author;
					media = parsed.media || media;
					images = parsed.images.length ? parsed.images : images;
					source = "embed";
				}
			}
		}

		if (!media && !images.length) {
			const rssUrl = canonical.endsWith("/") ? `${canonical}.rss` : `${canonical}/.rss`;
			const rss = await redditGet(rssUrl, { Accept: "application/atom+xml" });
			if (rss.status === 200) {
				const xml = await rss.text();
				if (xml.includes("<entry>")) {
					const parsed = parseRedditRss(xml);
					title = parsed.title || title;
					author = parsed.author || author;
					media = parsed.media || media;
					images = parsed.images.length ? parsed.images : images;
					rssContent = xml;
					source = "rss";
				}
			}
		}

		if (!media) {
			const jsonRes = await redditGet(`https://www.reddit.com/comments/${postId}.json`, { Accept: "application/json" });
			if (jsonRes.status === 200) {
				try {
					const j: any = await jsonRes.json();
					const post = Array.isArray(j) ? j?.[0]?.data?.children?.[0]?.data : null;
					const fallback = post?.secure_media?.reddit_video?.fallback_url || post?.media?.reddit_video?.fallback_url || post?.preview?.reddit_video_preview?.fallback_url;
					if (typeof fallback === "string" && fallback) {
						media = decodeHTML(fallback);
						source = "json";
					}
					if (!images.length && Array.isArray(post?.preview?.images)) {
						images = post.preview.images.map((img: any) => decodeHTML(img?.source?.url || "")).filter(Boolean) as string[];
					}
				} catch {}
			}
		}

		const redgifsMatch = [partialHtml, embedHtml, rssContent].map((html) => /redgifs\.com\/(?:watch|ifr)\/([A-Za-z0-9]+)/i.exec(html)).find(Boolean);
		const redgifsId = redgifsMatch?.[1] || "";
		if (redgifsId) {
			const redgifs = await fetchRedgifs(redgifsId);
			if (redgifs.media) {
				media = redgifs.media;
				source = "redgifs";
			}
			if (redgifs.poster) images.push(redgifs.poster);
		}

		images = [...new Set(images.filter(Boolean))];
		if (!media && !images.length) return { error: "Reddit content unavailable" };
		return {
			media: media || null,
			images,
			title: title || null,
			author: author || null,
			postid: postId,
			source: source || null,
		};
	} catch {
		return null;
	}
};
export const redditMedia = async function redditMedia(que: string, refresh_auth: boolean = false) {
	if (!que) return null;

	try {
		if (refresh_auth || redditCookies === "") redditCookies = (await refreshRedditAuth()) || "";

		const headers: any = {
			...commonHeaders,
			Referer: "https://www.reddit.com/",
			"Sec-Fetch-Dest": "empty",
			"Sec-Fetch-Mode": "cors",
			"Sec-Fetch-Site": "same-origin",
		};
		if (redditCookies) headers["Cookie"] = redditCookies;
		const sentIdent = ((headers["Cookie"] || "").match(/(?:^|;\s*)(?:loid|session_tracker)=[^;]*/g) || []).sort().join(";");

		let pageUrl: string | null = `https://www.reddit.com/svc/shreddit/search/?q=${encodeURIComponent(que)}&cId=${crypto.randomUUID()}&iId=${crypto.randomUUID()}&render-mode=partial`;
		const entries: any[] = [];
		const seenCursor = new Set<string>();
		let blocked = false;
		for (let page = 0; page < 4 && pageUrl; page++) {
			const req: Response = await fetch(pageUrl, { headers });
			redditCookies = syncRedditCookies(req, redditCookies);
			if (redditCookies) headers["Cookie"] = redditCookies;

			if (req.status === 403) {
				if (!refresh_auth) return redditMedia(que, true);
				blocked = true;
				break;
			}
			let html: string | null = null;
			if (req.status === 429) {
				const req2: Response = await fetch(pageUrl, { headers });
				redditCookies = syncRedditCookies(req2, redditCookies);
				if (redditCookies) headers["Cookie"] = redditCookies;
				if (req2.status === 200) html = await req2.text();
			} else if (req.status === 200) {
				html = await req.text();
			}
			if (html === null) break;

			for (const e of parseModernRedditSearch(html)) {
				if (e?.id && !entries.some((x: any) => x.id === e.id)) entries.push(e);
			}
			const m: RegExpMatchArray | null = html.match(/\/svc\/shreddit\/search\/\?[^"'\s]*?cursor=([A-Za-z0-9%._~\-+/=]+)/);
			const cursor: string | null = m?.[1] ? decodeURIComponent(m[1].replace(/&amp;/g, "&")) : null;
			pageUrl = cursor && !seenCursor.has(cursor) ? `https://www.reddit.com/svc/shreddit/search/?q=${encodeURIComponent(que)}&cursor=${encodeURIComponent(cursor)}&render-mode=partial` : null;
			if (cursor) seenCursor.add(cursor);
		}
		if (!entries.length && blocked) return { error: "IP Blocked" };
		const freshIdent = ((redditCookies || "").match(/(?:^|;\s*)(?:loid|session_tracker)=[^;]*/g) || []).sort().join(";");
		if (!entries.length && !blocked && !refresh_auth && freshIdent !== sentIdent) return redditMedia(que, true);
		return {
			_wafChallenge: redditCookies !== "",
			_warning: "Reddit has updated all endpoints to require authentication, and may change in the future",
			data: entries,
		};
	} catch (e) {
		return null;
	}
};
// Have TLS Fingerprint, require http2 or above
export const instagramUser = async function instagramUser(que: string) {
	if (!que) return null;

	if (!keyInstagram?.lsd) {
		keyInstagram = await instagramSession();
	}

	const instagramHeaders = {
		...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
		...(keyInstagram?.csrf ? { "X-CSRFToken": keyInstagram.csrf } : {}),
		...(keyInstagram?.app_id ? { "X-IG-App-ID": keyInstagram.app_id } : { "X-IG-App-ID": "936619743392459" }),
	};

	try {
		const testreq = await fetch(`https://www.instagram.com/${encodeURIComponent(que)}`, {
			headers: {
				...commonHeaders,
				...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
			},
		});

		// Critical error
		if (testreq.url.includes(`https://www.instagram.com/accounts/login`)) {
			return {
				error: "Please sign in",
			};
		}

		const resreq = await testreq.text();
		const scripts = [...resreq.matchAll(/<script type="application\/json"[^>]*data-sjs[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

		let a: any = null;
		let b: any = null;
		let isFallback = false;
		let isRestricted = false;
		let hasUserKey = false;

		for (const script of scripts) {
			try {
				const parsed = JSON.parse(script);
				const data = parsed?.require?.[0]?.[3]?.[0]?.__bbox?.require?.[0]?.[3]?.[1]?.__bbox?.result?.data;
				if (!data) continue;
				if ("xig_user_by_username" in data) {
					hasUserKey = true;
					const user = data.xig_user_by_username;
					if (user?.pk) {
						a = user;
						break;
					}
					if (user === null) isRestricted = true;
				}
			} catch {}
		}

		if (!a && isRestricted) {
			return {
				error: "Account restricted",
			};
		}

		if (!a && !hasUserKey) {
			return {
				data: null,
			};
		}

		if (!a) {
			isFallback = true;

			const fetchEmbedUser = async (): Promise<any> => {
				const res = await fetch(`https://www.instagram.com/${encodeURIComponent(que)}/embed/`, {
					headers: {
						...commonHeaders,
						...instagramHeaders,
					},
				});
				const html = await res.text();
				if (!html) return null;
				const ctxMatch = /"contextJSON"\s*:\s*"((?:\\.|[^"\\])*)"/.exec(html);
				if (ctxMatch) {
					try {
						const inner = JSON.parse(`"${ctxMatch[1]}"`);
						const ctx = JSON.parse(inner)?.context;
						if (ctx?.username) {
							return {
								username: ctx.username,
								pk: ctx.owner_id || ctx.id || ctx.pk,
								id: ctx.id,
								full_name: ctx.full_name,
								profile_pic_url: ctx.profile_pic_url,
								profile_pic_url_hd: ctx.profile_pic_url_hd,
								biography: ctx.biography,
								is_verified: ctx.verified ?? ctx.is_verified,
								follower_count: ctx.follower_count,
								following_count: ctx.following_count,
								media_count: ctx.media_count || ctx.post_count,
							};
						}
					} catch {}
				}
				const scripts = [...html.matchAll(/<script type="application\/json"[^>]*data-sjs[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
				const findUser = (node: any, depth: number): any => {
					if (depth > 8 || node === null || typeof node !== "object") return null;
					if (!Array.isArray(node) && typeof node.username === "string" && node.username && (node.pk || node.id)) return node;
					const entries = Array.isArray(node) ? node : Object.values(node);
					for (const v of entries) {
						const hit = findUser(v, depth + 1);
						if (hit) return hit;
					}
					return null;
				};
				for (const s of scripts) {
					try {
						const hit = findUser(JSON.parse(s), 0);
						if (hit) return hit;
					} catch {}
				}
				return null;
			};

			const fetchGraphqlUser = async (pk?: string): Promise<any> => {
				const variables = pk
					? {
							enable_integrity_filters: true,
							id: pk,
							__relay_internal__pv__PolarisCannesGuardianExperienceEnabledrelayprovider: true,
							__relay_internal__pv__PolarisCASB976ProfileEnabledrelayprovider: false,
							__relay_internal__pv__PolarisProfileInformTreatmentBannerEnabledrelayprovider: false,
							__relay_internal__pv__PolarisWebSchoolsEnabledrelayprovider: false,
							__relay_internal__pv__PolarisProfileRingsGradientEnabledrelayprovider: true,
							__relay_internal__pv__PolarisLegalReportEnabledrelayprovider: false,
							__relay_internal__pv__PolarisRepostsConsumptionEnabledrelayprovider: true,
							__relay_internal__pv__PolarisShortDramaEnabledrelayprovider: true,
						}
					: { username: que };
				const friendly = pk ? "PolarisProfilePageContentQuery" : "PolarisLoggedOutDesktopWWWProfileRootContentQuery";
				const docId = pk ? "29442174885450179" : "28213089111615909";
				const res = await fetch(`https://www.instagram.com/api/graphql`, {
					method: "POST",
					body: `__dyn=&__csr=&__hsdp=&__hblp=&__sjsp=&lsd=${keyInstagram?.lsd || ""}&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=${friendly}${pk ? "&av=0&__d=www&__user=0&__a=1&__req=1&dpr=1&__ccg=GOOD&jazoest=26380&__spin_r=1061365716&__spin_b=trunk" : ""}&server_timestamps=true&variables=${encodeURIComponent(JSON.stringify(variables))}&doc_id=${docId}`,
					headers: {
						...commonHeaders,
						...instagramHeaders,
						Accept: "*/*",
						"Content-Type": "application/x-www-form-urlencoded",
						"Sec-Fetch-Site": "same-origin",
						...(keyInstagram?.lsd ? { "X-FB-LSD": keyInstagram.lsd } : {}),
						"X-ASBD-ID": "359341",
					},
				});
				const res2 = await res.json().catch(() => null);
				if (!res2) return null;
				b = res2?.data?.user || res2?.data?.xig_user_by_username?.data?.user || res2?.data?.xig_user_by_username || res2?.data || res2;
				return b?.user ? b.user : b;
			};

			for (let attempt = 0; attempt < 2 && !a; attempt++) {
				try {
					a = await fetchEmbedUser();
				} catch {}

				if (!a) {
					try {
						a = await fetchGraphqlUser();
					} catch {}
				}

				if (!a) {
					try {
						const pkUser: any = await fetchGraphqlUser();
						const pk = pkUser?.pk;
						if (pk) a = await fetchGraphqlUser(String(pk));
					} catch {}
				}
			}
		}

		const source = a?.username ? a : b?.username ? b : a?.data?.user || a || b;
		const formatted =
			source && (source.id || source.pk)
				? {
						avatar_url: source.profile_pic_url_hd || source.profile_pic_url,
						userid: source.pk || source.id,
						username: source.username,
						nickname: source.full_name,
						profile_url: "https://www.instagram.com/" + source.username,
						description: source.biography,
						category: source.category_name || null,
						external_links: source.bio_links,
						followed_count: source.edge_follow?.count || source.following_count,
						follower_count: source.edge_followed_by?.count || source.follower_count,
						post_count: source.edge_owner_to_timeline_media?.count || source.media_count,
						verified: source.is_verified,
						private: source.is_private,
						pronouns: source.pronouns?.[0] ? source.pronouns : null,
					}
				: null;

		return {
			_warning: "This endpoint might not work due to anti-bot protection",
			isFallback,
			data: [formatted || null, a || b || null],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
const instagramShortcodeToId = function instagramShortcodeToId(shortcode: string): string | null {
	const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
	let id = BigInt(0);
	for (const ch of shortcode) {
		const idx = alphabet.indexOf(ch);
		if (idx < 0) return null;
		id = id * BigInt(64) + BigInt(idx);
	}
	return id.toString();
};
const instagramFindMediaNode = function instagramFindMediaNode(node: any): any {
	if (!node || typeof node !== "object") return undefined;
	if (typeof node.xig_polaris_media !== "undefined") return node.xig_polaris_media;
	if (Array.isArray(node)) {
		for (const v of node) {
			const r = instagramFindMediaNode(v);
			if (typeof r !== "undefined") return r;
		}
		return undefined;
	}
	for (const v of Object.values(node)) {
		const r = instagramFindMediaNode(v);
		if (typeof r !== "undefined") return r;
	}
	return undefined;
};
export const InstagramVideo = async function InstagramVideo(que: string) {
	if (!que) return null;
	let shareResolvedUrl = que;
	if (/instagram\.com\/share\//.test(que)) shareResolvedUrl = await resolveShareUrl(que);

	let shortcode: string | null = null;
	try {
		const u = new URL(shareResolvedUrl);
		if (!/(^|\.)instagram\.com$/.test(u.hostname) && u.hostname !== "instagr.am") return null;
		const parts = u.pathname.split("/").filter(Boolean);
		if (u.hostname === "instagr.am" && parts.length === 1) {
			shortcode = parts[0];
		} else {
			const idx = parts.findIndex((p) => p === "p" || p === "reel" || p === "reels" || p === "tv");
			shortcode = idx >= 0 ? parts[idx + 1] || null : null;
		}
	} catch {
		return null;
	}
	if (!shortcode) return null;
	const mediaId = instagramShortcodeToId(shortcode);

	if (!keyInstagram?.lsd) {
		keyInstagram = await instagramSession();
	}

	const instagramHeaders = {
		...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
		...(keyInstagram?.csrf ? { "X-CSRFToken": keyInstagram.csrf } : {}),
		...(keyInstagram?.app_id ? { "X-IG-App-ID": keyInstagram.app_id } : { "X-IG-App-ID": "936619743392459" }),
	};

	try {
		for (let attempt = 0; attempt < 2; attempt++) {
			let media: any = null;
			let loginWall = false;

			// Tier 1: Instagram GraphQL API (PolarisLoggedOutDesktopWWWPostRootContentQuery)
			if (mediaId && keyInstagram?.lsd) {
				try {
					const req = await fetch(`https://www.instagram.com/api/graphql`, {
						method: "POST",
						body: `__dyn=&__csr=&__hsdp=&__hblp=&__sjsp=&lsd=${keyInstagram?.lsd || ""}&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=PolarisLoggedOutDesktopWWWPostRootContentQuery&server_timestamps=true&variables=${encodeURIComponent(JSON.stringify({ media_id: mediaId }))}&doc_id=27130156389949648`,
						headers: {
							...commonHeaders,
							...instagramHeaders,
							Accept: "*/*",
							"Content-Type": "application/x-www-form-urlencoded",
							"Sec-Fetch-Site": "same-origin",
							...(keyInstagram?.lsd ? { "X-FB-LSD": keyInstagram.lsd } : {}),
							"X-ASBD-ID": "359341",
						},
					});
					if (req.status === 403 || req.status === 429) {
						loginWall = true;
					} else {
						try {
							const res: any = await req.json();
							if (res?.data?.require_login) loginWall = true;
							media = res?.data?.xig_polaris_media?.if_not_gated_logged_out || res?.data?.xig_polaris_media || null;
						} catch {}
					}
				} catch {}
			}

			// Tier 2: Instagram embed webpage
			if (!media) {
				try {
					const req = await fetch(`https://www.instagram.com/p/${shortcode}/embed?_fb_noscript=1`, {
						headers: {
							...commonHeaders,
							"Sec-Fetch-Dest": "iframe",
							"Sec-Fetch-Site": "none",
							Referer: "https://www.instagram.com/",
							...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
						},
					});
					if (req.status === 403 || req.status === 429) {
						loginWall = true;
					} else {
						const text = await req.text();
						const raw = /"contextJSON":"((?:[^"\\]|\\.)*)"/.exec(text)?.[1];
						if (raw) {
							try {
								media = JSON.parse(JSON.parse(`"${raw}"`))?.gql_data || null;
							} catch {}
						}
					}
				} catch {}
			}

			// Tier 3: Full post webpage (embedded RelayPrefetchedStreamCache JSON)
			if (!media) {
				try {
					const req = await fetch(que, {
						headers: {
							...commonHeaders,
							...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
						},
					});
					if (req.status === 403 || req.status === 429) {
						loginWall = true;
					} else {
						const text = await req.text();
						const scripts = [...text.matchAll(/<script type="application\/json"[^>]*data-sjs[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
						for (const script of scripts) {
							if (!script.includes("xig_polaris_media")) continue;
							try {
								const found = instagramFindMediaNode(JSON.parse(script));
								const node = found?.if_not_gated_logged_out || found || null;
								if (node?.pk || node?.id || node?.video_url) {
									media = node;
									break;
								}
							} catch {}
						}
					}
				} catch {}
			}

			if (media) {
				// Video URL shape varies by tier: video_url directly or widest entry in video_versions.
				let videoUrl: string | null = typeof media.video_url === "string" && media.video_url ? media.video_url : null;
				if (!videoUrl && Array.isArray(media.video_versions) && media.video_versions.length > 0) {
					const best = [...media.video_versions].sort((x: any, y: any) => (y?.width || 0) - (x?.width || 0))[0];
					videoUrl = typeof best?.url === "string" && best.url ? best.url : null;
				}
				if (videoUrl && media.is_video !== false) {
					return { video_url: videoUrl };
				}
				return null;
			}
			if (loginWall && attempt === 1) {
				return { error: "Please sign in" };
			}
		}
		return null;
	} catch (e) {
		console.error(e);
		return null;
	}
};
// --- Social download helpers (share-link aware) ---

const resolveShareUrl = async function resolveShareUrl(url: string): Promise<string> {
	if (!url) return url;
	try {
		const res: any = await fetch(url, {
			headers: {
				...commonHeaders,
				Referer: "https://www.google.com/",
				...(/instagram\.com\/share\//.test(url) ? { "User-Agent": userAgent_mobile } : {}),
			},
			redirect: "follow",
			signal: AbortSignal.timeout(15000),
		});
		const finalUrl = res?.url || url;
		try {
			if (res?.body?.cancel) await res.body.cancel();
		} catch {}
		return typeof finalUrl === "string" && finalUrl ? finalUrl : url;
	} catch {
		return url;
	}
};
const tiktokFetchItemStruct = async function tiktokFetchItemStruct(url: string, wafRetried: boolean = false): Promise<any> {
	let finalUrl = url;
	if (/v[mt]\.tiktok\.com|tiktok\.com\/t\//.test(url)) {
		try {
			const response = await (httpcloakGet as any)(url, {
				httpVersion: "h2",
				tlsOnly: true,
				headers: {
					...commonHeaders,
					Cookie: tiktokSessionKeys?.cookie,
					"User-Agent": userAgent_mobile,
				},
			});
			if (response?.url) finalUrl = response.url;
		} catch {}
		if (finalUrl === url) finalUrl = await resolveShareUrl(url);
	}

	let videoId: string | null = null;
	for (const pattern of [/(?:video|photo)\/(\d+)/, /\/v\/(\d+)/, /^(\d+)$/]) {
		const match = finalUrl.match(pattern);
		if (match) {
			videoId = match[1];
			break;
		}
	}
	if (!videoId) return { error: "Invalid or expired link" };

	const targets = [`https://www.tiktok.com/@/video/${videoId}`, `https://www.tiktok.com/@/photo/${videoId}`];
	let lastError: any = null;
	for (const targetUrl of targets) {
		let scriptContent: string | undefined;
		for (let i = 0; i < 15; i++) {
			try {
				const response = await (httpcloakGet as any)(targetUrl, {
					httpVersion: "h2",
					tlsOnly: true,
					headers: {
						...commonHeaders,
						Cookie: tiktokSessionKeys?.cookie,
						Referer: "https://www.tiktok.com/404?fromUrl=/a",
						"Sec-Fetch-Site": "same-origin",
						"User-Agent": "undici",
					},
				});
				const html = await responseText(response);
				scriptContent = extractScriptTextAfter(html, '<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">');
				if (scriptContent) break;
				if (!wafRetried) {
					const testIfNeedSolve = await solveTiktokWAF(html);
					if (testIfNeedSolve) {
						setTiktokWafCookie(testIfNeedSolve);
						return await tiktokFetchItemStruct(url, true);
					}
				}
			} catch (e) {
				lastError = e;
			}
		}
		if (!scriptContent) continue;
		try {
			const json = JSON.parse(scriptContent);
			const videoDetail = json?.__DEFAULT_SCOPE__?.["webapp.video-detail"]?.itemInfo?.itemStruct;
			if (videoDetail?.id || videoDetail?.video || videoDetail?.imagePost) return { videoDetail, finalUrl: targetUrl };
		} catch (e) {
			lastError = e;
		}
	}
	if (lastError) console.error(lastError);
	return { error: "Can't process this due to WAF Challenge" };
};
const tiktokCollectImages = function tiktokCollectImages(videoDetail: any): string[] {
	const urls: string[] = [];
	const seen = new Set<string>();
	const push = (u: any) => {
		if (typeof u !== "string" || !HTTP_URL_RE.test(u)) return;
		const path = u.split("?")[0];
		const last = path.split("/").pop() || "";
		const key = last.includes("~") ? last.split("~")[0] : path;
		if (!key || seen.has(key)) return;
		seen.add(key);
		urls.push(u);
	};
	const images = videoDetail?.imagePost?.images;
	if (Array.isArray(images)) {
		for (const img of images) {
			const list = img?.imageURL?.urlList;
			if (Array.isArray(list) && list.length) push(list[list.length - 1]);
			const disp = img?.displayImage?.images;
			if (Array.isArray(disp)) for (const d of disp) push(Array.isArray(d?.urlList) && d.urlList.length ? d.urlList[d.urlList.length - 1] : d?.url);
			const thumb = img?.thumbnail?.urlList;
			if (Array.isArray(thumb) && thumb.length) push(thumb[thumb.length - 1]);
			if (Array.isArray(list) && list.length) push(list[0]);
		}
	}
	if (!urls.length) {
		push(videoDetail?.video?.cover);
		push(videoDetail?.video?.originCover);
		push(videoDetail?.video?.dynamicCover);
	}
	return urls.slice(0, 10);
};
export const TiktokPhoto = async function TiktokPhoto(url: string) {
	if (!url) return null;
	try {
		const fetched: any = await tiktokFetchItemStruct(url);
		if (!fetched || fetched.error) return fetched;
		const urls = tiktokCollectImages(fetched.videoDetail);
		if (!urls.length) return null;
		return { urls };
	} catch (e) {
		console.error(e);
		return null;
	}
};
const instagramResolveShortcode = async function instagramResolveShortcode(que: string): Promise<string | null> {
	let url = que;
	if (/instagram\.com\/share\//.test(que)) url = await resolveShareUrl(que);
	try {
		const u = new URL(url);
		if (!/(^|\.)instagram\.com$/.test(u.hostname) && u.hostname !== "instagr.am") return null;
		const parts = u.pathname.split("/").filter(Boolean);
		if (u.hostname === "instagr.am" && parts.length >= 1) return parts[0].split("?")[0] || null;
		const idx = parts.findIndex((p) => p === "p" || p === "reel" || p === "reels" || p === "tv");
		if (idx >= 0) return (parts[idx + 1] || "").split("?")[0] || null;
		return null;
	} catch {
		return null;
	}
};
const instagramFetchMedia = async function instagramFetchMedia(shortcode: string, originalUrl: string): Promise<any> {
	const mediaId = instagramShortcodeToId(shortcode);
	if (!keyInstagram?.lsd) {
		keyInstagram = await instagramSession();
	}

	const instagramHeaders = {
		...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
		...(keyInstagram?.csrf ? { "X-CSRFToken": keyInstagram.csrf } : {}),
		...(keyInstagram?.app_id ? { "X-IG-App-ID": keyInstagram.app_id } : { "X-IG-App-ID": "936619743392459" }),
	};

	for (let attempt = 0; attempt < 2; attempt++) {
		let media: any = null;
		let loginWall = false;

		if (mediaId && keyInstagram?.lsd) {
			try {
				const req = await fetch(`https://www.instagram.com/api/graphql`, {
					method: "POST",
					body: `__dyn=&__csr=&__hsdp=&__hblp=&__sjsp=&lsd=${keyInstagram?.lsd || ""}&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=PolarisLoggedOutDesktopWWWPostRootContentQuery&server_timestamps=true&variables=${encodeURIComponent(JSON.stringify({ media_id: mediaId }))}&doc_id=27130156389949648`,
					headers: {
						...commonHeaders,
						...instagramHeaders,
						Accept: "*/*",
						"Content-Type": "application/x-www-form-urlencoded",
						"Sec-Fetch-Site": "same-origin",
						...(keyInstagram?.lsd ? { "X-FB-LSD": keyInstagram.lsd } : {}),
						"X-ASBD-ID": "359341",
					},
				});
				if (req.status === 403 || req.status === 429) {
					loginWall = true;
				} else {
					try {
						const res: any = await req.json();
						if (res?.data?.require_login) loginWall = true;
						media = res?.data?.xig_polaris_media?.if_not_gated_logged_out || res?.data?.xig_polaris_media || null;
					} catch {}
				}
			} catch {}
		}

		if (!media) {
			try {
				const req = await fetch(`https://www.instagram.com/p/${shortcode}/embed?_fb_noscript=1`, {
					headers: {
						...commonHeaders,
						"Sec-Fetch-Dest": "iframe",
						"Sec-Fetch-Site": "none",
						Referer: "https://www.instagram.com/",
						...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
					},
				});
				if (req.status === 403 || req.status === 429) {
					loginWall = true;
				} else {
					const text = await req.text();
					const raw = /"contextJSON":"((?:[^"\\]|\\.)*)"/.exec(text)?.[1];
					if (raw) {
						try {
							media = JSON.parse(JSON.parse(`"${raw}"`))?.gql_data || null;
						} catch {}
					}
				}
			} catch {}
		}

		if (!media) {
			try {
				const req = await fetch(originalUrl, {
					headers: {
						...commonHeaders,
						...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
					},
				});
				if (req.status === 403 || req.status === 429) {
					loginWall = true;
				} else {
					const text = await req.text();
					const scripts = [...text.matchAll(/<script type="application\/json"[^>]*data-sjs[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
					for (const script of scripts) {
						if (!script.includes("xig_polaris_media")) continue;
						try {
							const found = instagramFindMediaNode(JSON.parse(script));
							const node = found?.if_not_gated_logged_out || found || null;
							if (node?.pk || node?.id || node?.video_url) {
								media = node;
								break;
							}
						} catch {}
					}
				}
			} catch {}
		}

		if (media) return media;
		if (loginWall && attempt === 1) return { error: "Please sign in" };
	}
	return null;
};
const instagramCollectImages = function instagramCollectImages(media: any): string[] {
	const urls: string[] = [];
	const seen = new Set<string>();
	const push = (u: any) => {
		if (typeof u !== "string" || !HTTP_URL_RE.test(u)) return;
		let key = u;
		try {
			key = new URL(u).pathname.split("/").pop() || u;
		} catch {}
		if (!key || seen.has(key)) return;
		seen.add(key);
		urls.push(u);
	};
	const carousel = Array.isArray(media?.carousel_media) ? media.carousel_media : null;
	if (carousel?.length) {
		for (const m of carousel) {
			push(m?.image_versions2?.candidates?.[0]?.url);
			push(m?.display_uri);
		}
		return urls.slice(0, 10);
	}
	const edges = media?.edge_sidecar_to_children?.edges || media?.shortcode_media?.edge_sidecar_to_children?.edges;
	if (Array.isArray(edges) && edges.length) {
		for (const e of edges) {
			push(e?.node?.display_url);
			push(e?.node?.image_versions2?.candidates?.[0]?.url);
		}
		return urls.slice(0, 10);
	}
	push(media?.display_url);
	push(media?.thumbnail_src);
	push(media?.image_versions2?.candidates?.[0]?.url);
	push(media?.display_uri);
	push(media?.shortcode_media?.display_url);
	push(media?.shortcode_media?.image_versions2?.candidates?.[0]?.url);
	return urls.slice(0, 10);
};
export const InstagramPhoto = async function InstagramPhoto(que: string) {
	if (!que) return null;
	try {
		const shortcode = await instagramResolveShortcode(que);
		if (!shortcode) return null;
		const media: any = await instagramFetchMedia(shortcode, que);
		if (!media) return null;
		if (media.error) return media;
		const urls = instagramCollectImages(media);
		if (!urls.length) return null;
		return { urls };
	} catch (e) {
		console.error(e);
		return null;
	}
};
const resolveThreadsShare = async function resolveThreadsShare(url: string): Promise<string> {
	const session = new HttpcloakSession({ timeout: 30 });
	try {
		const res: any = await session.get(url, {
			headers: {
				...commonHeaders,
				Referer: "https://www.google.com/",
				"Sec-Fetch-Site": "cross-site",
			},
		});
		const finalUrl = res?.finalUrl || res?.url || url;
		return typeof finalUrl === "string" && finalUrl ? finalUrl : url;
	} catch {
		return url;
	} finally {
		try {
			session.close();
		} catch {}
	}
};
const threadsResolveCode = async function threadsResolveCode(que: string): Promise<string | null> {
	let url = que;
	if (/\/share\//.test(que)) {
		url = await resolveThreadsShare(que);
		if (url === que) url = await resolveShareUrl(que);
	}
	try {
		const u = new URL(url);
		if (!/(^|\.)threads\.com$/.test(u.hostname) && !/(^|\.)threads\.net$/.test(u.hostname)) return null;
		return u.pathname.match(/\/(?:post|t)\/([A-Za-z0-9_-]+)/)?.[1] || null;
	} catch {
		return null;
	}
};
const threadsFetchEmbed = async function threadsFetchEmbed(code: string): Promise<any> {
	const req = await fetch(`https://www.threads.com/@/post/${code}/embed?_fb_noscript=1`, {
		headers: {
			...commonHeaders,
			"Sec-Fetch-Dest": "iframe",
			"Sec-Fetch-Site": "none",
			Referer: "https://www.threads.com/",
		},
	});
	if (req.status === 403 || req.status === 429) return { error: "Sign in for view this content" };
	if (!req.ok) return null;
	const html = await req.text();
	const video = decodeHTML(/source src="([^"]+)"/.exec(html)?.[1] || "");
	const images: string[] = [];
	for (const m of html.matchAll(/<img class="img" src="([^"]+)"/g)) {
		const u = decodeHTML(m[1]);
		if (!HTTP_URL_RE.test(u) || images.includes(u)) continue;
		if (/s(100|150)x(100|150)|profile_pic/i.test(u)) continue;
		images.push(u);
	}
	const og = /og:image" content="([^"]+)"/.exec(html)?.[1];
	if (og) {
		const u = decodeHTML(og);
		if (HTTP_URL_RE.test(u) && !images.includes(u)) images.push(u);
	}
	return { video: video || null, images: images.slice(0, 10) };
};
export const ThreadsVideo = async function ThreadsVideo(que: string) {
	if (!que) return null;
	try {
		const code = await threadsResolveCode(que);
		if (!code) return null;
		const embed: any = await threadsFetchEmbed(code);
		if (!embed) return null;
		if (embed.error) return embed;
		if (!embed.video) return { error: "This post is a photo, use the photo endpoint" };
		const finalUrl = await fetch(embed.video, { headers: commonHeaders });
		return { video_url: finalUrl.url || embed.video };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const ThreadsPhoto = async function ThreadsPhoto(que: string) {
	if (!que) return null;
	try {
		const code = await threadsResolveCode(que);
		if (!code) return null;
		const embed: any = await threadsFetchEmbed(code);
		if (!embed) return null;
		if (embed.error) return embed;
		if (!embed.images?.length)
			return {
				error: embed.video ? "This post is a video, use the video endpoint" : "Photos not found",
			};
		return { urls: embed.images };
	} catch (e) {
		console.error(e);
		return null;
	}
};
const twitterResolveId = async function twitterResolveId(que: string): Promise<string | null> {
	const s = String(que);
	const direct = s.match(/\/status\/(\d+)/)?.[1] || s.match(/\/i\/cards\/tfw\/v1\/(\d+)/)?.[1] || s.match(/\/i\/videos\/(?:tweet\/)?(\d+)/)?.[1] || (/^\d{10,}$/.test(s.trim()) ? s.trim() : null);
	if (direct) return direct;
	if (/t\.co\//.test(s)) {
		const resolved = await resolveShareUrl(que);
		return resolved.match(/\/status\/(\d+)/)?.[1] || null;
	}
	return null;
};
// Syndication now answers 403 to static tokens, so tweets come from the
// GraphQL TweetResultByRestId payload (same source as infoTwitterTweet),
// adapted into the shape the video/photo pickers below expect.
const twitterAdaptLegacy = function twitterAdaptLegacy(legacy: any): any {
	if (!legacy || typeof legacy !== "object") return null;
	const media: any[] = legacy.extended_entities?.media || legacy.entities?.media || [];
	const firstVideo = media.find((m: any) => m?.type === "video" || m?.type === "animated_gif");
	return {
		video: firstVideo ? { variants: firstVideo.video_info?.variants || [], poster: firstVideo.media_url_https } : undefined,
		mediaDetails: media.map((m: any) => ({
			type: m.type,
			media_url_https: m.media_url_https,
			video: m.video_info ? { variants: m.video_info.variants || [] } : undefined,
		})),
		photos: media.filter((m: any) => m.type === "photo").map((m: any) => ({ url: m.media_url_https })),
	};
};
const twitterFetchGraphQL = async function twitterFetchGraphQL(id: string): Promise<any> {
	try {
		if (!twitterObj?.TweetResultByRestId?.[0]) await twitterKey("TweetResultByRestId");
		const queryId = twitterObj?.TweetResultByRestId?.[0];
		if (!queryId) return null;
		const features = JSON.stringify(twitterObj.TweetResultByRestId[1]);
		const variables = JSON.stringify({
			tweetId: id,
			includePromotedContent: false,
			withBirdwatchNotes: true,
			withVoice: true,
			withCommunity: true,
		});
		const res = await fetch(`https://api.x.com/graphql/${queryId}/TweetResultByRestId?variables=${encodeURIComponent(variables)}&features=${encodeURIComponent(features)}`, {
			headers: {
				...commonHeaders,
				"content-type": "application/json",
				authorization: "Bearer " + twitterAuth,
				"x-client-transaction-id": twitterObj.TweetResultByRestId[2],
			},
		});
		if (res.status !== 200) return null;
		const j: any = await res.json().catch(() => null);
		// Quoted/retweeted media hangs off the Tweet object, not its legacy.
		const adaptResult = (resObj: any): any => {
			let r = resObj;
			if (r?.__typename === "TweetWithVisibilityResults") r = r.tweet;
			if (!r?.legacy) return null;
			const adapted = twitterAdaptLegacy(r.legacy);
			const nested = r?.quoted_status_result?.result || r?.retweeted_status_result?.result;
			if (nested) {
				const nestedAdapted = adaptResult(nested);
				if (nestedAdapted) adapted.quoted_tweet = nestedAdapted;
			}
			return adapted;
		};
		return adaptResult(j?.data?.tweetResult?.result);
	} catch {
		return null;
	}
};
const twitterFetchSyndication = async function twitterFetchSyndication(id: string): Promise<any> {
	const gql = await twitterFetchGraphQL(id);
	return gql ? { data: gql } : { error: "Item not found" };
};
const twitterCollectImages = function twitterCollectImages(root: any): string[] {
	const urls: string[] = [];
	const push = (u: any) => {
		if (typeof u === "string" && HTTP_URL_RE.test(u) && !urls.includes(u)) urls.push(u);
	};
	const collectSource = (src: any) => {
		if (!src || typeof src !== "object") return;
		const mediaDetails = Array.isArray(src.mediaDetails) ? src.mediaDetails : [];
		for (const m of mediaDetails) {
			if (m?.type === "photo" && typeof m?.media_url_https === "string") {
				const ext = m.media_url_https.split(".").pop() || "jpg";
				push(`${m.media_url_https}?format=${ext}&name=orig`);
			} else {
				push(m?.media_url_https);
			}
		}
		const photos = Array.isArray(src.photos) ? src.photos : [];
		for (const p of photos) {
			if (typeof p?.url === "string") {
				const ext = p.url.split(".").pop() || "jpg";
				push(`${p.url}?format=${ext}&name=orig`);
			}
		}
		push(src?.video?.poster);
		const binding = src?.card?.binding_values;
		if (binding && typeof binding === "object") {
			const orig: string[] = [];
			const rest: string[] = [];
			for (const v of Object.values(binding) as any[]) {
				const u = v?.image_value?.url;
				if (typeof u !== "string" || !HTTP_URL_RE.test(u)) continue;
				if (u.includes("name=orig")) orig.push(u);
				else rest.push(u);
			}
			for (const u of [...orig, ...rest]) push(u);
		}
	};
	collectSource(root);
	collectSource(root?.quoted_tweet);
	return urls.slice(0, 10);
};
const twitterPickVideo = function twitterPickVideo(root: any): string | null {
	const pick = (variants: any): string | null => {
		if (!Array.isArray(variants) || !variants.length) return null;
		const last = variants[variants.length - 1];
		return last?.src || last?.url || null;
	};
	let url = pick(root?.video?.variants);
	if (url) return url;
	try {
		const raw = root?.entities?.card_legacy?.[0]?.value?.string_value;
		if (typeof raw === "string" && raw) {
			const card = JSON.parse(raw);
			const entries = Object.entries(card?.mediaDetails || {});
			if (entries.length) url = pick((entries[0][1] as any)?.video?.variants);
			if (url) return url;
		}
	} catch {}
	return pick(root?.quoted_tweet?.video?.variants);
};
export const TwitterVideo = async function TwitterVideo(que: string) {
	if (!que) return null;
	try {
		const id = await twitterResolveId(que);
		if (!id) return null;
		const fetched: any = await twitterFetchSyndication(id);
		if (!fetched || fetched.error) return fetched;
		const videoUrl = twitterPickVideo(fetched.data);
		if (!videoUrl) return { error: "This post is a photo, use the photo endpoint" };
		return { video_url: videoUrl };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const TwitterPhoto = async function TwitterPhoto(que: string) {
	if (!que) return null;
	try {
		const id = await twitterResolveId(que);
		if (!id) return null;
		const fetched: any = await twitterFetchSyndication(id);
		if (!fetched || fetched.error) return fetched;
		const urls = twitterCollectImages(fetched.data);
		if (!urls.length) return null;
		return { urls };
	} catch (e) {
		console.error(e);
		return null;
	}
};
const facebookExtractNodeId = function facebookExtractNodeId(url: string): string | null {
	try {
		const u = new URL(url);
		if (!/(^|\.)facebook\.com$/.test(u.hostname) && u.hostname !== "fb.watch" && !u.hostname.endsWith(".fb.watch")) return null;
		const watchV = u.searchParams.get("v");
		if (watchV && /^\d+$/.test(watchV)) return watchV;
		const story = u.searchParams.get("story_fbid");
		if (story && /^\d+$/.test(story)) return story;
		const fbid = u.searchParams.get("fbid");
		if (fbid && /^\d+$/.test(fbid)) return fbid;
		const parts = u.pathname.split("/").filter(Boolean);
		for (let i = parts.length - 1; i >= 0; i--) {
			if (/^\d{6,}$/.test(parts[i])) return parts[i];
		}
		return null;
	} catch {
		return null;
	}
};
const facebookFetchMedia = async function facebookFetchMedia(nodeId: string): Promise<any> {
	for (let attempt = 0; attempt < 2; attempt++) {
		if (!keyInstagram?.lsd) {
			keyInstagram = await instagramSession();
		}
		if (!keyInstagram?.lsd) continue;
		const body =
			`__dyn=&__csr=&__hsdp=&__hblp=&__sjsp=&lsd=${keyInstagram?.lsd || ""}&fb_api_caller_class=RelayModern&fb_api_req_friendly_name=PolarisLoggedOutDesktopWWWPostRootContentQuery&server_timestamps=true&variables=` +
			encodeURIComponent(
				JSON.stringify({
					feedLocation: "COMET_MEDIA_VIEWER",
					privacySelectorRenderLocation: "COMET_MEDIA_VIEWER",
					renderLocation: "comet_media_viewer",
					nodeID: nodeId,
					scale: 1,
					shouldShowComments: false,
				}),
			) +
			`&doc_id=28067965802883859`;
		try {
			const req = await fetch("https://www.facebook.com/api/graphql", {
				method: "POST",
				body,
				headers: {
					...commonHeaders,
					Accept: "*/*",
					"Content-Type": "application/x-www-form-urlencoded",
					"Sec-Fetch-Site": "same-origin",
					"X-ASBD-ID": "359341",
					...(keyInstagram?.lsd ? { "X-FB-LSD": keyInstagram.lsd } : {}),
					...(keyInstagram ? { Cookie: keyInstagram.cookie } : {}),
				},
			});
			if (!req.ok) {
				if (req.status === 403 || req.status === 429) return { error: "Rate-limited" };
			} else {
				const rawText = await req.text();
				for (const line of rawText.split("\n")) {
					const trimmed = line.trim();
					if (trimmed.charCodeAt(0) !== 123) continue;
					try {
						const res: any = JSON.parse(trimmed);
						if (res?.data?.currMedia) return res.data.currMedia;
					} catch {}
				}
			}
		} catch {}
	}
	return null;
};
export const FacebookVideo = async function FacebookVideo(que: string) {
	if (!que) return null;
	try {
		let url = que;
		if (/fb\.watch|facebook\.com\/share|\bfb\.com\//.test(que)) url = await resolveShareUrl(que);
		const nodeId = facebookExtractNodeId(url);
		if (!nodeId) return null;
		const media: any = await facebookFetchMedia(nodeId);
		if (!media) return { error: "Facebook lookup failed, try again later" };
		if (media.error) return media;
		if (!media || media.is_live_streaming)
			return {
				error: "This video may no longer exist, or you don't have permission to view it",
			};
		if (media.__typename === "Video") {
			if (media.is_playable === false)
				return {
					error: "This video may no longer exist, or you don't have permission to view it",
				};
			const videoUrl = media.videoDeliveryLegacyFields?.browser_native_hd_url || media.videoDeliveryLegacyFields?.browser_native_sd_url || null;
			if (!videoUrl) return null;
			return { video_url: videoUrl };
		}
		return { error: "This post is a photo, use the photo endpoint" };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const FacebookPhoto = async function FacebookPhoto(que: string) {
	if (!que) return null;
	try {
		let url = que;
		if (/fb\.watch|facebook\.com\/share|\bfb\.com\//.test(que)) url = await resolveShareUrl(que);
		const nodeId = facebookExtractNodeId(url);
		if (!nodeId) return null;
		const media: any = await facebookFetchMedia(nodeId);
		if (!media) return { error: "Facebook lookup failed, try again later" };
		if (media.error) return media;
		const urls: string[] = [];
		if (media.__typename === "Photo" && typeof media.image?.uri === "string") urls.push(media.image.uri);
		else if (media.__typename === "Video" && typeof media.preferred_thumbnail?.image?.uri === "string") urls.push(media.preferred_thumbnail.image.uri);
		if (!urls.length) return null;
		return { urls: urls.slice(0, 10) };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export async function googleImageReverse(url: string) {
	const warn = { _warning: "This endpoint is highly protected anti-bot" };
	if (!url || !HTTP_URL_RE.test(url)) return null;

	try {
		const v: any = await fetch(`https://vision.googleapis.com/v1/images:annotate?prettyPrint=false`, {
			method: "POST",
			headers: {
				...commonHeaders,
				"Content-Type": "application/json",
				Referer: process.env.GOOG_RX || "",
				"X-Goog-Api-Key": process.env.GOOG_EX || "",
			},
			body: JSON.stringify({
				requests: [
					{
						image: { source: { imageUri: url } },
						features: [{ type: "WEB_DETECTION", maxResults: 10 }],
					},
				],
			}),
			signal: AbortSignal.timeout(20000),
		});
		if (v.status === 429) {
			return { error: "Rate-limited" };
		}
		if (v.status === 451) {
			return {
				error: "This image contains content that is restricted for accessing",
			};
		}
		const vj: any = await v.json().catch(() => null);

		return { ...warn, data: vj || null };
	} catch (e) {
		console.error("Lens error:", e);
		return null;
	}
}
const mergeLensCookies = (res: Response): void => mergeGoogleTrust(res);
const lensBrowserHeaders = (extra?: Record<string, string>): Record<string, string> => ({
	...commonHeaders,
	Referer: "https://www.google.com/",
	...extra,
});
const warmLensCookies = async (): Promise<void> => {
	const jar = lensJar();
	for (const url of ["https://www.google.com/", "https://lens.google.com/"]) {
		try {
			const res = await fetch(url, {
				headers: lensBrowserHeaders(jar ? { Cookie: jar } : {}),
				redirect: "manual",
				signal: AbortSignal.timeout(15000),
			});
			mergeLensCookies(res);
			await res.text().catch(() => {});
		} catch {}
	}
};
// a challenge from a result page. Note: never match "/sorry/" on the body —
const isLensBlocked = (html: string, finalUrl = ""): boolean => {
	if (!html) return true;
	if (finalUrl.includes("/sorry/")) return true;
	if (html.includes("unusual traffic") || html.includes("Our systems have detected")) return true;
	return false;
};
const downloadLensImage = async (
	url: string,
): Promise<{
	bytes: Buffer;
	mime: string;
	ext: string;
	width: number;
	height: number;
} | null> => {
	try {
		const res = await fetch(url, {
			headers: {
				...commonHeaders,
				Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
				Referer: new URL(url).origin + "/",
			},
			redirect: "follow",
			signal: AbortSignal.timeout(LENS_DOWNLOAD_TIMEOUT),
		});
		if (!res.ok) return null;

		const declared = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
		if (declared && !/^image\//.test(declared)) return null;

		const buf = Buffer.from(await res.arrayBuffer());
		if (!buf.length || buf.length > LENS_MAX_IMAGE_BYTES) return null;

		let mime = "";
		let ext = "";
		if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
			mime = "image/jpeg";
			ext = "jpg";
		} else if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
			mime = "image/png";
			ext = "png";
		} else if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 && buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50) {
			mime = "image/webp";
			ext = "webp";
		} else if (buf.length > 12 && buf.toString("latin1", 8, 12) === "ftyp") {
			const brand = buf.toString("latin1", 8, 12).slice(4);
			mime = brand.startsWith("avif") ? "image/avif" : "image/heic";
			ext = brand.startsWith("avif") ? "avif" : "heic";
		} else if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
			mime = "image/gif";
			ext = "gif";
		} else if (/^image\//.test(declared)) {
			mime = declared;
			ext = (declared.split("/")[1] || "jpg").replace("+xml", "").replace(/[^a-z0-9]/g, "") || "jpg";
		}
		if (!mime) return null;

		let width = 0;
		let height = 0;
		try {
			const meta = await new Bun.Image(buf).metadata();
			width = Number(meta.width) || 0;
			height = Number(meta.height) || 0;
		} catch {}
		if (!width || !height) {
			width = 1024;
			height = 1024;
		}

		return { bytes: buf, mime, ext, width, height };
	} catch {
		return null;
	}
};
const buildLensMultipart = (
	image: {
		bytes: Buffer;
		mime: string;
		ext: string;
		width: number;
		height: number;
	},
	filename: string,
): { body: Buffer; contentType: string } => {
	const boundary = `----geckoformboundary${crypto.randomBytes(16).toString("hex")}`;
	const crlf = "\r\n";
	const safeName = (filename || `image.${image.ext}`).replace(/["\\\r\n]/g, "");

	const head = Buffer.from(`--${boundary}${crlf}` + `Content-Disposition: form-data; name="encoded_image"; filename="${safeName}"${crlf}` + `Content-Type: ${image.mime}${crlf}${crlf}`, "utf8");
	const dims = Buffer.from(`${crlf}--${boundary}${crlf}` + `Content-Disposition: form-data; name="processed_image_dimensions"${crlf}${crlf}` + `${image.width},${image.height}${crlf}`, "utf8");
	const tail = Buffer.from(`--${boundary}--${crlf}`, "utf8");

	return {
		body: Buffer.concat([head, image.bytes, dims, tail]),
		contentType: `multipart/form-data; boundary=${boundary}`,
	};
};
const parseLensDimensions = (): { w: number; h: number } => {
	return { w: 1168, h: 709 };
};
const lensUploadUrl = (): string => {
	const vp = parseLensDimensions();
	return `https://lens.google.com/v3/upload?ep=gsbubb&st=${Date.now()}&authuser=0&hl=us&vpw=${vp.w}&vph=${vp.h}`;
};
const postLensUpload = async (
	image: {
		bytes: Buffer;
		mime: string;
		ext: string;
		width: number;
		height: number;
	},
	filename: string,
): Promise<{
	location: string;
	html: string;
	challenged: boolean;
	rateLimited: boolean;
}> => {
	const { body, contentType } = buildLensMultipart(image, filename);
	const res = await fetch(lensUploadUrl(), {
		method: "POST",
		headers: {
			...commonHeaders,
			Referer: "https://www.google.com/",
			Origin: "https://www.google.com",
			"Content-Type": contentType,
			"Sec-Fetch-Site": "same-site",
			...(lensJar() ? { Cookie: lensJar() } : {}),
		},
		body,
		redirect: "manual",
		signal: AbortSignal.timeout(25000),
	});
	mergeGoogleTrust(res);
	const html = await res.text().catch(() => "");

	if (res.status >= 300 && res.status < 400) {
		const location = res.headers.get("location") || "";
		if (location) return { location, html: "", challenged: false, rateLimited: false };
	}

	if (res.status === 429) return { location: "", html: "", challenged: true, rateLimited: true };
	if (res.status >= 400) return { location: "", html: "", challenged: true, rateLimited: false };
	const challenged = isLensBlocked(html);
	return {
		location: "",
		html: challenged ? "" : html,
		challenged,
		rateLimited: false,
	};
};
const renderLensResults = async (location: string): Promise<{ html: string; ok: boolean }> => {
	try {
		const native = await fetch(location, {
			headers: lensBrowserHeaders({
				...(lensJar() ? { Cookie: lensJar() } : {}),
			}),
			redirect: "follow",
			signal: AbortSignal.timeout(20000),
		});
		mergeLensCookies(native);
		if (native.ok) {
			const html = await native.text();
			if (!isLensBlocked(html, native.url)) return { html, ok: true };
		}
	} catch {}

	try {
		const res = await browserRequest({
			url: location,
			fetcherType: "stealthy",
			headers: lensBrowserHeaders({
				Referer: "https://lens.google.com/",
				...(lensJar() ? { Cookie: lensJar() } : {}),
			}),
			extractHtml: true,
			timeoutMs: 120000,
		});
		mergeGoogleTrustCookies(res?.cookies);
		const html: string = res?.html ?? "";
		const ok = !!res?.success && !isLensBlocked(html, res?.url);
		if (res && !res.success) console.warn(`googleLensReverse: render failed: ${String(res.error ?? "unknown").slice(0, 160)}`);
		return { html, ok };
	} catch (e) {
		console.warn("googleLensReverse: render threw:", String(e).slice(0, 160));
		return { html: "", ok: false };
	}
};
// Lens result extraction: both JSON.parsed, no regex scraping of URLs/titles.

const lensUnescapeJs = (s: string): string => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16))).replace(/\\\//g, "/");
const normLensPage = (u: string): string => u.replace(/\/$/, "");
export const extractLensQueryImage = (html: string): string => {
	LENS_QUERY_IMG_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = LENS_QUERY_IMG_RE.exec(html))) {
		const src = m[1].replace(/&amp;/g, "&");
		if (LENS_IMG_URL_RE.test(src)) return src;
	}
	return "";
};
const normLensText = (s: string): string => s.replace(/\s+/g, " ").trim();
export const extractLensTracking = (html: string): Map<string, string> => {
	const map = new Map<string, string>();
	LENS_GOTO_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = LENS_GOTO_RE.exec(html))) {
		const text = decodeHTML(m[2].replace(TAG_STRIP_RE, "")).replace(WS_COLLAPSE_RE, " ").trim();
		if (text.length < 10) continue;
		if (!map.has(text)) map.set(text, `https://www.google.com/goto?url=${m[1]}`);
	}
	return map;
};
const extractLensEntries = (html: string): any[][] => {
	const js = lensUnescapeJs(html);
	const out: any[][] = [];
	for (const m of js.matchAll(/"[A-Za-z0-9_-]{10,}":\[0,/g)) {
		const start = m.index! + m[0].length - 3; // at the '['
		let depth = 0;
		let inStr = false;
		let esc = false;
		let end = -1;
		for (let i = start; i < js.length; i++) {
			const ch = js[i];
			if (inStr) {
				if (esc) esc = false;
				else if (ch === "\\") esc = true;
				else if (ch === '"') inStr = false;
			} else if (ch === '"') inStr = true;
			else if (ch === "[") depth++;
			else if (ch === "]" && --depth === 0) {
				end = i + 1;
				break;
			}
			if (i - start > 20000) break;
		}
		if (end < 0) continue;
		try {
			const entry = JSON.parse(js.slice(start, end));
			if (Array.isArray(entry)) out.push(entry);
		} catch {}
	}
	return out;
};
export const parseLensResults = (html: string): any[] => {
	const tracking = extractLensTracking(html);
	const data: any[] = [];
	const seen = new Set<string>();
	const usedTracking = new Set<string>();

	for (const entry of extractLensEntries(html)) {
		try {
			const compressed = Array.isArray(entry[2]) ? entry[2] : [];
			const original = Array.isArray(entry[3]) ? entry[3] : [];
			const meta = entry[6]?.["2003"];
			if (!Array.isArray(meta)) continue;

			const imageUrl = typeof compressed[0] === "string" ? compressed[0] : "";
			if (!HTTP_URL_RE.test(imageUrl)) continue;

			const originalImageUrl = typeof original[0] === "string" && HTTP_URL_RE.test(original[0]) ? original[0] : imageUrl;
			const width = Number(original[1]) || Number(compressed[1]) || 0;
			const height = Number(original[2]) || Number(compressed[2]) || 0;
			const pageUrl = typeof meta[2] === "string" ? meta[2] : "";
			const title = typeof meta[3] === "string" ? normLensText(meta[3]) : "";
			const tail = meta.filter((x: any) => typeof x === "string");
			const siteName = tail.length >= 2 ? normLensText(tail[tail.length - 2]) : "";

			const key = normLensPage(pageUrl || imageUrl);
			if (seen.has(key)) continue;
			seen.add(key);

			const item: any = { imageUrl, originalImageUrl, width, height };
			if (pageUrl) item.pageUrl = pageUrl;
			const goto = tracking.get(siteName + title);
			if (goto && !usedTracking.has(goto)) {
				usedTracking.add(goto);
				item.trackingUrl = goto;
			}
			if (title) item.title = title;
			if (siteName && !HTTP_URL_RE.test(siteName)) item.siteName = siteName;
			data.push(item);
		} catch {}
	}

	return data;
};
export async function googleLensReverseUpload(url: string) {
	if (!url || !HTTP_URL_RE.test(url)) return null;

	try {
		const image = await downloadLensImage(url);
		if (!image) return { error: "Could not download a valid image from that url" };

		let filename = "image";
		try {
			filename = new URL(url).pathname.split("/").pop() || `image.${image.ext}`;
		} catch {}

		if (!googleTrustIsFresh()) {
			await refreshGoogleTrust();
			await warmLensCookies();
		}

		let attempt = await postLensUpload(image, filename);
		for (let r = 0; r < 3 && attempt.rateLimited; r++) {
			await new Promise((resolve) => setTimeout(resolve, 2000));
			attempt = await postLensUpload(image, filename);
		}
		if (attempt.challenged) {
			await refreshGoogleTrust();
			await warmLensCookies();
			attempt = await postLensUpload(image, filename);
			if (attempt.challenged || (!attempt.location && !attempt.html)) {
				return { error: "Google Lens challenge could not be solved" };
			}
		}

		let renderedHtml = attempt.html;
		let resultsUrl = attempt.location;
		if (!renderedHtml && attempt.location) {
			const rendered = await renderLensResults(attempt.location);
			if (!rendered.ok) {
				return { error: "Google blocked the result page for this server" };
			}
			renderedHtml = rendered.html;
		}
		if (!renderedHtml) return { error: "Google Lens did not return a result session" };

		const data = parseLensResults(renderedHtml);
		const imageUrl = extractLensQueryImage(renderedHtml);
		return { total: data.length, imageUrl, resultsUrl, data };
	} catch (e) {
		console.error("googleLensReverseUpload error:", e);
		return null;
	}
}
export const infoThreadUser = async function infoThreadUser(que: string) {
	if (!que) return null;

	try {
		const bodyhttp = {
			username: que,
			__relay_internal__pv__BarcelonaIsInternalUserrelayprovider: false,
			__relay_internal__pv__BarcelonaIsLoggedInrelayprovider: false,
			__relay_internal__pv__BarcelonaHasSpoilerStylingInforelayprovider: false,
			__relay_internal__pv__BarcelonaShouldShowFediverseM1Featuresrelayprovider: false,
			__relay_internal__pv__BarcelonaHasEventBadgerelayprovider: false,
		};
		let bodyhttp2: any = {
			allow_page_info_for_lox_user: true,
			first: 50,
			skipGhostPosts: false,
			userID: null,
			__relay_internal__pv__BarcelonaIsLoggedInrelayprovider: false,
			__relay_internal__pv__BarcelonaHasProfileSelfReplyContextrelayprovider: false,
			__relay_internal__pv__BarcelonaHasInlineReplyComposerrelayprovider: false,
			__relay_internal__pv__BarcelonaIsReplyApprovalEnabledrelayprovider: false,
			__relay_internal__pv__BarcelonaIsReplyApprovalsConsumptionEnabledrelayprovider: false,
			__relay_internal__pv__BarcelonaHasDearAlgoConsumptionrelayprovider: true,
			__relay_internal__pv__BarcelonaHasEventBadgerelayprovider: false,
			__relay_internal__pv__BarcelonaIsSearchDiscoveryEnabledrelayprovider: false,
			__relay_internal__pv__BarcelonaHasPodcastConsumptionrelayprovider: true,
			__relay_internal__pv__BarcelonaHasCommunitiesrelayprovider: false,
			__relay_internal__pv__BarcelonaHasSelfThreadCountrelayprovider: false,
			__relay_internal__pv__IsTagIndicatorEnabledrelayprovider: true,
			__relay_internal__pv__BarcelonaHasDeepDiverelayprovider: false,
			__relay_internal__pv__BarcelonaHasGhostPostConsumptionrelayprovider: true,
			__relay_internal__pv__BarcelonaHasSpoilerStylingInforelayprovider: false,
			__relay_internal__pv__BarcelonaHasGhostPostEmojiActivationrelayprovider: false,
			__relay_internal__pv__BarcelonaOptionalCookiesEnabledrelayprovider: true,
			__relay_internal__pv__BarcelonaHasDearAlgoWebProductionrelayprovider: false,
			__relay_internal__pv__BarcelonaQuotedPostUFIEnabledrelayprovider: true,
			__relay_internal__pv__BarcelonaHasTopicTagsrelayprovider: true,
			__relay_internal__pv__BarcelonaIsCrawlerrelayprovider: false,
			__relay_internal__pv__BarcelonaHasDisplayNamesrelayprovider: false,
			__relay_internal__pv__BarcelonaHasCommunityTopContributorsrelayprovider: false,
			__relay_internal__pv__BarcelonaCanSeeSponsoredContentrelayprovider: false,
			__relay_internal__pv__BarcelonaShouldShowFediverseM075Featuresrelayprovider: false,
			__relay_internal__pv__BarcelonaImplicitTrendsGKrelayprovider: false,
			__relay_internal__pv__BarcelonaIsInternalUserrelayprovider: false,
		};

		const [per, per2] = await Promise.all([
			fetch(`https://www.threads.com/graphql/query?doc_id=26203769429220861&variables=${JSON.stringify(bodyhttp)}`, {
				headers: {
					...commonHeaders,
					"User-Agent": `Barcelona ${getRandomInt(400, 450)}.${getRandomInt(0, 9)}.${getRandomInt(0, 9)}.${getRandomInt(10, 99)}.${getRandomInt(100, 999)} Android (35/15; 480dpi; 1220x2712; Xiaomi/Redmi; 23090RA98G; zircon; mt6886; fr_FR; ${getRandomInt(100000000, 999999999)})`,
					Origin: "https://www.threads.com",
					"X-IG-App-ID": "1412234116260832",
					"X-LOGGED-OUT-THREADS-MIGRATED-REQUEST": "true",
				},
			}),
			fetch(`https://www.threads.com/@${encodeURIComponent(que)}`, {
				headers: commonHeaders,
			}),
		]);

		const [res, resText2]: [any, string] = await Promise.all([
			per.status === 200
				? (async () => {
						try {
							return await per.json();
						} catch {
							return null;
						}
					})()
				: Promise.resolve(null),
			per2.status === 200 ? per2.text() : Promise.resolve(""),
		]);

		let webData: any[] = [];
		try {
			if (resText2) {
				const sjsParts = resText2.split("data-sjs>");
				sjsParts.shift(); // Remove first part before script tags

				for (const part of sjsParts) {
					if (part.includes("RelayPrefetchedStreamCache")) {
						try {
							const jsonStr = part.match(/^[\s\S]*?(?=<\/script>)/)?.[0] ?? part;
							const parsed = JSON.parse(jsonStr);

							const reqs = parsed?.require || [];
							for (const req of reqs) {
								const args = req?.[3] || [];
								for (const arg of args) {
									const innerReqs = arg?.__bbox?.require || [];
									for (const innerReq of innerReqs) {
										if (/^RelayPrefetchedStreamCache/.test(innerReq?.[0] || "")) {
											const data = innerReq?.[3]?.[1]?.__bbox?.result?.data;
											if (data) webData.push(data);
										}
									}
								}
							}
						} catch {}
					}
				}
			}
		} catch (e) {}

		let finalres: any = res?.data?.user || null;
		let edges: any = null;

		if (finalres) {
			bodyhttp2.userID = finalres.id;
			const per3 = await fetch(`https://www.threads.com/graphql/query?doc_id=33773912952222602&variables=${JSON.stringify(bodyhttp2)}`, {
				headers: {
					...commonHeaders,
					"User-Agent": `Barcelona ${getRandomInt(400, 450)}.${getRandomInt(0, 9)}.${getRandomInt(0, 9)}.${getRandomInt(10, 99)}.${getRandomInt(100, 999)} Android (35/15; 480dpi; 1220x2712; Xiaomi/Redmi; 23090RA98G; zircon; mt6886; fr_FR; ${getRandomInt(100000000, 999999999)})`,
					Origin: "https://www.threads.com",
					"X-IG-App-ID": "1412234116260832",
					"X-LOGGED-OUT-THREADS-MIGRATED-REQUEST": "true",
				},
			});

			if (per3.status === 200) {
				const res3 = (await per3.json()) as any;
				edges = res3?.data?.mediaData?.edges?.map((a: any) => a?.node?.thread_items?.[0]?.post) || null;
			}

			finalres = {
				...finalres,
				edges: edges || finalres.edges || null,
			};
		} else if (res?.status !== "ok") {
			finalres = {
				error: "Cannot process this",
				raw: res?.data || res,
			};
		}

		return {
			data: [
				finalres || null,
				{
					user: webData[0]?.user || null,
					edges: webData[1]?.mediaData?.edges?.map((a: any) => a?.node) || null,
				},
			],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Tenor = async function Tenor(que: string, type?: string) {
	if (!que) return null;

	const getSearchFilter = (t?: string) => {
		if (!t || t === "all") return "&searchfilter=none";
		if (t === "sticker") return "&searchfilter=sticker";
		if (t === "meme") return "&searchfilter=static,-sticker";
		return "&searchfilter=none";
	};

	const getFormatQuery = (t?: string) => {
		if (t === "gif") return "?format=gifs";
		if (t === "sticker") return "?format=stickers";
		if (t === "meme") return "?format=memes";
		return "";
	};

	try {
		const apiRes = await fetch(`https://tenor.googleapis.com/v2/search?prettyPrint=false&q=${encodeURIComponent(que.toLowerCase())}&fields=results&limit=50&client_key=tenor_web&locale=en${getSearchFilter(type)}`, {
			headers: {
				...commonHeaders,
				Referer: "https://tenor.com",
				Origin: "https://tenor.com",
				"X-Goog-Api-Key": process.env.GOOG_TENOR || "",
			},
		});

		if (apiRes.status === 200) {
			const apiData: any = await apiRes.json();
			return {
				data: {
					data: apiData?.results || [],
				},
			};
		}
	} catch {}

	try {
		const formatQuery = getFormatQuery(type);
		const webRes = await fetch(`https://tenor.com/search/${encodeURIComponent(que.toLowerCase())}-gifs${formatQuery}`, {
			headers: commonHeaders,
		});

		if (webRes.status !== 200) {
			return { error: `${webRes.status} - Can't process this` };
		}

		const html = await webRes.text();

		if (html.includes('form id="captcha-form"')) {
			return { error: "Blocked recaptcha" };
		}

		const storeMatch = html.match(/<script id="store-cache"[^>]*>([\s\S]*?)<\/script>/);
		if (!storeMatch) {
			return { error: "Failed to parse webpage data" };
		}

		const storeData = JSON.parse(storeMatch[1]);
		const searchKeys = Object.keys(storeData?.universal?.search || {});

		return {
			data: {
				data: searchKeys.length > 0 ? storeData.universal.search[searchKeys[0]]?.results : [],
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoTenor = async function infoTenor(url: string) {
	if (!url) return null;

	try {
		const urlObj = new URL(url);
		if (!urlObj.hostname.endsWith("tenor.com")) {
			return { error: "Invalid Tenor URL" };
		}

		const pathParts = urlObj.pathname.split("/").filter(Boolean);
		const lastPart = pathParts[pathParts.length - 1] || "";
		const postId = lastPart.split("-").pop();

		if (!postId || !/^\d+$/.test(postId)) {
			return { error: "Invalid Tenor post ID" };
		}

		const res = await fetch(`https://tenor.com/embed/${postId}`, {
			headers: commonHeaders,
		});

		if (res.status !== 200) {
			return { error: `${res.status} - Can't process this` };
		}

		const html = await res.text();
		const gifMatch = html.match(/<script id="gif-json"[^>]*>([\s\S]*?)<\/script>/);

		if (!gifMatch) {
			return { error: "Failed to parse GIF data" };
		}

		const gifData = JSON.parse(gifMatch[1]);
		return { data: gifData };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoGiphy = async function infoGiphy(url: string, refresh_auth: boolean = false) {
	if (!url) return null;

	try {
		const urlObj = new URL(url);
		if (!urlObj.hostname.endsWith("giphy.com")) {
			return { error: "Invalid Giphy URL" };
		}

		const segments = urlObj.pathname.split("/").filter(Boolean);
		const gifId = (segments[segments.length - 1] || "").split("-").pop() || "";
		if (!gifId) {
			return { error: "Invalid Giphy URL" };
		}

		if (refresh_auth || !keygiphy) {
			keygiphy = await giphyKey();
		}

		const [res, resRelated] = await Promise.all([
			fetch(`https://api.giphy.com/v1/gifs/${gifId}?api_key=${keygiphy}`, {
				headers: commonHeaders,
			}),
			fetch(`https://api.giphy.com/v1/gifs/related?gif_id=${gifId}&limit=25&api_key=${keygiphy}`, {
				headers: commonHeaders,
			}),
		]);

		if (res.status === 401 && !refresh_auth) {
			return await infoGiphy(url, true);
		}

		if (!res.ok) {
			return { error: `${res.status} - Can't process this` };
		}

		const json: any = await res.json();
		const gifData = json?.data ?? null;
		if (!gifData) {
			return { error: "GIF not found" };
		}

		let relatedData: any = null;
		try {
			const relatedJson: any = await resRelated.json();
			relatedData = Array.isArray(relatedJson?.data) ? relatedJson.data : null;
		} catch {}

		return {
			data: {
				suggestion: Array.isArray(gifData?.tags) && gifData.tags.length ? gifData.tags : null,
				data: gifData,
				user: gifData?.user ?? null,
				related: relatedData,
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const GiphyAPI = async function GiphyAPI(que: string, type?: string, refresh_auth: boolean = false) {
	if (!que) return null;

	const getTypeQuery = (t?: string) => {
		if (t === "sticker") return "stickers";
		if (t === "clip") return "clips";
		if (t === "gif" || !t) return "gifs";
		return "";
	};

	try {
		if (refresh_auth || !keygiphy) {
			keygiphy = await giphyKey();
		}

		const [res, res3] = await Promise.all([
			fetch(`https://api.giphy.com/v1/${getTypeQuery(type)}/search?api_key=${keygiphy}&q=${encodeURIComponent(que)}&limit=25`, {
				headers: commonHeaders,
			}),
			fetch(`https://api.giphy.com/v1/channels/search?api_key=${keygiphy}&q=${encodeURIComponent(que)}&limit=25`, {
				headers: commonHeaders,
			}),
		]);

		if (res.status === 401 && !refresh_auth) {
			return await GiphyAPI(que, type, true);
		}

		if (res.status === 401) {
			return { error: `${res.status} - Can't process this` };
		}

		let jl: any = {};
		let jl3: any = {};
		let jl4: any = {};
		try {
			jl = await res.json();
		} catch {}
		try {
			if (jl.data?.[0]?.id) {
				const fetchRelated = await fetch(`https://api.giphy.com/v1/${getTypeQuery(type)}/related?gif_id=${jl.data[0].id}&limit=25&api_key=${keygiphy}`, {
					headers: commonHeaders,
				});
				jl3 = await fetchRelated.json();
			}
		} catch {}
		try {
			jl4 = await res3.json();
		} catch {}

		return {
			data: jl?.data || null,
			related: jl3?.data || null,
			channel: jl4?.data || null,
			...jl?.pagination,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export async function googleWeather(query: string): Promise<any> {
	if (!query) return null;

	try {
		const l = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`, {
			headers: commonHeaders,
		});

		let ls: any = await l.json();

		const item = ls?.[0];

		if (!item) return { data: null };

		const datageo: any = {
			geo: { latitude: item.lat, longitude: item.lon },
			address: {
				...item.address,
				display_name: item.display_name,
				place_id: item.place_id,
				osm_type: item.osm_type,
				osm_id: item.osm_id,
				boundingbox: item.boundingbox,
				type: item.type,
				addresstype: item.addresstype,
			},
		};

		if (!datageo) return { data: null };
		const coords = datageo.geo.latitude + "," + datageo.geo.longitude;

		const k = await fetch(`https://weather.googleapis.com/v1/currentConditions:lookup?location.latitude=${datageo.geo.latitude}&location.longitude=${datageo.geo.longitude}&prettyPrint=false`, {
			headers: {
				...commonHeaders,
				Referer: "https://storage.googleapis.com/",
				"X-Goog-Api-Key": process.env.GOOG_WEATHER || "",
			},
		});

		if (k.status !== 200) return { data: null };

		const finalk = await k.json();
		return {
			data: [
				{
					...datageo.address,
					...datageo.geo,
					mapsView: {
						preview: `https://maps.googleapis.com/maps/api/staticmap?alt=media&center=${coords}&zoom=15&size=800x300&markers=${encodeURI("color:red|" + coords)}&key=${process.env.GOOG_MAPS}`,
						highest: `https://maps.googleapis.com/maps/api/staticmap?alt=media&center=${coords}&zoom=15&size=2048x768&markers=${encodeURI("color:red|" + coords)}&key=${process.env.GOOG_MAPS}`,
					},
				},
				finalk,
			],
		};
	} catch {
		return null;
	}
}
export async function DriftProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username || ["robots.txt", "favicon.ico", "message", "cdn-cgi", "customize", "login", "join", "auth", "media", "go"].includes(username.toLowerCase())) return null;
	const filterurl = new URL("https://drift.rip/" + username);
	let res: any;

	for (let attempts = 0; attempts < 3; attempts++) {
		try {
			res = await fetch(filterurl.toString(), {
				headers: {
					...commonHeaders,
					...(driftCookies ? { cookie: driftCookies } : {}),
				},
			});

			if (responseStatus(res) !== 403) {
				break;
			}

			if (attempts === 2) {
				const browserRes = await browserRequest({
					url: filterurl.toString(),
					fetcherType: "stealthy",
					solveCloudflare: true,
					extractHtml: true,
					// Cap total; Scrapling re-solves per retry.
					timeoutMs: 45000,
					retries: 1,
				});

				if (!browserRes.success || browserRes.status === 403) {
					return {
						error: "Cloudflare Turnstile asking to verify you're not a bot",
					};
				}

				if (browserRes.cookies && Object.keys(browserRes.cookies).length > 0) {
					driftCookies = Object.entries(browserRes.cookies)
						.map(([key, val]) => `${key}=${val}`)
						.join("; ");
				}

				res = {
					status: browserRes.status ?? 200,
					text: browserRes.html ?? "",
					url: browserRes.url ?? filterurl.toString(),
					headers: browserRes.headers ?? {},
				};
			}
		} catch (e) {
			if (attempts === 2) throw e;
		}
	}

	const DRIFT_VAR_RE = (name: string) => new RegExp(`let ${name}\\s*=\\s*([^;]+)`);
	const DRIFT_COLOR_RE = (id: string) => new RegExp(`#${id}\\s*\\{[^}]*color:\\s*([^;]+)`, "i");
	const driftAbs = (u: string | null): string | null => {
		if (!u) return null;
		if (HTTP_URL_RE.test(u)) return u;
		return "https://drift.rip" + (u.charCodeAt(0) === 47 ? "" : "/") + u;
	};
	try {
		let test = await responseText(res);
		if (res.url?.includes("/message")) {
			return {
				data: null,
			};
		}
		const $d: any = rusteerioLoad(test);
		let schemaJson: any = null;
		try {
			schemaJson = JSON.parse($d('script[type="application/ld+json"]').first().html() || "{}");
		} catch {
			schemaJson = null;
		}

		let styles = "";
		for (const el of $d("style").toArray() as any[]) styles += $d(el).html() ?? "";
		const myProfileId = DRIFT_VAR_RE("currentProfileId").exec(test)?.[1]?.trim() || null;
		const driftText = (id: string): string =>
			$d("#" + id)
				.first()
				.text()
				.trim();
		const driftViews = $d("#profile-views-inner-container span.text-sm").first().text().trim()?.replace(",", "") || null;
		const driftMeta = (sel: string): string => $d(sel).first().attr("content") || "";

		return {
			data: {
				user: {
					account_id: DRIFT_VAR_RE("userSql").exec(test)?.[1]?.trim() || null,
					profile_id: myProfileId,
					name: schemaJson?.name?.split("|")?.[1]?.trim() || schemaJson?.mainEntity?.name || "",
					display_name: {
						text: driftText("bio-username"),
						color: DRIFT_COLOR_RE("bio-username").exec(styles)?.[1] || null,
					},
					description: {
						text: driftText("bio-description") || null,
						color: DRIFT_COLOR_RE("bio-description").exec(styles)?.[1] || null,
					},
					label: {
						text: driftText("bio-label") || null,
						color: DRIFT_COLOR_RE("bio-label").exec(styles)?.[1] || null,
					},
					about_me: {
						text: driftText("bio-aboutMe") || null,
						color: /\.bio-aboutMe\s*\{[^}]*color:\s*([^;]+)/i.exec(styles)?.[1] || null,
					},
					startPage: {
						text: driftText("bio-startText"),
						color: DRIFT_COLOR_RE("bio-startText").exec(styles)?.[1] || null,
					},
					views: driftViews,
					badges: (() => {
						const out: any[] = [];
						for (const el of $d("[data-tippy-content]").toArray() as any[]) {
							const $el = $d(el);
							const icon = $el.find(".bio-badge").attr("icon");
							const name = $el.attr("data-tippy-content");
							if (name && icon) out.push({ name, icon });
						}
						return out;
					})(),
					assets: {
						avatar: schemaJson?.mainEntity?.image ? driftAbs(schemaJson?.mainEntity?.image) : null,
						banner: /\.bio-banner-background\s*\{[^}]*background-image:\s*url\(['"]?([^'"]+)['"]?\)/i.exec(styles)?.[1] || null,
						background: (() => {
							const fromJs = /staticBackground\.src\s*=\s*"([^"]*)"/.exec(test)?.[1] || null;
							const tagSrc = $d("#video-background").attr("src") || null;
							const innerSrc = $d("#video-background source").first().attr("src") || null;
							return driftAbs(fromJs || tagSrc || innerSrc);
						})(),
						audio: (() => {
							const tagSrc = $d("#background-audio").attr("src") || null;
							const innerSrc = $d("#background-audio source").first().attr("src") || null;
							const jsSrc = test.includes("hasAudio = true") ? /audio\.src\s*=\s*"([^"]*)"/.exec(test)?.[1] || null : null;
							return driftAbs(tagSrc || innerSrc || jsSrc);
						})(),
						cursor: /cursor:\s*url\(['"]?([^'"]+)['"]?\)/i.exec(styles)?.[1] || null,
					},
					connections: (() => {
						const out: any[] = [];
						const driftSafeJson = (raw: string): any => {
							try {
								return JSON.parse(raw);
							} catch {
								try {
									let fixed = raw;
									const ob = (fixed.match(/\{/g) || []).length - (fixed.match(/\}/g) || []).length;
									const ab = (fixed.match(/\[/g) || []).length - (fixed.match(/\]/g) || []).length;
									if (!fixed.endsWith('"')) fixed += '"';
									for (let i = 0; i < ab; i++) fixed += "]";
									for (let i = 0; i < ob; i++) fixed += "}";
									return JSON.parse(fixed);
								} catch {
									return null;
								}
							}
						};
						const driftDirect = (href: string): string => (href.includes("url=") ? decodeURIComponent(new URL(href).searchParams.get("url") || "") : href);
						const connAt = test.indexOf('id="profile-cards-section"');
						const connEnd = test.indexOf('id="section-profile-connections"');
						const cardZone = connAt < 0 ? "" : test.slice(connAt, connEnd > connAt ? connEnd : connAt + 300000);
						const $cz: any = rusteerioLoad(cardZone);
						for (const a of $cz("a").toArray() as any[]) {
							const $a = $cz(a);
							const href = $a.attr("href") || "";
							const directUrl = driftDirect(href);
							const modTitle = $a.find(".module-titleText").first().text().trim();
							const imgSrc = $a.find("img").first().attr("src") || null;
							const hasImg = $a.find("img").length > 0;
							const discordJson = $a.attr("data-discord-user-json");
							const guildJson = $a.attr("data-guild-json");
							const fivemId = $a.attr("data-fivem-id");
							const robloxJson = $a.attr("data-roblox-user-json");
							if (discordJson !== undefined) {
								const richContent = driftSafeJson(discordJson);
								const discordUserId = $a.attr("data-discord-user-id") || richContent?.userId || null;
								out.push({
									type: "discordUser",
									text: richContent?.globalName || richContent?.username || modTitle || "",
									url: discordUserId ? `https://discord.com/users/${discordUserId}` : directUrl || null,
									tracking_url: href || null,
									icon_type: hasImg ? "image" : null,
									icon: imgSrc,
									richContent,
								});
							} else if (guildJson !== undefined) {
								const richContent = driftSafeJson(guildJson);
								out.push({
									type: "discordServer",
									text: richContent?.serverName || modTitle || "",
									url: directUrl || null,
									tracking_url: href || null,
									icon_type: hasImg ? "image" : null,
									icon: imgSrc,
									richContent,
								});
							} else if (fivemId !== undefined) {
								out.push({
									type: "fiveM",
									text: modTitle || "",
									url: directUrl || null,
									tracking_url: href || null,
									icon_type: hasImg ? "image" : null,
									icon: imgSrc,
									richContent: { serverId: fivemId },
								});
							} else if (robloxJson !== undefined) {
								const richContent = driftSafeJson(robloxJson);
								out.push({
									type: "roblox",
									text: richContent?.username || modTitle || "",
									url: directUrl || (richContent?.profileId ? encodeURI("https://www.roblox.com/users/" + richContent?.profileId + "/profile") : null),
									tracking_url: href || (richContent?.profileId ? "https://drift.rip/go?ref=moduleInner&p=" + myProfileId + "&url=" + encodeURIComponent("https://www.roblox.com/users/" + richContent?.profileId + "/profile") : null),
									icon_type: hasImg ? "image" : null,
									icon: imgSrc,
									richContent,
								});
							}
						}
						const socAt = test.indexOf('id="section-profile-connections"');
						if (socAt >= 0) {
							const socZone = test.slice(socAt, socAt + 100000);
							const $sz: any = rusteerioLoad(socZone);
							for (const a of $sz("a").toArray() as any[]) {
								const $a = $sz(a);
								const href = $a.attr("href") || "";
								const icon = $a.find("iconify-icon").first().attr("icon") || null;
								const hasImg = $a.find("img").length > 0;
								const platform = icon?.split(":")[1] || $a.find("img").first().attr("alt") || "unknown";
								const styleSrc = $a.find("iconify-icon").first().attr("style") || $a.find("img").first().attr("style") || "";
								out.push({
									type: "social",
									text: ($a.attr("data-tippy-content") || "").trim() || platform,
									color: /color:\s*(#[0-9a-fA-F]{3,8})/.exec(styleSrc)?.[1] || null,
									url: driftDirect(href) || null,
									tracking_url: href || null,
									icon_type: icon ? "iconify" : hasImg ? "image" : null,
									icon: icon || $a.find("img").first().attr("src") || null,
									richContent: null,
								});
							}
						}
						return out;
					})(),
				},
				web: {
					webTitle: $d("title").length ? $d("title").first().text().trim() : undefined,
					webDesc: driftMeta('meta[name="description"]'),
					title: driftMeta('meta[property="og:title"]'),
					desc: driftMeta('meta[property="og:description"]'),
					bannerUrl: driftMeta('meta[property="og:image"]'),
					canonicalTitle: $d("h1.hdn").length ? $d("h1.hdn").first().text().trim() : undefined,
					canonicalUrl: $d('link[rel="canonical"]').first().attr("href") || "",
				},
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
}
export async function PatreonProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username) return null;

	try {
		const res = await fetch(`https://www.patreon.com/cw/${username}`, {
			headers: commonHeaders,
		});

		if (res.status === 404) {
			return { error: "User not found" };
		}

		if (res.status !== 200) {
			return { data: null };
		}

		const html = await res.text();
		let campaignData: any = null;
		let userData: any = null;
		let mediaData: any[] = [];

		for (const row of flightJsonRows(html)) {
			try {
				walkFlight(row, (node: any) => {
					if (node.campaign && node.campaign.data) {
						campaignData = node.campaign.data;
					}
					if (node.included && Array.isArray(node.included)) {
						node.included.forEach((inc: any) => {
							if (inc.type === "user") userData = inc;
							if (inc.type === "media") mediaData.push(inc);
						});
					}
				});
			} catch {}
		}

		return {
			data: {
				campaigns: campaignData,
				media: mediaData,
				user: userData,
			},
		};
	} catch (e) {
		console.error("PatreonProfile Error:", e);
		return null;
	}
}
export async function SaweriaProfile(query: string, refresh_auth: boolean = false): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username) return null;

	try {
		if (refresh_auth || !saweriaBuildId) {
			saweriaBuildId = await saweriaBuildKey();
		}

		if (!saweriaBuildId) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		const dataRes = await fetch(`https://saweria.co/_next/data/${saweriaBuildId}/en/${username}.json`, {
			headers: commonHeaders,
		});

		if (dataRes.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if (dataRes.status === 404 && !refresh_auth) {
			return await SaweriaProfile(query, true);
		}

		if (dataRes.status !== 200) {
			return { data: null };
		}

		const dataJson: any = await dataRes.json();
		if (dataJson?.pageProps?.error) {
			return {
				error: dataJson.pageProps.error?.json?.message || null,
			};
		}

		return { data: dataJson?.pageProps?.data || null };
	} catch (e) {
		console.error("SaweriaProfile Error:", e);
		return null;
	}
}
export async function TrakteerProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username || ["robots.txt", "favicon.ico", "login", "register", "forgot-password", "cdn-cgi", "terms", "privacy-policy", "auth", "search", "explore", "feed", "feature-and-pricing", "career"].includes(username.toLowerCase())) return null;

	try {
		const res = await fetch(`https://trakteer.id/${username}`, {
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if (res.status === 404) {
			return { error: "User not found" };
		}

		if (res.status !== 200) {
			return { data: null };
		}

		const html = await res.text();
		const dataPage = /<[^>]*\bid="app"[^>]*\bdata-page="([^"]*)"/.exec(html)?.[1] || /<[^>]*\bdata-page="([^"]*)"[^>]*\bid="app"/.exec(html)?.[1];

		if (!dataPage) return { data: null };

		const decodedData = decodeHTML(dataPage);
		const dataJson = JSON.parse(decodedData);

		const creator = dataJson?.props?.creator;
		const extraCreator = dataJson?.props;
		return {
			data: creator
				? {
						...creator.data,
						...creator.meta,
						...extraCreator.extraCreatorData,
						...extraCreator.payload,
					}
				: null,
		};
	} catch (e) {
		console.error("TrakteerProfile Error:", e);
		return null;
	}
}
export async function SociaBuzzProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username) return null;

	try {
		const res = await fetch(`https://sociabuzz.com/${username}/tribe`, {
			redirect: "manual" as const,
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if (res.status === 307) {
			return { error: "User not found" };
		}

		if (res.status !== 200) {
			return { data: null };
		}

		const html = await res.text();
		const match = html.match(/const userdata = (\{[\s\S]*?\});/);
		const userDataStr = match ? match[1] : null;
		if (!userDataStr) return { data: null };

		const dataJson = JSON.parse(userDataStr);
		return { data: dataJson || null };
	} catch (e) {
		console.error("SociaBuzzProfile Error:", e);
		return null;
	}
}
export async function GunsProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop()?.trim();
	if (!username || !/^[a-zA-Z0-9._-]+$/.test(username) || ["robots.txt", "favicon.ico", "register", "pricing", "login", "reset", "cdn-cgi", "account", "terms", "privacy", "dashboard", "leaderboard", "api", "de", "fr", "es", "tr", "ru", "pt", "ar"].includes(username.toLowerCase())) return null;

	let browserGuns: boolean = false;
	let dataResults: any[] = [];

	try {
		for (let retry = 0; retry < 2; retry++) {
			let res: any;
			browserGuns = false;

			for (let attempts = 0; attempts < 3; attempts++) {
				try {
					res = await (httpcloakGet as any)(`https://guns.lol/${username}`, {
						httpVersion: "h2",
						tlsOnly: false,
						headers: {
							...commonHeaders,
							...(gunsCookies ? { cookie: gunsCookies } : {}),
						},
					});

					const status = responseStatus(res);

					if (status === 429) {
						return { error: "Rate-limited" };
					}

					const html = await responseText(res);
					const pageTitle = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim() || "";
					const isChallenge = status === 401 || status === 403 || status === 429 || pageTitle === "Just a moment...";

					if (!isChallenge) {
						break;
					}

					if (attempts === 2) {
						const browserRes = await browserRequest({
							url: `https://guns.lol/${username}`,
							fetcherType: "stealthy",
							solveCloudflare: true,
							headers: commonHeaders,
							extractHtml: true,
							// Cap total; Scrapling re-solves per retry.
							timeoutMs: 45000,
							retries: 1,
						});

						if (browserRes.status === 429) {
							return { error: "Rate-limited" };
						}

						const browserChallenge = !browserRes.success || browserRes.status === 401 || browserRes.status === 403;

						if (browserChallenge) {
							return { error: "Guns.lol asking to verify you're not a bot" };
						}

						if (browserRes.cookies && Object.keys(browserRes.cookies).length > 0) {
							gunsCookies = Object.entries(browserRes.cookies)
								.map(([key, val]) => `${key}=${val}`)
								.join("; ");
						}

						res = {
							status: browserRes.status ?? 200,
							text: browserRes.html ?? "",
							url: browserRes.url ?? `https://guns.lol/${username}`,
							headers: browserRes.headers ?? {},
						};

						browserGuns = true;
					}
				} catch (e) {
					console.error(e);
					if (attempts === 2) throw e;
				}
			}

			try {
				const html = await responseText(res);
				if (responseStatus(res) !== 200) {
					if (retry === 0) {
						continue;
					}
					return { data: null };
				}

				dataResults = [];

				for (const row of flightJsonRows(html, (line) => line.includes('"data"'))) {
					try {
						collectGunsFlightData(row, dataResults);
					} catch {}
				}

				if (dataResults.length === 0 && browserGuns) {
					if (retry === 0) {
						await new Promise((resolve) => setTimeout(resolve, 1000));
						continue;
					}
					return {
						error: "Can't process this due Guns.lol sent empty response",
					};
				}

				break;
			} catch (e) {
				console.error(e);
				if (retry === 0) {
					continue;
				}
				throw e;
			}
		}

		if (dataResults.length === 0) {
			return { data: null };
		}

		const finalresult: any = dataResults[0];

		const { _gpp_ch, success, session: _session, ...rest } = finalresult;
		let secfinal: any = rest;
		if (secfinal?.config?.socials?.[0]) {
			secfinal.config.valid_socials = secfinal.config.socials
				?.map((a: any) => {
					try {
						new URL(a.value);
						return a;
					} catch {}
				})
				?.filter(Boolean);
		}

		return { data: secfinal };
	} catch (e) {
		console.error(e);
		return null;
	}
}
export async function RageProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username || ["robots.txt", "favicon.ico", "leaderboards", "pricing", "docs", "auth", "cdn-cgi", "terms", "privacy", "copyright", "docs", "dashboard", "main_og.png", "extra.css"].includes(username.toLowerCase())) return null;

	let res: any;

	// Earned clearance is valid or instantly re-challenged, so skip extra httpcloak roundtrips.
	const rageMaxAttempts = rageCookies ? 2 : 3;
	for (let attempts = 0; attempts < rageMaxAttempts; attempts++) {
		try {
			res = await (httpcloakGet as any)(`https://rage.wtf/${username}`, {
				httpVersion: "h2",
				tlsOnly: false,
				headers: {
					...commonHeaders,
					...(rageCookies ? { cookie: rageCookies } : {}),
				},
			});

			if (responseStatus(res) !== 403) {
				break;
			}

			if (attempts === rageMaxAttempts - 1) {
				// Cloudflare interstitial - browser solves, cookies replayed later.
				let browserRes: any;
				try {
					browserRes = await browserRequest({
						url: `https://rage.wtf/${username}`,
						fetcherType: "stealthy",
						solveCloudflare: true,
						// No custom headers: overriding UA breaks TLS/UA pairing so the managed challenge never clears.
						cookies: rageCookies
							? rageCookies.split(";").map((c) => {
									const idx = c.indexOf("=");
									return {
										name: c.slice(0, idx).trim(),
										value: c.slice(idx + 1),
									};
								})
							: undefined,
						extractHtml: true,
						// Cap total; Turnstile + retries can hang.
						timeoutMs: 120000,
						retries: 2,
					});
				} catch (e) {
					console.error("RageProfile browser fallback error:", e);
					return { error: "Rage.wtf asking to verify you're not a bot" };
				}

				if (!browserRes.success || browserRes.status === 403) {
					return { error: "Rage.wtf asking to verify you're not a bot" };
				}

				if (browserRes.cookies && Object.keys(browserRes.cookies).length > 0) {
					rageCookies = Object.entries(browserRes.cookies)
						.map(([key, val]) => `${key}=${val}`)
						.join("; ");
				}

				res = {
					status: browserRes.status ?? 200,
					text: browserRes.html ?? "",
					url: browserRes.url ?? `https://rage.wtf/${username}`,
					headers: browserRes.headers ?? {},
				};
			}
		} catch (e) {
			if (attempts === rageMaxAttempts - 1) throw e;
		}
	}

	try {
		const html = await responseText(res);
		if (responseStatus(res) !== 200) {
			return { data: null };
		}

		// rage.wtf embeds the profile payload as a JS object literal in the kit.start() bootstrap script.
		const svelteMarker = "data:{profile:";
		const svelteMarkerIdx = html.indexOf(svelteMarker);
		const svelteObjStr = svelteMarkerIdx === -1 ? null : extractBalancedJsObjectAt(html, svelteMarkerIdx + "data:".length);
		if (svelteObjStr) {
			try {
				const svelteData = parseLooseJsValue(svelteObjStr);
				const profile = svelteData?.profile;
				if (profile && typeof profile === "object") {
					return {
						data: {
							profile,
							meta: svelteData?.meta ?? null,
							view: svelteData?.view ?? null,
						},
					};
				}
			} catch (e) {
				console.error("RageProfile SvelteKit parse error:", e);
			}
		}

		// Legacy Next.js Flight fallback.
		const dataResults: any[] = [];

		for (const row of flightJsonRows(html, (_line, json) => json.includes('"user"') && json.includes('"customization"'))) {
			try {
				const profile = findFlightObject(row, (obj: any) => obj.user && obj.customization);
				if (profile) dataResults.push(profile);
			} catch {}
		}

		if (dataResults.length === 0) {
			return { data: null };
		}

		return { data: dataResults[0] };
	} catch (e) {
		console.error(e);
		return null;
	}
}
export async function HauntProfile(query: string): Promise<any> {
	if (!query) return null;
	const username = query.split(/[?#]/)[0].split("/").filter(Boolean).pop();
	if (!username || ["robots.txt", "favicon.ico", "login", "register", "pricing", "cdn-cgi", "terms", "privacy", "copyright", "dashboard", "settings", "api", "leaderboard", "checkout", "marketplace", "redeem", "en", "de", "ru", "es", "fr", "pt", "ar", "it"].includes(username.toLowerCase())) return null;

	let res: any;

	for (let attempts = 0; attempts < 3; attempts++) {
		try {
			res = await fetch(`https://haunt.gg/${username}`, {
				headers: commonHeaders,
			});

			if (res.status !== 403) {
				break;
			}

			if (attempts === 2) {
				return { error: "Haunt.gg asking to verify you're not a bot" };
			}
		} catch (e) {
			if (attempts === 2) throw e;
		}
	}

	try {
		const html = await res.text();
		if (res.status !== 200) {
			return { data: null };
		}

		const rscEntries: Record<string, any> = {};
		let pendingText: {
			key: string;
			length: number;
			value: string;
			byteLength: number;
		} | null = null;

		const parseRscValue = (value: string): any => {
			try {
				return JSON.parse(value);
			} catch {}
			if (/^[A-Z]/.test(value)) {
				try {
					return JSON.parse(value.slice(1));
				} catch {}
			}
			return value;
		};

		const takeUtf8Prefix = (text: string, maxBytes: number) => {
			let byteLength = 0;
			let end = 0;
			while (end < text.length) {
				const codePoint = text.codePointAt(end);
				if (codePoint === undefined) break;

				const char = String.fromCodePoint(codePoint);
				const charBytes = Buffer.byteLength(char, "utf8");
				if (byteLength + charBytes > maxBytes) break;

				byteLength += charBytes;
				end += char.length;
			}

			return { value: text.slice(0, end), byteLength };
		};

		const processRscContent = (content: string) => {
			let index = 0;
			while (index < content.length) {
				if (pendingText) {
					const needed = pendingText.length - pendingText.byteLength;
					const textChunk = takeUtf8Prefix(content.slice(index), needed);
					if (!textChunk.value && needed > 0) break;
					pendingText.value += textChunk.value;
					pendingText.byteLength += textChunk.byteLength;
					index += textChunk.value.length;

					if (pendingText.byteLength >= pendingText.length) {
						rscEntries[pendingText.key] = pendingText.value;
						pendingText = null;
					}
					if (index >= content.length) break;
				}

				const nextLineIdx = content.indexOf("\n", index);
				const line = nextLineIdx === -1 ? content.slice(index) : content.slice(index, nextLineIdx);
				index = nextLineIdx === -1 ? content.length : nextLineIdx + 1;
				if (!line.trim()) continue;

				const colonIdx = line.indexOf(":");
				if (colonIdx === -1) continue;

				const key = line.slice(0, colonIdx);
				const value = line.slice(colonIdx + 1);
				const textMatch = value.match(/^T([0-9a-f]+),$/i);
				if (textMatch) {
					pendingText = {
						key,
						length: parseInt(textMatch[1], 16),
						value: "",
						byteLength: 0,
					};
					continue;
				}

				rscEntries[key] = parseRscValue(value);
			}
		};

		for (const content of extractFlightPushContents(html)) {
			try {
				processRscContent(content);
			} catch {}
		}

		const dataResults = Object.values(rscEntries)
			.map((entry) => findFlightObject(entry, (obj: any) => obj.user && typeof obj.user === "object" && obj.user.id && (obj.links || obj.effects || obj.nameBadge !== undefined || obj.color)))
			.filter(Boolean);

		if (dataResults.length === 0) {
			return { data: null };
		}

		const getRscPathValue = (value: any, pathParts: string[]): any => {
			let current = value;
			for (const part of pathParts) {
				if (part === "props" && Array.isArray(current)) {
					current = current[3];
				} else if (/^\d+$/.test(part) && Array.isArray(current)) {
					current = current[Number(part)];
				} else if (current && typeof current === "object") {
					current = current[part];
				} else {
					return undefined;
				}
			}
			return current;
		};

		const resolveRscRefs = (value: any, depth = 0, resolving = new Set<string>()): any => {
			if (depth > 80) return value;
			if (typeof value === "string") {
				const refMatch = value.match(/^\$([0-9a-f]+)(?::(.+))?$/i);
				if (!refMatch) return value;

				const [, refKey, refPath] = refMatch;
				const resolvingKey = `${refKey}:${refPath || ""}`;
				if (!(refKey in rscEntries) || resolving.has(resolvingKey)) return value;

				resolving.add(resolvingKey);
				const target = refPath ? getRscPathValue(rscEntries[refKey], refPath.split(":")) : rscEntries[refKey];
				const resolved = target === undefined ? value : resolveRscRefs(target, depth + 1, resolving);
				resolving.delete(resolvingKey);
				return resolved;
			}

			if (Array.isArray(value)) return value.map((item) => resolveRscRefs(item, depth + 1, resolving));
			if (value && typeof value === "object") {
				const resolved: Record<string, any> = {};
				for (const key of Object.keys(value)) {
					resolved[key] = resolveRscRefs(value[key], depth + 1, resolving);
				}
				return resolved;
			}
			return value;
		};

		const counters: Record<string, number> = {};
		const collectCounters = (obj: any) => {
			if (!obj || typeof obj !== "object") return;
			if (!Array.isArray(obj)) {
				const label = typeof obj.tooltipLabel === "string" ? obj.tooltipLabel : typeof obj.content === "string" ? obj.content : null;
				if (label && typeof obj.count === "number") {
					const key = label
						.trim()
						.toLowerCase()
						.replace(/[^a-z0-9]+([a-z0-9])/g, (_match: string, char: string) => char.toUpperCase());
					counters[key] = obj.count;
				}
			}

			const values = Array.isArray(obj) ? obj : Object.values(obj);
			for (const value of values) collectCounters(value);
		};

		for (const entry of Object.values(rscEntries)) collectCounters(entry);

		const finalresult: any = resolveRscRefs(dataResults[0]);
		if (!finalresult?.user) return { data: null };

		// Profile extras now live in separate RSC components rather than the user object.
		const links: any[] = [];
		const projects: any[] = [];
		const seenLinks = new Set<string>();

		const findProjectMeta = (trackId: string): { title: string | null; description: string | null } => {
			let title: string | null = null;
			let description: string | null = null;
			const walk = (node: any) => {
				if (!node || typeof node !== "object") return;
				if (!Array.isArray(node) && node.itemKey === trackId) {
					const scan = (n: any) => {
						if (!n || typeof n !== "object") return;
						if (Array.isArray(n)) {
							for (const item of n) scan(item);
						} else {
							for (const key of Object.keys(n)) {
								if (key === "children" && typeof n.children === "string") {
									const parent = Array.isArray(n) ? null : n;
									if (parent && /line-clamp-2/.test(String(parent.className || ""))) description = parent.children;
									else if (!title && parent && /text-(?:xl|lg|sm)/.test(String(parent.className || ""))) title = parent.children;
								}
								scan(n[key]);
							}
						}
					};
					scan(node);
				}
				const values = Array.isArray(node) ? node : Object.values(node);
				for (const value of values) walk(value);
			};
			for (const entry of Object.values(rscEntries)) walk(entry);
			return { title, description };
		};

		const collectExtras = (obj: any) => {
			if (!obj || typeof obj !== "object") return;
			if (!Array.isArray(obj)) {
				if (obj.trackKind === "link" && typeof obj.href === "string") {
					const label = typeof obj.tooltipContent === "string" ? obj.tooltipContent : typeof obj.ariaLabel === "string" ? obj.ariaLabel : null;
					if (label && !seenLinks.has(obj.href)) {
						seenLinks.add(obj.href);
						links.push({ title: label, url: obj.href });
					}
				}
				if (obj.trackKind === "project" && typeof obj.href === "string") {
					const meta = findProjectMeta(obj.trackId);
					projects.push({
						...(meta.title ? { title: meta.title } : {}),
						...(meta.description ? { description: meta.description } : {}),
						url: obj.href,
					});
				}
			}
			const values = Array.isArray(obj) ? obj : Object.values(obj);
			for (const value of values) collectExtras(value);
		};
		for (const entry of Object.values(rscEntries)) collectExtras(entry);

		let customization: any = null;
		const findCustomization = (obj: any) => {
			if (!obj || typeof obj !== "object" || customization) return;
			if (!Array.isArray(obj) && obj.customization && typeof obj.customization === "object") {
				customization = resolveRscRefs(obj.customization);
				return;
			}
			const values = Array.isArray(obj) ? obj : Object.values(obj);
			for (const value of values) findCustomization(value);
		};
		for (const entry of Object.values(rscEntries)) findCustomization(entry);

		let description: string | null = null;
		let timeZone: string | null = null;
		const widgetConfigs: Array<{
			platform: string;
			type: string;
			identifier: string;
		}> = [];
		const seenWidgets = new Set<string>();
		const nodeText = (n: any): string => {
			if (typeof n === "string") return n;
			if (Array.isArray(n)) return (n[0] === "$" ? n.slice(3) : n).map(nodeText).join("");
			if (n && typeof n === "object" && "children" in n) return nodeText(n.children);
			return "";
		};
		const scanExtras = (o: any) => {
			if (!o || typeof o !== "object") return;
			if (Array.isArray(o)) {
				if (o[0] === "$" && o[1] === "h2" && o[2] === "h2-0" && !description) {
					const text = nodeText(o[3]?.children).trim();
					if (text) description = text;
				}
			} else {
				if (typeof o.timeZone === "string" && !timeZone) timeZone = o.timeZone;
				if (typeof o.platform === "string" && typeof o.type === "string" && typeof o.identifier === "string") {
					const key = `${o.platform}:${o.type}:${o.identifier}`;
					if (!seenWidgets.has(key) && o.platform !== "audio") {
						seenWidgets.add(key);
						widgetConfigs.push({
							platform: o.platform,
							type: o.type,
							identifier: o.identifier,
						});
					}
				}
			}
			const values = Array.isArray(o) ? o : Object.values(o);
			for (const value of values) scanExtras(value);
		};
		for (const entry of Object.values(rscEntries)) scanExtras(entry);

		const apiHeaders = {
			Accept: "application/json, text/plain, */*",
			"Accept-Language": "en-US,en;q=0.9",
			Referer: `https://haunt.gg/${username}`,
			"User-Agent": userAgent,
		};
		const getJson = async (path: string) => {
			try {
				const res: any = await (httpcloakGet as any)(`https://haunt.gg${path}`, { headers: apiHeaders });
				if (Number(res?.statusCode) !== 200) return null;
				const text = await responseText(res);
				return text ? JSON.parse(text) : null;
			} catch {
				return null;
			}
		};

		const data: any = { ...finalresult };
		if (description) data.description = description;
		if (timeZone) data.timeZone = timeZone;
		if (customization) data.customization = customization;
		if (links.length) data.links = links;
		if (projects.length) data.projects = projects;
		if (Object.keys(counters).length) data.counters = counters;

		const widgetResults = await Promise.all(
			widgetConfigs.map(async (cfg) => {
				const route = cfg.platform === "discord" && cfg.type === "presence" ? `discord/presence/${cfg.identifier}` : cfg.platform === "lastfm" && cfg.type === "profile" ? `lastfm/profile/${cfg.identifier}` : cfg.platform === "weather" && cfg.type === "current" ? `weather/current/${cfg.identifier}` : null;
				if (!route) return null;
				const payload = await getJson(`/api/widgets/${route}`);
				return payload ? { ...cfg, data: payload.data ?? payload } : null;
			}),
		);
		const widgets = widgetResults.filter(Boolean);
		if (widgets.length) data.widgets = widgets;

		// Counts the SSR payload doesn't carry come from the public /api/user routes.
		const userId = finalresult?.user?.id;
		if (userId) {
			const [counts, feedback, comments] = await Promise.all([getJson(`/api/user/${userId}/comments/count`), getJson(`/api/user/${userId}/feedback`), getJson(`/api/user/${userId}/comments?limit=5&offset=0`)]);
			if (typeof counts?.count === "number") data.commentsCount = counts.count;
			if (feedback) data.feedback = feedback;
			if (Array.isArray(comments?.items)) data.comments = comments.items;
		}

		return { data };
	} catch (e) {
		console.error(e);
		return null;
	}
}
function formatDiscordApplicationInstallParams(params: any) {
	if (!params || typeof params !== "object") return params;
	const formatted = { ...params };
	if (formatted.permissions !== undefined && formatted.permissions !== null) {
		const resolvedArray = resolvePermissions(formatted.permissions);
		formatted.permissions_resolved = {
			array: resolvedArray,
			string: resolvedArray.join(", "),
		};
	}
	return formatted;
}
function formatDiscordApiError(req: { status: number; statusText: string }, data: any) {
	return { status: req.status, statusText: req.statusText, data };
}
function discordCdnExtension(hash: string) {
	return hash.startsWith("a_") ? "gif" : "png";
}
function formatDiscordUser(user: any) {
	if (!user || typeof user !== "object") return user;
	const formatted = { ...user };

	if (formatted.avatar && formatted.id) {
		formatted.avatar_url = `https://cdn.discordapp.com/avatars/${formatted.id}/${formatted.avatar}.${discordCdnExtension(formatted.avatar)}?size=4096`;
	}
	if (formatted.banner && formatted.id) {
		formatted.banner_url = `https://cdn.discordapp.com/banners/${formatted.id}/${formatted.banner}.${discordCdnExtension(formatted.banner)}?size=4096`;
	}
	if (formatted.public_flags !== undefined) formatted.badges = resolveFlags(formatted.public_flags);
	if (formatted.flags !== undefined) formatted.badges_raw = resolveFlags(formatted.flags);
	if (formatted.id) formatted.created_at = String(getSnowflakeDate(formatted.id));

	return formatted;
}
function formatDiscordGuild(guild: any) {
	if (!guild || typeof guild !== "object") return guild;
	const formatted = { ...guild };

	if (formatted.icon && formatted.id) {
		formatted.icon_url = `https://cdn.discordapp.com/icons/${formatted.id}/${formatted.icon}.${discordCdnExtension(formatted.icon)}?size=4096`;
	}
	if (formatted.banner && formatted.id) {
		formatted.banner_url = `https://cdn.discordapp.com/banners/${formatted.id}/${formatted.banner}.${discordCdnExtension(formatted.banner)}?size=4096`;
	}
	if (formatted.splash && formatted.id) {
		formatted.splash_url = `https://cdn.discordapp.com/splashes/${formatted.id}/${formatted.splash}.${discordCdnExtension(formatted.splash)}?size=4096`;
	}
	if (formatted.discovery_splash && formatted.id) {
		formatted.discovery_splash_url = `https://cdn.discordapp.com/discovery-splashes/${formatted.id}/${formatted.discovery_splash}.${discordCdnExtension(formatted.discovery_splash)}?size=4096`;
	}
	if (formatted.home_header && formatted.id) {
		formatted.home_header_url = `https://cdn.discordapp.com/home-headers/${formatted.id}/${formatted.home_header}.png?size=4096`;
	}
	if (Array.isArray(formatted.emojis)) {
		formatted.emojis = formatted.emojis.map((emoji: any) => ({
			...emoji,
			url: emoji.id ? `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? "gif" : "png"}?size=4096` : null,
			created_at: emoji.id ? String(getSnowflakeDate(emoji.id)) : null,
		}));
	}
	if (Array.isArray(formatted.stickers)) {
		formatted.stickers = formatted.stickers.map((sticker: any) => {
			const ext = sticker.format_type === 4 ? "gif" : sticker.format_type === 3 ? "json" : "png";
			return {
				...sticker,
				url: sticker.id ? `https://cdn.discordapp.com/stickers/${sticker.id}.${ext}?size=4096` : null,
				created_at: sticker.id ? String(getSnowflakeDate(sticker.id)) : null,
			};
		});
	}
	if (formatted.id) formatted.created_at = String(getSnowflakeDate(formatted.id));

	return formatted;
}
function formatDiscordDiscovery(discovery: any) {
	if (!discovery || typeof discovery !== "object") return discovery;
	return {
		...discovery,
		guild: formatDiscordGuild(discovery.guild),
	};
}
function formatDiscordApplication(app: any) {
	if (!app || typeof app !== "object") return app;
	const formatted = { ...app };

	if (formatted.guild_id) {
		const guild = formatted.guild && typeof formatted.guild === "object" ? formatted.guild : {};
		formatted.guild = formatDiscordGuild({
			...guild,
			id: guild.id || formatted.guild_id,
		});
		delete formatted.guild_id;
	} else if (formatted.guild) {
		formatted.guild = formatDiscordGuild(formatted.guild);
	}

	if (formatted.icon) {
		formatted.icon_url = `https://cdn.discordapp.com/app-icons/${formatted.id}/${formatted.icon}.${discordCdnExtension(formatted.icon)}?size=4096`;
	}
	if (formatted.cover_image) {
		formatted.cover_image_url = `https://cdn.discordapp.com/app-icons/${formatted.id}/${formatted.cover_image}.png?size=4096`;
	}
	if (formatted.bot) formatted.bot = formatDiscordUser(formatted.bot);
	if (formatted.owner) formatted.owner = formatDiscordUser(formatted.owner);
	if (formatted.team && typeof formatted.team === "object") {
		formatted.team = {
			...formatted.team,
			...(formatted.team.icon
				? {
						icon_url: `https://cdn.discordapp.com/team-icons/${formatted.team.id}/${formatted.team.icon}.png?size=4096`,
					}
				: {}),
			members: Array.isArray(formatted.team.members)
				? formatted.team.members.map((member: any) => ({
						...member,
						user: formatDiscordUser(member.user),
					}))
				: formatted.team.members,
		};
	}

	const resolvedFlags = resolveApplicationFlags(formatted.flags_new ?? formatted.flags);
	formatted.flags_resolved = {
		array: resolvedFlags,
		string: resolvedFlags.join(", "),
	};

	let applicationFlags = 0n;
	try {
		applicationFlags = BigInt(String(formatted.flags_new ?? formatted.flags ?? 0));
	} catch {}
	formatted.intents = {
		presence: (applicationFlags & ((1n << 12n) | (1n << 13n))) !== 0n,
		server_members: (applicationFlags & ((1n << 14n) | (1n << 15n))) !== 0n,
		message_content: (applicationFlags & ((1n << 18n) | (1n << 19n))) !== 0n,
	};
	formatted.verified_intents = {
		presence: (applicationFlags & (1n << 12n)) !== 0n,
		server_members: (applicationFlags & (1n << 14n)) !== 0n,
		message_content: (applicationFlags & (1n << 18n)) !== 0n,
	};

	if (formatted.install_params) {
		formatted.install_params = formatDiscordApplicationInstallParams(formatted.install_params);
	}

	if (formatted.integration_types_config && typeof formatted.integration_types_config === "object") {
		formatted.integration_types_config = Object.fromEntries(
			Object.entries(formatted.integration_types_config).map(([key, config]: [string, any]) => {
				const typeId = Number(key);
				return [
					key,
					{
						...config,
						type: {
							id: typeId,
							name: DISCORD_APPLICATION_INTEGRATION_TYPES[typeId] || "UNKNOWN",
						},
						oauth2_install_params: formatDiscordApplicationInstallParams(config?.oauth2_install_params),
					},
				];
			}),
		);
	}

	formatted.created_at = formatted.id ? String(getSnowflakeDate(formatted.id)) : null;
	if (formatted.bot?.id) formatted.bot.created_at = String(getSnowflakeDate(formatted.bot.id));

	return formatted;
}
function resolvePermissions(permissions: string | bigint | null | undefined): string[] {
	if (!permissions) return [];
	const p = typeof permissions === "string" ? BigInt(permissions) : permissions;
	const resolved: string[] = [];

	if ((p & DISCORD_PERMISSIONS["Administrator"]!) === DISCORD_PERMISSIONS["Administrator"]!) {
		return ["Administrator"];
	}

	for (const [name, bit] of Object.entries(DISCORD_PERMISSIONS)) {
		if ((p & bit) === bit) {
			resolved.push(name);
		}
	}
	return resolved;
}
function getMemberPermissions(
	member: any,
	rolesData: any[],
	guildData: any,
	guildId: string,
): {
	permissions: string;
	permissions_resolved: { array: string[]; string: string };
} {
	const ownerId = guildData?.owner_id;
	const everyoneRole = rolesData.find((r: any) => r.id === guildId);
	let permissions = BigInt(everyoneRole?.permissions || "0");

	const userId = member.user?.id || member.id;

	if (userId === ownerId) {
		permissions = 0x7fffffffffffffn;
	} else if (member.roles) {
		for (const roleId of member.roles) {
			const role = rolesData.find((r: any) => r.id === roleId);
			if (role) {
				permissions |= BigInt(role.permissions);
			}
		}
		if ((permissions & DISCORD_PERMISSIONS["Administrator"]!) === DISCORD_PERMISSIONS["Administrator"]!) {
			permissions = 0x7fffffffffffffn;
		}
	}

	const resolvedArray = resolvePermissions(permissions);
	return {
		permissions: permissions.toString(),
		permissions_resolved: {
			array: resolvedArray,
			string: resolvedArray.join(", "),
		},
	};
}
const getSnowflakeDate = (id: string) => {
	try {
		return Math.floor(Number((BigInt(id) >> 22n) + 1420070400000n) / 1000);
	} catch {
		return null;
	}
};
async function discordListCache(token: string, url: string, headers: any): Promise<DiscordListCacheValue> {
	const key = `${token}:${url}`;
	const now = Date.now();
	const cached = discordObj[key];

	if (cached) {
		if (cached.expiresAt > now) return cached.value;
		delete discordObj[key];
	}

	const activeFetch = discordListCacheFetches[key];
	if (activeFetch) return await activeFetch;

	const fetchCache = (async (): Promise<DiscordListCacheValue> => {
		const req = await discordFetch(url, { headers });
		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		const value = { status: req.status, statusText: req.statusText, data };
		if (req.status === 200) {
			discordObj[key] = {
				expiresAt: Date.now() + DISCORD_LIST_CACHE_TTL,
				value,
			};
		}

		return value;
	})();

	discordListCacheFetches[key] = fetchCache;

	try {
		return await fetchCache;
	} finally {
		delete discordListCacheFetches[key];
	}
}
function discordListMembersCacheKey(token: string, guildId: string) {
	return `${token}:guild:${guildId}:members:all`;
}
function getDiscordListMembersCache(token: string, guildId: string): any[] | null {
	const key = discordListMembersCacheKey(token, guildId);
	const cached = discordObj[key];

	if (!cached) return null;
	if (cached.expiresAt <= Date.now()) {
		delete discordObj[key];
		return null;
	}

	return Array.isArray(cached.value.data) ? cached.value.data : null;
}
function getDiscordListMembersPartialCache(token: string, guildId: string): any[] | null {
	const key = discordListMembersCacheKey(token, guildId);
	const cached = discordListMemberPartialObj[key];

	if (!cached) return null;
	if (cached.expiresAt <= Date.now()) {
		delete discordListMemberPartialObj[key];
		return null;
	}

	return Array.isArray(cached.value.data) ? cached.value.data : null;
}
async function discordListMembersCache(token: string, guildId: string, headers: any) {
	const cacheKey = discordListMembersCacheKey(token, guildId);
	if (getDiscordListMembersCache(token, guildId)) return;

	let data: any[] = [];
	let lastMemberId: string | null = null;

	while (true) {
		let urlMembers = `https://discord.com/api/v10/guilds/${guildId}/members?limit=1000`;
		if (lastMemberId) urlMembers += `&after=${lastMemberId}`;

		const req = await discordListCache(token, urlMembers, headers);
		if (req.status !== 200 || !Array.isArray(req.data)) return;

		const batch = req.data;
		data.push(...batch);
		discordListMemberPartialObj[cacheKey] = {
			expiresAt: Date.now() + DISCORD_LIST_CACHE_TTL,
			value: { status: 200, statusText: "OK", data },
		};

		if (batch.length < 1000) break;

		lastMemberId = batch[batch.length - 1].user?.id;
		if (!lastMemberId) return;
	}

	discordObj[cacheKey] = {
		expiresAt: Date.now() + DISCORD_LIST_CACHE_TTL,
		value: { status: 200, statusText: "OK", data },
	};
	delete discordListMemberPartialObj[cacheKey];
}
function discordListMembersCacheLater(token: string, guildId: string, headers: any) {
	const cacheKey = discordListMembersCacheKey(token, guildId);
	if (getDiscordListMembersCache(token, guildId) || discordListMemberFetches[cacheKey]) return;

	discordListMemberFetches[cacheKey] = discordListMembersCache(token, guildId, headers)
		.catch(() => {})
		.finally(() => {
			delete discordListMemberFetches[cacheKey];
		});
}
async function ensureDiscordListMembersCache(token: string, guildId: string, headers: any): Promise<any[] | null> {
	const cacheKey = discordListMembersCacheKey(token, guildId);
	const cached = getDiscordListMembersCache(token, guildId);
	if (cached) return cached;

	if (!discordListMemberFetches[cacheKey]) {
		discordListMembersCacheLater(token, guildId, headers);
	}

	await discordListMemberFetches[cacheKey];
	return getDiscordListMembersCache(token, guildId);
}
export const DiscordInfoMember = async (token: string, userId: string, guildId?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!userId) return { error: "Missing userId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const url = guildId ? `https://discord.com/api/v10/guilds/${guildId}/members/${userId}` : `https://discord.com/api/v10/users/${userId}`;

		const urlRoles = guildId ? `https://discord.com/api/v10/guilds/${guildId}/roles` : null;
		const urlGuild = guildId ? `https://discord.com/api/v10/guilds/${guildId}` : null;

		const urlDMs = `https://discord.com/api/v10/users/@me/channels`;

		const [req, rolesReq, guildReq, dmReq] = await Promise.all([
			discordFetch(url, { headers }),
			urlRoles ? discordFetch(urlRoles, { headers }) : Promise.resolve(null),
			urlGuild ? discordFetch(urlGuild, { headers }) : Promise.resolve(null),
			discordFetch(urlDMs, {
				method: "POST",
				headers,
				body: JSON.stringify({ recipient_id: userId }),
			}),
		]);

		let data: any = null;
		let rolesData: any = [];
		let guildData: any = null;
		let dmData: any = null;

		try {
			data = await req.json();
		} catch {}
		try {
			if (rolesReq && rolesReq.status === 200) rolesData = await rolesReq.json();
		} catch {}
		try {
			if (guildReq && guildReq.status === 200) guildData = await guildReq.json();
		} catch {}
		try {
			if (dmReq && dmReq.status === 200) dmData = await dmReq.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		const userData = guildId ? data.user : data;

		const flagsBadges = resolveFlags(userData?.flags);
		const publicFlagsBadges = resolveFlags(userData?.public_flags);

		const avatarUrl = userData?.avatar ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.${userData.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
		const bannerUrl = userData?.banner ? `https://cdn.discordapp.com/banners/${userData.id}/${userData.banner}.${userData.banner.startsWith("a_") ? "gif" : "png"}?size=4096` : null;

		const guildAvatarUrl = guildId && data.avatar ? `https://cdn.discordapp.com/guilds/${guildId}/users/${userId}/avatars/${data.avatar}.${data.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;

		const perms = guildId ? getMemberPermissions(data, rolesData, guildData, guildId) : {};

		const result: any = {
			_warning: "Using this endpoint can put your discord bot rate-limits faster",
			dmChannelId: dmData?.id || null,
			...data,
			...perms,
			avatar_url: guildAvatarUrl || avatarUrl,
			banner_url: bannerUrl,
			badges: publicFlagsBadges,
			badges_raw: flagsBadges,
			joined_at: data.joined_at ? String(Math.floor(new Date(data.joined_at).getTime() / 1000)) : null,
			premium_since: data.premium_since ? String(Math.floor(new Date(data.premium_since).getTime() / 1000)) : null,
			created_at: userData?.id ? String(getSnowflakeDate(userData.id)) : null,
		};

		return { data: result };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
function releaseDiscordPresenceClient(token: string, entry: DiscordPresenceClientEntry) {
	entry.active = Math.max(0, entry.active - 1);
	if (entry.active > 0) return;
	if (discordPresenceClients.get(token) !== entry) return;
	if (entry.timer) clearTimeout(entry.timer);
	entry.timer = setTimeout(async () => {
		entry.timer = null;
		if (entry.active > 0) return;
		if (discordPresenceClients.get(token) === entry) discordPresenceClients.delete(token);
		try {
			await entry.client.destroy();
		} catch {}
	}, DISCORD_PRESENCE_IDLE_MS);
	entry.timer.unref?.();
}
async function acquireDiscordPresenceClient(token: string): Promise<DiscordPresenceClientEntry> {
	for (let attempt = 0; attempt < 2; attempt++) {
		const existing = discordPresenceClients.get(token);
		if (existing) {
			if (existing.timer) {
				clearTimeout(existing.timer);
				existing.timer = null;
			}
			try {
				await existing.ready;
				if (existing.client && !existing.client.destroyed && existing.client.isReady?.()) {
					existing.active++;
					return existing;
				}
			} catch {}
			if (discordPresenceClients.get(token) === existing) discordPresenceClients.delete(token);
			try {
				await existing.client?.destroy?.();
			} catch {}
			continue;
		}

		const { Client, GatewayIntentBits } = await import("discord.js");
		if (discordPresenceClients.has(token)) continue;

		const client = new Client({
			intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildPresences],
			presence: { status: "invisible" },
		});
		client.on("error", () => {});

		let loginDone = false;
		let readyTimeout: ReturnType<typeof setTimeout> | undefined;
		const readyEvent = new Promise<void>((resolve, reject) => {
			readyTimeout = setTimeout(() => {
				if (loginDone) return;
				reject(new Error("Timed out waiting for Discord ready"));
			}, 20_000);
			client.once("clientReady", () => {
				loginDone = true;
				clearTimeout(readyTimeout);
				resolve();
			});
			client.once("error", (err: any) => {
				if (loginDone) return;
				clearTimeout(readyTimeout);
				reject(err);
			});
		});

		const entry: DiscordPresenceClientEntry = {
			client,
			ready: null as any,
			active: 0,
			timer: null,
		};
		entry.ready = (async () => {
			try {
				await client.login(token);
				await readyEvent;
			} catch (err) {
				clearTimeout(readyTimeout);
				if (discordPresenceClients.get(token) === entry) discordPresenceClients.delete(token);
				try {
					await client.destroy();
				} catch {}
				throw err;
			}
		})();
		entry.ready.catch(() => {});
		discordPresenceClients.set(token, entry);

		try {
			await entry.ready;
			if (!client.isReady?.() || (client as any).destroyed) throw new Error("Discord client is not ready");
			entry.active++;
			return entry;
		} catch (err) {
			if (discordPresenceClients.get(token) === entry) discordPresenceClients.delete(token);
			try {
				await client.destroy();
			} catch {}
			throw err;
		}
	}
	throw new Error("Failed to connect Discord presence client");
}
export const DiscordInfoMemberPresence = async (token: string, userId: string, guildId: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!userId) return { error: "Missing userId" };
	if (!guildId) return { error: "Missing guildId" };

	let entry: DiscordPresenceClientEntry | null = null;
	try {
		entry = await acquireDiscordPresenceClient(token);
		const client = entry.client;

		const guild = client.guilds.cache.get(guildId);
		if (!guild) return { data: null, error: { status: 404, message: "Unknown Guild" } };

		let member: any;
		try {
			member = await guild.members.fetch({ user: userId, withPresences: true, time: 10_000 });
		} catch (err: any) {
			const message = String(err?.message || err || "").replaceAll(token, "[token]");
			if (/disallowed intents|4014/i.test(message)) return { error: "Guild presences intent is not enabled for this bot" };
			return { data: null, error: { status: 404, message: "Unknown Member" } };
		}
		if (!member) return { data: null, error: { status: 404, message: "Unknown Member" } };

		const presence = member.presence ?? guild.presences.cache.get(userId) ?? null;
		if (!presence) {
			return {
				data: {
					user: typeof member.user?.toJSON === "function" ? member.user.toJSON() : { id: userId },
					guild_id: guild.id,
					status: "offline",
					activities: [],
					client_status: {},
				},
			};
		}

		const activities = (presence.activities || []).map((activity: any) => {
			const raw: any = { name: activity.name, type: activity.type, created_at: activity.createdTimestamp };
			if (activity.url != null) raw.url = activity.url;
			if (activity.details != null) raw.details = activity.details;
			if (activity.state != null) raw.state = activity.state;
			if (activity.applicationId != null) raw.application_id = activity.applicationId;
			if (activity.timestamps) {
				const timestamps: any = {};
				if (activity.timestamps.start) timestamps.start = activity.timestamps.start.getTime();
				if (activity.timestamps.end) timestamps.end = activity.timestamps.end.getTime();
				raw.timestamps = timestamps;
			}
			if (activity.party) raw.party = activity.party;
			if (activity.assets) {
				const assets: any = {};
				if (activity.assets.largeImage != null) assets.large_image = activity.assets.largeImage;
				if (activity.assets.largeText != null) assets.large_text = activity.assets.largeText;
				if (activity.assets.smallImage != null) assets.small_image = activity.assets.smallImage;
				if (activity.assets.smallText != null) assets.small_text = activity.assets.smallText;
				raw.assets = assets;
			}
			if (activity.flags?.bitfield != null) raw.flags = Number(activity.flags.bitfield);
			if (activity.emoji) {
				raw.emoji = {
					name: activity.emoji.name,
					...(activity.emoji.id ? { id: activity.emoji.id } : {}),
					...(activity.emoji.animated ? { animated: true } : {}),
				};
			}
			if (activity.buttons?.length) raw.buttons = activity.buttons;
			return raw;
		});

		return {
			data: {
				user: typeof member.user?.toJSON === "function" ? member.user.toJSON() : { id: userId },
				guild_id: guild.id,
				status: presence.status,
				activities,
				client_status: presence.clientStatus ?? {},
			},
		};
	} catch (e: any) {
		const message = String(e?.message || e || "Something just happened").replaceAll(token, "[token]");
		if (/disallowed intents|4014/i.test(message)) return { error: "Guild presences intent is not enabled for this bot" };
		return { error: message };
	} finally {
		if (entry) releaseDiscordPresenceClient(token, entry);
	}
};
export const DiscordInfoApp = async (token: string | null, botId: string) => {
	if (!botId) return { error: "Missing botId" };

	const headers: any = {
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};
	if (token) headers["Authorization"] = `Bot ${token}`;

	try {
		const url = `https://discord.com/api/v10/applications/${botId}/rpc?with_guild_counts=true`;
		const req = await discordFetch(url, { headers });
		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		const urlDirectory = `https://discord.com/api/v10/application-directory-static/applications/${botId}`;
		const urlSimilar = `https://discord.com/api/v10/application-directory-static/applications/${botId}/similar`;
		const urlStoreLayout = `https://discord.com/api/v10/applications/${botId}/store-layout`;
		const [directoryReq, similarReq, storeLayoutReq] = await Promise.all([discordFetch(urlDirectory, { headers }), discordFetch(urlSimilar, { headers }), discordFetch(urlStoreLayout, { headers })]);

		let directoryData: any = null;
		let similarData: any = null;
		let storeLayoutData: any = null;
		try {
			directoryData = await directoryReq.json();
		} catch {}
		try {
			similarData = await similarReq.json();
		} catch {}
		try {
			storeLayoutData = await storeLayoutReq.json();
		} catch {}

		data = formatDiscordApplication(data);
		const directory = directoryReq.status === 200 ? formatDiscordApplication(directoryData) : null;
		const guildId = data.guild?.id || directory?.guild?.id;

		if (guildId) {
			const urlGuildPreview = `https://discord.com/api/v10/guilds/${guildId}/preview`;
			const urlGuildDirectory = `https://discord.com/api/v10/discovery/${guildId}`;
			const urlGuildRichContent = `https://discord.com/api/guilds/${guildId}/widget.json`;
			const urlGuildIndex = `https://discord.com/api/v10/index/servers/${guildId}`;
			const [guildPreviewReq, guildDirectoryReq, guildRichContentReq, guildIndexReq] = await Promise.all([discordFetch(urlGuildPreview, { headers }), discordFetch(urlGuildDirectory, { headers }), discordFetch(urlGuildRichContent, { headers }), discordFetch(urlGuildIndex, { headers })]);

			let guildPreviewData: any = null;
			let guildDirectoryData: any = null;
			let guildRichContentData: any = null;
			let guildIndexData: any = null;
			try {
				guildPreviewData = await guildPreviewReq.json();
			} catch {}
			try {
				guildDirectoryData = await guildDirectoryReq.json();
			} catch {}
			try {
				guildRichContentData = await guildRichContentReq.json();
			} catch {}
			try {
				guildIndexData = await guildIndexReq.json();
			} catch {}

			data.guild = {
				id: guildId,
				preview:
					guildPreviewReq.status === 200
						? formatDiscordGuild(guildPreviewData)
						: {
								error: formatDiscordApiError(guildPreviewReq, guildPreviewData),
							},
				directory:
					guildDirectoryReq.status === 200
						? formatDiscordDiscovery(guildDirectoryData)
						: {
								error: formatDiscordApiError(guildDirectoryReq, guildDirectoryData),
							},
				discovery:
					guildIndexReq.status === 200
						? {
								...(guildIndexData?.data?.guild && typeof guildIndexData.data.guild === "object" ? formatDiscordGuild(guildIndexData.data.guild) : {}),
								seo: guildIndexData?.seo ?? null,
							}
						: {
								error: formatDiscordApiError(guildIndexReq, guildIndexData),
							},
				richContent:
					guildRichContentReq.status === 200
						? guildRichContentData
						: {
								error: formatDiscordApiError(guildRichContentReq, guildRichContentData),
							},
				directory_alt: directory?.guild ? formatDiscordGuild(directory.guild) : {},
			};
		}

		if (directory) {
			const { guild, ...directoryWithoutGuild } = directory;
			data.directory = directoryWithoutGuild;
		} else
			data.directory = {
				error: formatDiscordApiError(directoryReq, directoryData),
			};

		if (similarReq.status === 200 && similarData) {
			data.similar = Array.isArray(similarData.applications) ? similarData.applications.map(formatDiscordApplication) : similarData.applications;
		} else {
			data.similar = { error: formatDiscordApiError(similarReq, similarData) };
		}

		if (storeLayoutReq.status === 200 && storeLayoutData) data.store_layout = storeLayoutData;
		else
			data.store_layout = {
				error: formatDiscordApiError(storeLayoutReq, storeLayoutData),
			};

		const countSources = [data, directory].filter(Boolean);
		const firstCount = (key: string) => countSources.find((source) => source[key] !== undefined && source[key] !== null)?.[key];
		data.serverCount = firstCount("approximate_guild_count") ?? directory?.directory_entry?.guild_count ?? 0;

		return {
			_warning: "Using this endpoint with token can put your discord bot rate-limits faster",
			data,
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoClient = async (token: string | null) => {
	if (!token) return { error: "Missing token" };

	const headers: any = {
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
		Authorization: `Bot ${token}`,
	};

	try {
		const validateReq = await discordFetch("https://discord.com/api/v10/users/@me/channels", { headers });
		if (validateReq.status !== 200) {
			const errData = await validateReq.json().catch(() => null);
			return {
				data: null,
				error: errData || {
					status: validateReq.status,
					statusText: validateReq.statusText,
				},
			};
		}

		const [req2, req3, req4] = await Promise.all([
			DiscordInfoApp(token, atob(token.split(".")[0])),
			discordFetch("https://discord.com/api/v10/oauth2/applications/@me", {
				headers,
			}),
			discordFetch("https://discord.com/api/v10/users/@me/guilds", { headers }),
		]);
		const [dmChannels, data2, data3, guilds] = [await validateReq.json(), await req2, await req3.json(), await req4.json()];
		const resolvedGuilds = (Array.isArray(guilds) ? guilds : []).map((g: any) => {
			const formatted = formatDiscordGuild(g);
			formatted.permissions_resolved = g.permissions ? resolvePermissions(g.permissions) : [];
			return formatted;
		});
		return {
			_warning: "Using this endpoint can put your discord bot rate-limits faster",
			data: {
				dmChannels,
				oauth2: data3,
				public_client: data2.data,
				guilds: resolvedGuilds,
			},
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordListMember = async (token: string, guildId: string, limit: number = 10, type: string = "all", permission: string = "all") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const types = type.split(",").map((t) => t.trim());
		const isBannedRequested = types.includes("banned");
		const isSpecial = types.some((t) => ["oldest", "newest", "no_role", "has_role"].includes(t));

		const targetLimit = isSpecial ? Math.max(1000, limit) : limit === -1 ? 1000 : limit;

		const urlRoles = `https://discord.com/api/v10/guilds/${guildId}/roles`;
		const urlGuild = `https://discord.com/api/v10/guilds/${guildId}`;
		const [rolesReq, guildReq] = await Promise.all([discordListCache(token, urlRoles, headers), discordListCache(token, urlGuild, headers)]);

		let rolesData: any = [];
		let guildData: any = null;
		if (rolesReq.status === 200) rolesData = rolesReq.data;
		if (guildReq.status === 200) guildData = guildReq.data;

		const memberCacheKey = discordListMembersCacheKey(token, guildId);
		let memberCacheBuilding = !!discordListMemberFetches[memberCacheKey];
		let cachedMembers = isBannedRequested && types.length === 1 ? null : getDiscordListMembersCache(token, guildId);
		if (!cachedMembers && !(isBannedRequested && types.length === 1)) {
			const partialMembers = getDiscordListMembersPartialCache(token, guildId);
			if (partialMembers && (isSpecial || partialMembers.length >= targetLimit)) {
				cachedMembers = partialMembers;
			}

			if (!cachedMembers && !memberCacheBuilding) {
				discordListMembersCacheLater(token, guildId, headers);
				memberCacheBuilding = !!discordListMemberFetches[memberCacheKey];
			}
		}

		let data: any[] = [];
		let cachedMembersCount = cachedMembers?.length ?? 0;
		if (cachedMembers) {
			data = isSpecial ? cachedMembers.slice() : cachedMembers.slice(0, targetLimit);
		} else {
			let lastMemberId: string | null = null;
			let membersFetchRemaining = isBannedRequested && types.length === 1 ? 0 : targetLimit;

			while (membersFetchRemaining > 0) {
				const currentFetchLimit = Math.min(membersFetchRemaining, 1000);
				const fetchLimit = memberCacheBuilding && !lastMemberId && currentFetchLimit < 1000 ? 1000 : currentFetchLimit;
				let urlMembers = `https://discord.com/api/v10/guilds/${guildId}/members?limit=${fetchLimit}`;
				if (lastMemberId) urlMembers += `&after=${lastMemberId}`;

				const req = await discordListCache(token, urlMembers, headers);
				if (req.status !== 200) break;

				const batch = req.data;
				if (!Array.isArray(batch) || batch.length === 0) break;
				const usedBatch = batch.slice(0, currentFetchLimit);

				data.push(...usedBatch);
				lastMemberId = batch[batch.length - 1].user?.id;
				membersFetchRemaining -= usedBatch.length;
				if (batch.length < fetchLimit || usedBatch.length < currentFetchLimit) break;
			}
			cachedMembersCount = data.length;
		}

		let bansData: any[] = [];
		if (isBannedRequested) {
			let lastBanId: string | null = null;
			let bansFetchRemaining = targetLimit;

			while (bansFetchRemaining > 0) {
				const currentFetchLimit = Math.min(bansFetchRemaining, 1000);
				let urlBans = `https://discord.com/api/v10/guilds/${guildId}/bans?limit=${currentFetchLimit}`;
				if (lastBanId) urlBans += `&after=${lastBanId}`;

				const req = await discordListCache(token, urlBans, headers);
				if (req.status !== 200) break;

				const batch = req.data;
				if (!Array.isArray(batch) || batch.length === 0) break;

				bansData.push(...batch);
				lastBanId = batch[batch.length - 1].user?.id;
				bansFetchRemaining -= batch.length;
				if (batch.length < currentFetchLimit) break;
			}
		}

		if (data.length === 0 && bansData.length === 0 && !isBannedRequested) {
			return {
				data: null,
				error: { message: "Failed to fetch members or bans" },
			};
		}

		const mappedBans = bansData.map((ban: any) => ({
			...ban.user,
			roles: [],
			joined_at: null,
			premium_since: null,
			is_banned: true,
			ban_reason: ban.reason,
			created_at: ban.user?.id ? String(getSnowflakeDate(ban.user.id)) : null,
		}));

		if (types.length === 1 && types[0] === "banned") {
			data = mappedBans;
		} else if (isBannedRequested) {
			data = [...data, ...mappedBans];
		}

		if (Array.isArray(data)) {
			data = data.map((member: any, index: number) => {
				const perms = member.is_banned ? { permissions: "0" } : getMemberPermissions(member, rolesData, guildData, guildId);
				return {
					...member,
					position: index + 1,
					...perms,
					joined_at: member.joined_at ? String(Math.floor(new Date(member.joined_at).getTime() / 1000)) : null,
					premium_since: member.premium_since ? String(Math.floor(new Date(member.premium_since).getTime() / 1000)) : null,
					created_at: member.user?.id ? String(getSnowflakeDate(member.user.id)) : null,
				};
			});

			if (permission !== "all") {
				const requestedPerms = permission.split(",").map((p) => p.trim().toLowerCase());
				const permBits = requestedPerms.map((p) => PERMISSION_KEYS[p]).filter((b) => b !== undefined) as bigint[];

				if (permBits.length > 0) {
					data = data.filter((member: any) => {
						const memberPerms = BigInt(member.permissions);

						if ((memberPerms & DISCORD_PERMISSIONS["Administrator"]!) === DISCORD_PERMISSIONS["Administrator"]!) return true;

						return permBits.every((bit) => (memberPerms & bit) === bit);
					});
				}
			}

			const botsCount = data.filter((member: any) => member.user?.bot || member.bot).length;
			const usersCount = data.filter((member: any) => !member.user?.bot && !member.bot).length;

			for (const t of types) {
				if (t === "user") {
					data = data.filter((member: any) => !member.user?.bot && !member.bot);
				} else if (t === "bot") {
					data = data.filter((member: any) => member.user?.bot || member.bot);
				} else if (t === "no_role") {
					data = data.filter((member: any) => !member.roles || member.roles.length === 0);
				} else if (t === "has_role") {
					data = data.filter((member: any) => member.roles && member.roles.length > 0);
				} else if (t === "oldest") {
					data.sort((a: any, b: any) => Number(a.joined_at || 0) - Number(b.joined_at || 0));
				} else if (t === "newest") {
					data.sort((a: any, b: any) => Number(b.joined_at || 0) - Number(a.joined_at || 0));
				}
			}

			if (isSpecial) {
				data = data.slice(0, limit);
			}

			return {
				_warning: "Using this endpoint can put your discord bot rate-limits faster",
				botsCount,
				usersCount,
				cachedMembersCount,
				limit: limit,
				data,
				membersData: data.map((member: any) => member?.user?.id || member?.id).filter(Boolean),
			};
		}

		return {
			cachedMembersCount,
			data,
			membersData: Array.isArray(data) ? (data as any[]).map((member: any) => member?.user?.id || member?.id).filter(Boolean) : [],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordListMemberRole = async (token: string, guildId: string, roleId: string, type: string = "all", permission: string = "all") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };
	if (!roleId) return { error: "Missing roleId" };

	const roleIds = roleId
		.split(",")
		.map((id) => id.trim())
		.filter(Boolean);
	if (roleIds.length === 0) return { error: "Missing roleId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const urlRoles = `https://discord.com/api/v10/guilds/${guildId}/roles`;
		const urlGuild = `https://discord.com/api/v10/guilds/${guildId}`;
		const cachedMembers = await ensureDiscordListMembersCache(token, guildId, headers);

		const [rolesReq, guildReq] = await Promise.all([discordListCache(token, urlRoles, headers), discordListCache(token, urlGuild, headers)]);

		let rolesData: any = [];
		let guildData: any = null;
		if (rolesReq.status === 200) rolesData = rolesReq.data;
		if (guildReq.status === 200) guildData = guildReq.data;

		if (!cachedMembers) {
			return {
				data: null,
				error: { message: "Failed to fetch members" },
			};
		}

		const altData = Array.isArray(rolesData)
			? roleIds
					.map((id) => rolesData.find((role: any) => role.id === id))
					.filter(Boolean)
					.map((role: any) => {
						const members = cachedMembers
							.filter((member: any) => Array.isArray(member.roles) && member.roles.includes(role.id))
							.map((member: any) => member.user?.id)
							.filter(Boolean);
						const resolvedArray = resolvePermissions(role.permissions);

						return {
							...role,
							membersCount: members.length,
							members,
							permissions_resolved: {
								array: resolvedArray,
								string: resolvedArray.join(", "),
							},
							created_at: role.id ? String(getSnowflakeDate(role.id)) : null,
						};
					})
			: [];

		const cachedMembersCount = cachedMembers.length;
		const types = type.split(",").map((t) => t.trim());
		let data = cachedMembers.map((member: any, index: number) => ({ ...member, position: index + 1 })).filter((member: any) => Array.isArray(member.roles) && roleIds.some((id) => member.roles.includes(id)));

		data = data.map((member: any) => {
			const perms = getMemberPermissions(member, rolesData, guildData, guildId);
			return {
				...member,
				...perms,
				joined_at: member.joined_at ? String(Math.floor(new Date(member.joined_at).getTime() / 1000)) : null,
				premium_since: member.premium_since ? String(Math.floor(new Date(member.premium_since).getTime() / 1000)) : null,
				created_at: member.user?.id ? String(getSnowflakeDate(member.user.id)) : null,
			};
		});

		if (permission !== "all") {
			const requestedPerms = permission.split(",").map((p) => p.trim().toLowerCase());
			const permBits = requestedPerms.map((p) => PERMISSION_KEYS[p]).filter((b) => b !== undefined) as bigint[];

			if (permBits.length > 0) {
				data = data.filter((member: any) => {
					const memberPerms = BigInt(member.permissions);
					if ((memberPerms & DISCORD_PERMISSIONS["Administrator"]!) === DISCORD_PERMISSIONS["Administrator"]!) return true;
					return permBits.every((bit) => (memberPerms & bit) === bit);
				});
			}
		}

		const botsCount = data.filter((member: any) => member.user?.bot || member.bot).length;
		const usersCount = data.filter((member: any) => !member.user?.bot && !member.bot).length;

		for (const t of types) {
			if (t === "user") {
				data = data.filter((member: any) => !member.user?.bot && !member.bot);
			} else if (t === "bot") {
				data = data.filter((member: any) => member.user?.bot || member.bot);
			} else if (t === "oldest") {
				data.sort((a: any, b: any) => Number(a.joined_at || 0) - Number(b.joined_at || 0));
			} else if (t === "newest") {
				data.sort((a: any, b: any) => Number(b.joined_at || 0) - Number(a.joined_at || 0));
			} else if (t === "oldest_position") {
				data.sort((a: any, b: any) => Number(a.position || 0) - Number(b.position || 0));
			} else if (t === "newest_position") {
				data.sort((a: any, b: any) => Number(b.position || 0) - Number(a.position || 0));
			}
		}

		return {
			botsCount,
			usersCount,
			membersCount: data.length,
			cachedMembersCount,
			data,
			membersData: data.map((member: any) => member?.user?.id || member?.id).filter(Boolean),
			altData,
			rolesData: Array.isArray(altData) ? altData.map((role: any) => role?.id).filter(Boolean) : [],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordListRole = async (token: string, guildId: string, limit: number = 10, type: string = "all", permission: string = "all") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const urlRoles = `https://discord.com/api/v10/guilds/${guildId}/roles`;
		const urlMembers = `https://discord.com/api/v10/guilds/${guildId}/members?limit=1000`;
		const memberCacheKey = discordListMembersCacheKey(token, guildId);
		let memberCacheBuilding = !!discordListMemberFetches[memberCacheKey];
		let cachedMembers = getDiscordListMembersCache(token, guildId);
		if (!cachedMembers) {
			cachedMembers = getDiscordListMembersPartialCache(token, guildId);
			if (!cachedMembers && !memberCacheBuilding) {
				discordListMembersCacheLater(token, guildId, headers);
				memberCacheBuilding = !!discordListMemberFetches[memberCacheKey];
			}
		}

		const membersReqPromise: Promise<DiscordListCacheValue> = cachedMembers ? Promise.resolve({ status: 200, statusText: "OK", data: cachedMembers }) : discordListCache(token, urlMembers, headers);

		const [rolesReq, membersReq] = await Promise.all([discordListCache(token, urlRoles, headers), membersReqPromise]);

		let rolesData: any = [];
		let membersData: any = [];

		if (rolesReq.status === 200) rolesData = rolesReq.data;
		if (membersReq.status === 200) membersData = membersReq.data;
		const cachedRolesCount = Array.isArray(rolesData) ? rolesData.length : 0;

		if (rolesReq.status !== 200) {
			return {
				data: null,
				error: rolesData || {
					status: rolesReq.status,
					statusText: rolesReq.statusText,
				},
			};
		}

		if (Array.isArray(rolesData)) {
			const totalRoles = rolesData.length;

			rolesData = rolesData.map((role: any) => {
				const members = membersData.filter((m: any) => m.roles.includes(role.id)).map((m: any) => m.user?.id);

				return {
					...role,
					membersCount: members.length,
					members,
					created_at: role.id ? String(getSnowflakeDate(role.id)) : null,
				};
			});

			if (permission !== "all") {
				const requestedPerms = permission.split(",").map((p) => p.trim().toLowerCase());
				const permBits = requestedPerms.map((p) => PERMISSION_KEYS[p]).filter((b) => b !== undefined) as bigint[];

				if (permBits.length > 0) {
					rolesData = rolesData.filter((role: any) => {
						const rolePerms = BigInt(role.permissions);
						if ((rolePerms & DISCORD_PERMISSIONS["Administrator"]!) === DISCORD_PERMISSIONS["Administrator"]!) return true;
						return permBits.every((bit) => (rolePerms & bit) === bit);
					});
				}
			}

			const types = type.split(",").map((t) => t.trim());
			for (const t of types) {
				if (t === "oldest") {
					rolesData.sort((a: any, b: any) => Number(a.created_at || 0) - Number(b.created_at || 0));
				} else if (t === "newest") {
					rolesData.sort((a: any, b: any) => Number(b.created_at || 0) - Number(a.created_at || 0));
				}
			}

			rolesData = rolesData.map((role: any) => {
				const resolvedArray = resolvePermissions(role.permissions);
				return {
					...role,
					permissions_resolved: {
						array: resolvedArray,
						string: resolvedArray.join(", "),
					},
					created_at: role.id ? String(getSnowflakeDate(role.id)) : null,
				};
			});

			rolesData = rolesData.slice(0, limit);

			return {
				_warning: "Using this endpoint can put your discord bot rate-limits faster",
				rolesCount: totalRoles,
				cachedRolesCount,
				limit: limit,
				data: rolesData,
				rolesData: rolesData.map((role: any) => role?.id).filter(Boolean),
			};
		}

		return {
			cachedRolesCount,
			data: rolesData,
			rolesData: Array.isArray(rolesData) ? rolesData.map((role: any) => role?.id).filter(Boolean) : [],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordListChannel = async (token: string, guildId: string, limit: number = 10, type: string = "all") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const urlChannels = `https://discord.com/api/v10/guilds/${guildId}/channels`;
		const urlThreads = `https://discord.com/api/v10/guilds/${guildId}/threads/active`;

		const [reqChannels, reqThreads] = await Promise.all([discordFetch(urlChannels, { headers }), discordFetch(urlThreads, { headers })]);

		let channelsData: any = [];
		let threadsData: any = { threads: [] };

		if (reqChannels.status === 200) {
			try {
				channelsData = await reqChannels.json();
			} catch {}
		}
		if (reqThreads.status === 200) {
			try {
				threadsData = await reqThreads.json();
			} catch {}
		}

		let data = [...(Array.isArray(channelsData) ? channelsData : []), ...(Array.isArray(threadsData.threads) ? threadsData.threads : [])];

		if (data.length === 0 && reqChannels.status !== 200) {
			return {
				data: null,
				error: channelsData || {
					status: reqChannels.status,
					statusText: reqChannels.statusText,
				},
			};
		}

		if (Array.isArray(data)) {
			data = data.map((channel: any) => ({
				...channel,
				type: {
					id: channel.type,
					name: DISCORD_CHANNEL_TYPES[channel.type] || "unknown",
				},
				permission_overwrites: Array.isArray(channel.permission_overwrites)
					? channel.permission_overwrites.map((o: any) => {
							const allowResolved = resolvePermissions(o.allow);
							const denyResolved = resolvePermissions(o.deny);
							return {
								...o,
								allow_resolved: {
									array: allowResolved,
									string: allowResolved.join(", "),
								},
								deny_resolved: {
									array: denyResolved,
									string: denyResolved.join(", "),
								},
							};
						})
					: channel.permission_overwrites,
				created_at: channel.id ? String(getSnowflakeDate(channel.id)) : null,
			}));

			const types = type.split(",").map((t) => t.trim().toLowerCase());

			const totalChannel: any = {
				text: 0,
				voice: 0,
				category: 0,
				announcement: 0,
				announcement_thread: 0,
				public_thread: 0,
				private_thread: 0,
				stage: 0,
				directory: 0,
				forum: 0,
				media: 0,
				all: data.length,
			};

			data.forEach((channel: any) => {
				const typeName = channel.type.name;
				if (typeName && totalChannel[typeName] !== undefined) {
					totalChannel[typeName]++;
				}
			});

			if (!types.includes("all")) {
				data = data.filter((channel: any) => {
					const typeName = channel.type.name;
					if (typeName && types.includes(typeName)) return true;
					if (types.includes("threads") && [10, 11, 12].includes(channel.type.id)) return true;
					return false;
				});
			}

			const sliceLimit = limit === -1 ? data.length : limit;
			data = data.slice(0, sliceLimit);

			return {
				_warning: "Using this endpoint can put your discord bot rate-limits faster",
				data,
				channelsData: data.map((channel: any) => channel?.id).filter(Boolean),
				totalChannel,
			};
		}
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoServer = async (token: string, guildId: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		let botId: string | null = null;
		try {
			botId = Buffer.from(token.split(".")[0], "base64").toString();
		} catch {}

		const url = `https://discord.com/api/v10/guilds/${guildId}?with_counts=true`;
		const urlWebhooks = `https://discord.com/api/v10/guilds/${guildId}/webhooks`;
		const urlChannels = `https://discord.com/api/v10/guilds/${guildId}/channels`;
		const urlClientMember = botId ? `https://discord.com/api/v10/guilds/${guildId}/members/${botId}` : null;

		const [req, webhooksReq, channelsReq, clientMemberReq] = await Promise.all([discordFetch(url, { headers }), discordFetch(urlWebhooks, { headers }), discordFetch(urlChannels, { headers }), urlClientMember ? discordFetch(urlClientMember, { headers }) : Promise.resolve(null)]);

		let data: any = null;
		let webhooksData: any = [];
		let channelsData: any = [];
		let clientMemberData: any = null;

		try {
			data = await req.json();
		} catch {}
		try {
			if (webhooksReq.status === 200) webhooksData = await webhooksReq.json();
		} catch {}
		try {
			if (channelsReq.status === 200) channelsData = await channelsReq.json();
		} catch {}
		try {
			if (clientMemberReq && clientMemberReq.status === 200) clientMemberData = await clientMemberReq.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (data.icon) {
			data.icon_url = `https://cdn.discordapp.com/icons/${data.id}/${data.icon}.${data.icon.startsWith("a_") ? "gif" : "png"}?size=4096`;
		}
		if (data.banner) {
			data.banner_url = `https://cdn.discordapp.com/banners/${data.id}/${data.banner}.${data.banner.startsWith("a_") ? "gif" : "png"}?size=4096`;
		}
		if (data.discovery_splash) {
			data.discovery_splash_url = `https://cdn.discordapp.com/discovery-splashes/${data.id}/${data.discovery_splash}.png?size=4096`;
		}
		if (data.splash) {
			data.splash_url = `https://cdn.discordapp.com/splashes/${data.id}/${data.splash}.png?size=4096`;
		}
		if (data.home_header) {
			data.home_header_url = `https://cdn.discordapp.com/home-headers/${data.id}/${data.home_header}.png?size=4096`;
		}

		if (data.roles) {
			data.roles = data.roles.map((r: any) => ({
				...r,
				created_at: r.id ? String(getSnowflakeDate(r.id)) : null,
			}));
		}
		if (data.emojis) {
			data.emojis = data.emojis.map((e: any) => ({
				...e,
				created_at: e.id ? String(getSnowflakeDate(e.id)) : null,
			}));
		}
		if (data.stickers) {
			data.stickers = data.stickers.map((s: any) => ({
				...s,
				created_at: s.id ? String(getSnowflakeDate(s.id)) : null,
			}));
		}

		if (Array.isArray(webhooksData)) {
			data.webhooks = webhooksData.map((w: any) => ({
				...w,
				created_at: w.id ? String(getSnowflakeDate(w.id)) : null,
			}));
		} else {
			data.webhooks = [];
		}

		const totalChannel: any = {
			text: 0,
			voice: 0,
			category: 0,
			announcement: 0,
			announcement_thread: 0,
			public_thread: 0,
			private_thread: 0,
			stage: 0,
			directory: 0,
			forum: 0,
			media: 0,
			all: 0,
		};

		if (Array.isArray(channelsData)) {
			totalChannel.all = channelsData.length;
			channelsData.forEach((channel: any) => {
				const typeName = DISCORD_CHANNEL_TYPES[channel.type];
				if (typeName) {
					totalChannel[typeName]++;
				}
			});

			data.channels = {
				totalChannel,
				data: channelsData.map((channel: any) => ({
					...channel,
					type: {
						id: channel.type,
						name: DISCORD_CHANNEL_TYPES[channel.type] || "unknown",
					},
					permission_overwrites: Array.isArray(channel.permission_overwrites)
						? channel.permission_overwrites.map((o: any) => {
								const allowResolved = resolvePermissions(o.allow);
								const denyResolved = resolvePermissions(o.deny);
								return {
									...o,
									allow_resolved: {
										array: allowResolved,
										string: allowResolved.join(", "),
									},
									deny_resolved: {
										array: denyResolved,
										string: denyResolved.join(", "),
									},
								};
							})
						: channel.permission_overwrites,
					created_at: channel.id ? String(getSnowflakeDate(channel.id)) : null,
				})),
			};
		} else {
			data.channels = {
				totalChannel,
				data: [],
			};
		}

		if (clientMemberData) {
			const userData = clientMemberData.user;
			const flagsBadges = resolveFlags(userData?.flags);
			const publicFlagsBadges = resolveFlags(userData?.public_flags);

			const avatarUrl = userData?.avatar ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.${userData.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			const bannerUrl = userData?.banner ? `https://cdn.discordapp.com/banners/${userData.id}/${userData.banner}.${userData.banner.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			const guildAvatarUrl = guildId && clientMemberData.avatar ? `https://cdn.discordapp.com/guilds/${guildId}/users/${userData.id}/avatars/${clientMemberData.avatar}.${clientMemberData.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;

			const perms = getMemberPermissions(clientMemberData, data.roles, data, guildId);

			data.client = {
				...clientMemberData,
				...perms,
				avatar_url: guildAvatarUrl || avatarUrl,
				banner_url: bannerUrl,
				badges: publicFlagsBadges,
				badges_raw: flagsBadges,
				joined_at: clientMemberData.joined_at ? String(Math.floor(new Date(clientMemberData.joined_at).getTime() / 1000)) : null,
				premium_since: clientMemberData.premium_since ? String(Math.floor(new Date(clientMemberData.premium_since).getTime() / 1000)) : null,
				created_at: userData?.id ? String(getSnowflakeDate(userData.id)) : null,
			};
		}

		data.created_at = data.id ? String(getSnowflakeDate(data.id)) : null;

		return {
			_warning: "Using this endpoint can put your discord bot rate-limits faster",
			data,
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoSticker = async (token: string, q: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!q) return { error: "Missing sticker ID or URL" };

	const match = q.match(/(?:cdn\.discordapp\.com\/stickers\/|discord\.com\/stickers\/)?(\d+)/);
	const stickerId = match ? match[1] : q;

	if (stickerCache.has(stickerId)) return { data: stickerCache.get(stickerId) };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const url = `https://discord.com/api/v10/stickers/${stickerId}`;
		const req = await discordFetch(url, { headers });

		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (data) {
			data.created_at = String(getSnowflakeDate(data.id));
			const ext = data.format_type === 4 ? "gif" : data.format_type === 3 ? "json" : "png";
			data.url = `https://cdn.discordapp.com/stickers/${data.id}.${ext}`;

			if (data.guild_id && token) {
				const guildRes = await DiscordInfoServer(token, data.guild_id);
				if (guildRes?.data) {
					data.guild = guildRes.data;
					data.guild.resultsType = "full";
				} else {
					try {
						const previewUrl = `https://discord.com/api/v10/guilds/${data.guild_id}/preview`;
						const previewReq = await discordFetch(previewUrl, {
							headers,
						});
						if (previewReq.status === 200) {
							const previewData: any = await previewReq.json();
							if (previewData) {
								previewData.icon_url = previewData.icon ? `https://cdn.discordapp.com/icons/${previewData.id}/${previewData.icon}.${previewData.icon.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
								previewData.splash_url = previewData.splash ? `https://cdn.discordapp.com/splashes/${previewData.id}/${previewData.splash}.png?size=4096` : null;
								previewData.discovery_splash_url = previewData.discovery_splash ? `https://cdn.discordapp.com/discovery-splashes/${previewData.id}/${previewData.discovery_splash}.png?size=4096` : null;
								previewData.home_header_url = previewData.home_header ? `https://cdn.discordapp.com/home-headers/${previewData.id}/${previewData.home_header}.png?size=4096` : null;
								previewData.created_at = String(getSnowflakeDate(previewData.id));
								data.guild = previewData;
								data.guild.resultsType = "preview";
							} else {
								data.guild = {};
							}
						} else {
							data.guild = {};
						}
					} catch {}
				}

				if (!data.user) {
					try {
						const guildStickersUrl = `https://discord.com/api/v10/guilds/${data.guild_id}/stickers`;
						const gsReq = await discordFetch(guildStickersUrl, {
							headers,
						});
						if (gsReq.status === 200) {
							const stickers: any[] = (await gsReq.json()) as any;
							const found = stickers.find((st) => st.id === data.id);
							if (found && found.user) {
								data.user = found.user;
							}
						}
					} catch {}
				}
			}

			if (data.user) {
				const u = data.user;
				u.created_at = String(getSnowflakeDate(u.id));
				u.avatar_url = u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			} else {
				data.user = {};
			}
			stickerCache.set(stickerId, data);
		}

		return { data };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordCreateSticker = async (token: string, guildId: string, payload: DiscordCreateStickerPayload) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };
	if (!payload.url) return { error: "Missing sticker URL" };

	const name = payload.name?.trim() || "";
	const description = payload.description ?? "";
	const tags = payload.tags?.trim() || name;

	if (name.length < 2 || name.length > 30) return { error: "Sticker name must be 2-30 characters" };
	if (description.length === 1 || description.length > 100) return { error: "Sticker description must be empty or 2-100 characters" };
	if (!tags || tags.length > 200) return { error: "Sticker tags must be 1-200 characters" };

	let stickerUrl: URL;
	try {
		stickerUrl = new URL(payload.url);
		if (stickerUrl.protocol !== "http:" && stickerUrl.protocol !== "https:") throw new Error();
	} catch {
		return { error: "Invalid sticker URL" };
	}

	try {
		const source = await fetch(stickerUrl, {
			headers: {
				Accept: "image/png,image/apng,image/gif,image/jpeg,image/webp,application/json,*/*;q=0.8",
				"User-Agent": userAgent,
			},
		});

		if (!source.ok) {
			return {
				data: null,
				error: {
					message: "Failed to download sticker file",
					status: source.status,
					statusText: source.statusText,
				},
			};
		}

		const rawContentType = source.headers.get("content-type")?.split(";")[0]?.toLowerCase() || "";
		const pathExt = stickerUrl.pathname.split(".").pop()?.toLowerCase() || "";
		const shouldConvertToPng = DISCORD_STICKER_CONVERT_MIME_TO_PNG.has(rawContentType) || DISCORD_STICKER_CONVERT_EXT_TO_PNG.has(pathExt);
		const sourceLimit = shouldConvertToPng ? DISCORD_STICKER_MAX_CONVERT_INPUT_BYTES : DISCORD_STICKER_MAX_BYTES;
		const contentLength = Number(source.headers.get("content-length") || 0);
		if (contentLength > sourceLimit) {
			return {
				error: `Sticker file is too large. Max ${sourceLimit} bytes${shouldConvertToPng ? " before conversion" : ""}`,
			};
		}

		const extFromUrl = !shouldConvertToPng && DISCORD_STICKER_EXT_TO_MIME[pathExt] ? pathExt : "";
		const extFromType = DISCORD_STICKER_MIME_TO_EXT[rawContentType] || "";
		const ext = shouldConvertToPng ? "png" : extFromUrl || extFromType;
		const mimeType = shouldConvertToPng ? "image/png" : DISCORD_STICKER_EXT_TO_MIME[ext] || (DISCORD_STICKER_MIME_TO_EXT[rawContentType] ? rawContentType : "");

		if (!ext || !mimeType) {
			return {
				error: "Unsupported sticker file type. Use PNG, APNG, GIF, Lottie JSON, JPEG, or WebP",
			};
		}

		const arrayBuffer = await source.arrayBuffer();
		if (arrayBuffer.byteLength > sourceLimit) {
			return {
				error: `Sticker file is too large. Max ${sourceLimit} bytes${shouldConvertToPng ? " before conversion" : ""}`,
			};
		}

		let fileBytes = new Uint8Array(arrayBuffer);
		if (shouldConvertToPng) {
			try {
				fileBytes = new Uint8Array(await new Bun.Image(Buffer.from(fileBytes)).png({ compressionLevel: 9 }).toBuffer());
			} catch (err: any) {
				return {
					error: `Failed to convert sticker image to PNG: ${err?.message || err}`,
				};
			}
		}

		if (fileBytes.byteLength > DISCORD_STICKER_MAX_BYTES) {
			return {
				error: `Sticker file is too large after conversion. Max ${DISCORD_STICKER_MAX_BYTES} bytes`,
			};
		}

		const filenameBase = name.replace(/[^a-zA-Z0-9_.-]+/g, "_").replace(/^_+|_+$/g, "") || "sticker";
		const form = new FormData();
		form.append("name", name);
		form.append("description", description);
		form.append("tags", tags);
		form.append("file", new Blob([fileBytes], { type: mimeType }), `${filenameBase}.${ext}`);

		const headers: any = {
			Authorization: `Bot ${token}`,
			"User-Agent": discordUserAgent,
		};
		if (payload.reason) headers["X-Audit-Log-Reason"] = encodeURIComponent(payload.reason);

		const response = await discordFetch(`https://discord.com/api/v10/guilds/${guildId}/stickers`, {
			method: "POST",
			headers,
			body: form,
		});

		let result: any = null;
		try {
			result = await response.json();
		} catch {}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: null,
				error: result || {
					status: response.status,
					statusText: response.statusText,
				},
			};
		}

		if (result?.id) {
			result.created_at = String(getSnowflakeDate(result.id));
			const resultExt = result.format_type === 4 ? "gif" : result.format_type === 3 ? "json" : ext;
			result.url = `https://cdn.discordapp.com/stickers/${result.id}.${resultExt}`;
			stickerCache.set(result.id, result);
		}

		return { data: [result || true, null, response.status] };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordDeleteSticker = async (token: string, guildId: string, stickerId: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };
	if (!stickerId) return { error: "Missing stickerId" };
	if (!/^\d+$/.test(guildId) || !/^\d+$/.test(stickerId)) return { error: "Invalid guildId or stickerId" };

	try {
		const response = await discordFetch(`https://discord.com/api/v10/guilds/${guildId}/stickers/${stickerId}`, {
			method: "DELETE",
			headers: {
				Authorization: `Bot ${token}`,
				"User-Agent": discordUserAgent,
			},
		});

		let result: any = null;
		if (response.status !== 204) {
			try {
				result = await response.json();
			} catch {}
		}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: null,
				error: result || {
					status: response.status,
					statusText: response.statusText,
				},
			};
		}

		stickerCache.delete(stickerId);
		return { data: [result || true, null, response.status] };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
const processDiscordMessage = async (m: any, token?: string) => {
	if (!m) return m;

	if (m.timestamp) {
		m.created_at = String(Math.floor(new Date(m.timestamp).getTime() / 1000));
		delete m.timestamp;
	}
	if (m.hasOwnProperty("edited_timestamp")) {
		if (m.edited_timestamp) {
			m.edited_at = String(Math.floor(new Date(m.edited_timestamp).getTime() / 1000));
		} else {
			m.edited_at = null;
		}
		delete m.edited_timestamp;
	}

	if (Array.isArray(m.sticker_items)) {
		for (let i = 0; i < m.sticker_items.length; i++) {
			const s = m.sticker_items[i];
			const ext = s.format_type === 4 ? "gif" : s.format_type === 3 ? "json" : "png";
			s.url = `https://cdn.discordapp.com/stickers/${s.id}.${ext}`;

			if (token) {
				const res = await DiscordInfoSticker(token, s.id);
				if (res?.data) {
					m.sticker_items[i] = { ...s, ...res.data };
				}
			}
		}
	} else {
		m.sticker_items = [];
	}

	const emojiRegex = /<(a?):(\w+):(\d+)>/g;
	const emojiItems = [];
	let match;
	while ((match = emojiRegex.exec(m.content)) !== null) {
		const animated = match[1] === "a";
		const name = match[2];
		const id = match[3];
		emojiItems.push({
			id,
			name,
			animated,
			url: `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}?size=4096`,
		});
	}
	m.emoji_items = emojiItems;

	const mdLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s\)]+)\)/g;
	const hyperlinkItems: any[] = [];
	const seenUrls = new Set();

	if (m.content) {
		let mdMatch;
		while ((mdMatch = mdLinkRegex.exec(m.content)) !== null) {
			const alt = mdMatch[1];
			const url = mdMatch[2];
			const normalizedUrl = url.replace(/\/$/, "");
			const richContent = m.embeds?.find((e: any) => e.url && e.url.replace(/\/$/, "") === normalizedUrl);
			hyperlinkItems.push({
				alt,
				url,
				richContent: richContent || null,
			});
			seenUrls.add(url);
		}

		const bareUrlRegex = /(?:^|\s)(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;
		let bareMatch;
		while ((bareMatch = bareUrlRegex.exec(m.content)) !== null) {
			const url = bareMatch[1];
			if (seenUrls.has(url)) continue;
			const normalizedUrl = url.replace(/\/$/, "");
			const richContent = m.embeds?.find((e: any) => e.url && e.url.replace(/\/$/, "") === normalizedUrl);
			hyperlinkItems.push({
				alt: null,
				url,
				richContent: richContent || null,
			});
			seenUrls.add(url);
		}
	}
	m.hyperlink_items = hyperlinkItems;

	if (m.author && m.author.id) {
		m.author.created_at = String(getSnowflakeDate(m.author.id));
	}

	return m;
};
export const DiscordInfoMessages = async (token: string, channelId: string, sort: "asc" | "desc" = "desc", limit: number = 50) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		let url = `https://discord.com/api/v10/channels/${channelId}/messages`;
		const params: string[] = [];

		if (sort === "asc") params.push("after=0");
		if (limit) params.push(`limit=${limit}`);

		if (params.length > 0) url += "?" + params.join("&");

		const req = await discordFetch(url, { headers });

		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (Array.isArray(data)) {
			data = await Promise.all(data.map((m) => processDiscordMessage(m, token)));
		}

		return {
			_warning: "Using this endpoint can put your discord bot rate-limits faster",
			limit,
			data,
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoMessage = async (token: string, channelId: string, messageId: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };
	if (!messageId) return { error: "Missing messageId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const url = `https://discord.com/api/v10/channels/${channelId}/messages/${messageId}`;
		const req = await discordFetch(url, { headers });

		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (data) {
			data = await processDiscordMessage(data, token);
		}

		return { data };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoInvite = async (token: string | null, q: string, guildId?: string) => {
	const match = q?.match(/(?:discord\.gg\/|discord\.com\/invite\/)([a-zA-Z0-9-]+)|^([a-zA-Z0-9-]+)$/);
	const code = match?.[1] ?? match?.[2] ?? null;

	if (!guildId && (!code || !/^[a-zA-Z0-9-]{2,30}$/.test(code))) {
		return { error: "Invalid or missing invite code" };
	}

	const headers: any = {
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};
	if (token) headers["Authorization"] = `Bot ${token}`;

	try {
		const url = guildId ? `https://discord.com/api/v10/guilds/${guildId}/invites` : `https://discord.com/api/v10/invites/${code}?with_counts=true&with_expiration=true&with_permissions=true&with_games=true`;

		const req = await discordFetch(url, { headers });
		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (guildId && Array.isArray(data)) {
			const invite = data.find((i: any) => i.code === code);
			if (!invite) return { data: null, error: "Invite not found in guild" };
			data = invite;
		}

		if (data) {
			if (data.id) {
				data.created_at = String(getSnowflakeDate(data.id));
			}
			if (data.expires_at) {
				data.expires_at = String(Math.floor(new Date(data.expires_at).getTime() / 1000));
			}
		}

		if (data && data.guild) {
			const g = data.guild;
			const guildId = g.id;

			data.guild.icon_url = g.icon ? `https://cdn.discordapp.com/icons/${guildId}/${g.icon}.${g.icon.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			data.guild.splash_url = g.splash ? `https://cdn.discordapp.com/splashes/${guildId}/${g.splash}.png?size=4096` : null;
			data.guild.banner_url = g.banner ? `https://cdn.discordapp.com/banners/${guildId}/${g.banner}.${g.banner.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			data.guild.created_at = guildId ? String(getSnowflakeDate(guildId)) : null;
		}

		if (data && data.inviter) {
			const u = data.inviter;
			const userId = u.id;

			data.inviter.avatar_url = u.avatar ? `https://cdn.discordapp.com/avatars/${userId}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			data.inviter.banner_url = u.banner ? `https://cdn.discordapp.com/banners/${userId}/${u.banner}.${u.banner.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
			data.inviter.badges = resolveFlags(u.public_flags);
			data.inviter.badges_raw = resolveFlags(u.flags);
			data.inviter.created_at = userId ? String(getSnowflakeDate(userId)) : null;
		}

		return { data };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordListInvite = async (token: string, guildId: string, limit: number = 10, type: string = "all", authorId: string = "") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const url = `https://discord.com/api/v10/guilds/${guildId}/invites`;
		const req = await discordFetch(url, { headers });

		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (Array.isArray(data)) {
			data = data.map((invite: any) => {
				const enriched = { ...invite };
				if (enriched.inviter) {
					const u = enriched.inviter;
					enriched.inviter.avatar_url = u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
					enriched.inviter.banner_url = u.banner ? `https://cdn.discordapp.com/banners/${u.id}/${u.banner}.${u.banner.startsWith("a_") ? "gif" : "png"}?size=4096` : null;
					enriched.inviter.badges = resolveFlags(u.public_flags);
					enriched.inviter.badges_raw = resolveFlags(u.flags);
					enriched.inviter.created_at = u.id ? String(getSnowflakeDate(u.id)) : null;
				}
				if (enriched.created_at) {
					enriched.created_at = String(Math.floor(new Date(enriched.created_at).getTime() / 1000));
				}
				if (enriched.expires_at) {
					enriched.expires_at = String(Math.floor(new Date(enriched.expires_at).getTime() / 1000));
				}
				return enriched;
			});

			const totalInvites = data.length;

			if (authorId) {
				data = data.filter((i: any) => i.inviter?.id === authorId);
			}

			const types = type.split(",").map((t) => t.trim().toLowerCase());
			const filterTypes = ["temporary", "permanent", "has_expire", "user", "bot"];
			const hasFilterType = types.some((t) => filterTypes.includes(t));

			if (!types.includes("all") && hasFilterType) {
				data = data.filter((i: any) => {
					let keep = false;
					if (types.includes("temporary") && i.temporary) keep = true;
					if (types.includes("permanent") && !i.temporary && i.max_age === 0) keep = true;
					if (types.includes("has_expire") && !!i.expires_at) keep = true;
					if (types.includes("user") && i.inviter && !i.inviter.bot) keep = true;
					if (types.includes("bot") && i.inviter && i.inviter.bot) keep = true;
					return keep;
				});
			}

			for (const t of types) {
				if (t === "oldest") {
					data.sort((a: any, b: any) => Number(a.created_at || 0) - Number(b.created_at || 0));
				} else if (t === "newest") {
					data.sort((a: any, b: any) => Number(b.created_at || 0) - Number(a.created_at || 0));
				}
			}

			const sliceLimit = limit === -1 ? data.length : limit;
			data = data.slice(0, sliceLimit);

			return {
				invitesCount: totalInvites,
				limit,
				data,
				invitesData: data.map((invite: any) => invite?.code).filter(Boolean),
			};
		}

		return {
			data,
			invitesData: Array.isArray(data) ? data.map((invite: any) => invite?.code).filter(Boolean) : [],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoChannel = async (token: string, channelId: string, guildId?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const url = guildId ? `https://discord.com/api/v10/guilds/${guildId}/channels` : `https://discord.com/api/v10/channels/${channelId}`;

		const req = await discordFetch(url, { headers });
		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (guildId && Array.isArray(data)) {
			const channel = data.find((c: any) => c.id === channelId);
			if (!channel) return { data: null, error: "Channel not found in guild" };
			data = channel;
		}

		if (data && !Array.isArray(data)) {
			data.type = {
				id: data.type,
				name: DISCORD_CHANNEL_TYPES[data.type] || "unknown",
			};

			if (data.permission_overwrites) {
				data.permission_overwrites = data.permission_overwrites.map((o: any) => {
					const allowResolved = resolvePermissions(o.allow);
					const denyResolved = resolvePermissions(o.deny);
					return {
						...o,
						allow_resolved: {
							array: allowResolved,
							string: allowResolved.join(", "),
						},
						deny_resolved: {
							array: denyResolved,
							string: denyResolved.join(", "),
						},
					};
				});
			}
			data.created_at = data.id ? String(getSnowflakeDate(data.id)) : null;
		}

		return { data };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoRole = async (token: string, roleId: string, guildId: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!roleId) return { error: "Missing roleId" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const urlRoles = `https://discord.com/api/v10/guilds/${guildId}/roles`;
		const urlCounts = `https://discord.com/api/v10/guilds/${guildId}/roles/member-counts`;

		const [rolesReq, countsReq] = await Promise.all([discordFetch(urlRoles, { headers }), discordFetch(urlCounts, { headers })]);

		let rolesData: any = [];
		let countsData: any = [];

		try {
			if (rolesReq.status === 200) rolesData = await rolesReq.json();
		} catch {}
		try {
			if (countsReq.status === 200) countsData = await countsReq.json();
		} catch {}

		if (rolesReq.status !== 200) {
			return {
				data: null,
				error: rolesData || {
					status: rolesReq.status,
					statusText: rolesReq.statusText,
				},
			};
		}

		let data: any = null;
		if (Array.isArray(rolesData)) {
			const role = rolesData.find((r: any) => r.id === roleId);
			if (!role) return { data: null, error: "Role not found" };
			data = role;
		}

		if (data && !Array.isArray(data)) {
			const membersCount = countsData && typeof countsData === "object" ? countsData[roleId] || 0 : 0;

			const resolvedArray = resolvePermissions(data.permissions);
			data = {
				...data,
				membersCount,
				permissions_resolved: {
					array: resolvedArray,
					string: resolvedArray.join(", "),
				},
				created_at: data.id ? String(getSnowflakeDate(data.id)) : null,
			};
		}

		return { data };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordModifyRole = async (token: string, roleId: string, guildId: string, payload: any, reasonAudit?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!roleId) return { error: "Missing roleId" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
		...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
	};

	const url = `https://discord.com/api/v10/guilds/${guildId}/roles/${roleId}`;

	try {
		const getReq = await discordFetch(url, { headers });

		let currentInfo: any = null;
		try {
			currentInfo = await getReq.json();
		} catch {}

		if (getReq.status !== 200) {
			return {
				data: [null, null],
				error: currentInfo || {
					status: getReq.status,
					statusText: getReq.statusText,
				},
			};
		}

		if (Object.keys(payload).length === 0) {
			return { data: [currentInfo, null] };
		}

		const allSame = Object.keys(payload).every((key) => {
			const currentVal = currentInfo[key] ?? null;
			const payloadVal = payload[key] ?? null;
			return currentVal === payloadVal;
		});

		if (allSame) {
			return { data: [false, null, 204] };
		}

		const response = await discordFetch(url, {
			method: "PATCH",
			headers,
			body: JSON.stringify(payload),
		});

		let patchResponse: any = null;
		try {
			patchResponse = await response.json();
		} catch {}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: [currentInfo, null],
				error: patchResponse || { status: response.status },
			};
		}

		return {
			data: [currentInfo, patchResponse, response.status, ...(reasonAudit ? [reasonAudit] : [])],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordModifyChannel = async (token: string, channelId: string, payload: any, reasonAudit?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!channelId) return { error: "Missing channelId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
		...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
	};

	const url = `https://discord.com/api/v10/channels/${channelId}`;

	try {
		const getReq = await discordFetch(url, { headers });

		let currentInfo: any = null;
		try {
			currentInfo = await getReq.json();
		} catch {}

		if (getReq.status !== 200) {
			return {
				data: [null, null],
				error: currentInfo || {
					status: getReq.status,
					statusText: getReq.statusText,
				},
			};
		}

		if (Object.keys(payload).length === 0) {
			return { data: [currentInfo, null] };
		}

		const allSame = Object.keys(payload).every((key) => {
			const currentVal = currentInfo[key] ?? null;
			const payloadVal = payload[key] ?? null;
			return currentVal === payloadVal;
		});

		if (allSame) {
			return { data: [false, null, 204] };
		}

		const response = await discordFetch(url, {
			method: "PATCH",
			headers,
			body: JSON.stringify(payload),
		});

		let patchResponse: any = null;
		try {
			patchResponse = await response.json();
		} catch {}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: [currentInfo, null],
				error: patchResponse || { status: response.status },
			};
		}

		return {
			data: [currentInfo, patchResponse, response.status, ...(reasonAudit ? [reasonAudit] : [])],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordCreateRole = async (token: string, guildId: string, payload: any, reasonAudit?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
		...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
	};

	const url = `https://discord.com/api/v10/guilds/${guildId}/roles`;

	try {
		const response = await discordFetch(url, {
			method: "POST",
			headers,
			body: JSON.stringify(payload),
		});

		let data: any = null;
		try {
			data = await response.json();
		} catch {}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: [null, null],
				error: data || {
					status: response.status,
					statusText: response.statusText,
				},
			};
		}

		return {
			data: [data, response.status, ...(reasonAudit ? [reasonAudit] : [])],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordListWebhooks = async (token: string, guildId: string, type: string = "all") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const url = `https://discord.com/api/v10/guilds/${guildId}/webhooks`;
		const req = await discordFetch(url, { headers });
		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		if (req.status !== 200) {
			return {
				data: null,
				error: data || { status: req.status, statusText: req.statusText },
			};
		}

		if (Array.isArray(data)) {
			data = data.map((w: any) => ({
				...w,
				created_at: w.id ? String(getSnowflakeDate(w.id)) : null,
			}));

			const types = type.split(",").map((t) => t.trim().toLowerCase());
			for (const t of types) {
				if (t === "oldest") {
					data.sort((a: any, b: any) => Number(a.created_at || 0) - Number(b.created_at || 0));
				} else if (t === "newest") {
					data.sort((a: any, b: any) => Number(b.created_at || 0) - Number(a.created_at || 0));
				}
			}
		}

		return {
			_warning: "Using this endpoint can put your discord bot rate-limits faster",
			data,
			webhooksData: Array.isArray(data) ? data.map((w: any) => w?.id).filter(Boolean) : [],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const ImgurPost = async (query: string, refresh_auth: boolean = false): Promise<any> => {
	if (!query) return null;

	if (refresh_auth || !keyimgur) {
		keyimgur = await imgurKey();
	}

	try {
		const req = await fetch(`https://api.imgur.com/post/v1/posts/t/${encodeURIComponent(query)}?client_id=${keyimgur}&include=cover&page=1&sort=-time`, { headers: commonHeaders, signal: AbortSignal.timeout(90000) });
		if ((req.status === 401 || req.status === 400) && !refresh_auth) return await ImgurPost(query, true);
		const res: any = await req.json();
		return { data: res?.posts || null };
	} catch {
		return null;
	}
};
export const Klipy = async function Klipy(que: string, type?: string) {
	if (!que) return null;

	const getQueryType = (t?: string) => {
		if (t === "sticker") return "stickers";
		if (t === "clip") return "clips";
		if (t === "emoji") return "emojis";
		if (t === "ai_gif") return "ai-gifs";
		return "gifs";
	};

	try {
		const queryType = getQueryType(type);
		const req = await fetch(`https://api.klipy.com/api/v1/${process.env.KLIPY}/${queryType}/search?q=${encodeURIComponent(que)}&locale=en-US&per_page=100`, {
			headers: {
				...commonHeaders,
				Referer: "https://klipy.com",
				Origin: "https://klipy.com",
			},
		});

		if (req.status === 200) {
			const res: any = await req.json();
			return {
				data: res?.data?.data || null,
			};
		}

		return { error: `${req.status} - Can't process this` };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const infoKlipy = async function infoKlipy(url: string) {
	if (!url) return null;

	try {
		const urlObj = new URL(url);
		if (!urlObj.hostname.endsWith("klipy.com")) {
			return { error: "Invalid Klipy URL" };
		}

		const klipyPath = url.split("klipy.com/")[1];
		if (!klipyPath) {
			return { error: "Invalid Klipy URL path" };
		}

		const req = await fetch(`https://api.klipy.com/api/v1/${process.env.KLIPY}/${klipyPath}`, {
			headers: commonHeaders,
		});

		if (req.status === 404) {
			return { error: `${req.status} - Not found` };
		}

		if (req.status === 200) {
			const res: any = await req.json();
			return { data: res?.data || null };
		}

		return { error: `${req.status} - Can't process this` };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const TimezoneInfo = async function TimezoneInfo(q: string) {
	if (!q) return { error: "Missing parameter 'q'" };

	const timezones = Intl.supportedValuesOf("timeZone");
	const query = q.toLowerCase().trim().replace(/\s+/g, "_");
	let exactMatches: string[] = [];
	let softMatches: string[] = [];
	const d = new Date();

	const gmtUtcMatch = query.match(/^(?:gmt|utc)\s*([+-]?)\s*(\d{1,2})(?::?(\d{2}))?$/);

	if (gmtUtcMatch) {
		const sign = gmtUtcMatch[1] === "-" ? -1 : 1;
		const hrs = parseInt(gmtUtcMatch[2], 10);
		const mins = gmtUtcMatch[3] ? parseInt(gmtUtcMatch[3], 10) : 0;
		const targetOffsetMinutes = sign * (hrs * 60 + mins);

		softMatches = timezones.filter((tz) => {
			const formatter = new Intl.DateTimeFormat("en-US", {
				timeZone: tz,
				timeZoneName: "longOffset",
			});
			const parts = formatter.formatToParts(d);
			const offsetPart = parts.find((p) => p.type === "timeZoneName")?.value || "GMT";

			let gmtStr = offsetPart.replace("GMT", "");
			if (gmtStr === "") gmtStr = "+00:00";

			const s = gmtStr.startsWith("-") ? -1 : 1;
			const m = gmtStr.match(/([+-])?(\d{2}):?(\d{2})/);
			let tzOffsetMinutes = 0;
			if (m) {
				tzOffsetMinutes = s * (parseInt(m[2], 10) * 60 + parseInt(m[3], 10));
			}
			return tzOffsetMinutes === targetOffsetMinutes;
		});

		if (softMatches.length > 0) {
			softMatches.sort((a, b) => {
				const aPri = a.startsWith("Antarctica/") || a.startsWith("Etc/") ? 1 : 0;
				const bPri = b.startsWith("Antarctica/") || b.startsWith("Etc/") ? 1 : 0;
				return aPri - bPri;
			});
			exactMatches = [softMatches[0]];
			softMatches = softMatches.slice(1);
		}
	} else {
		exactMatches = timezones.filter((tz) => tz.toLowerCase() === query || tz.toLowerCase().split("/").pop() === query);
		softMatches = timezones.filter((tz) => tz.toLowerCase().includes(query));
	}

	const matches = exactMatches.length > 0 ? exactMatches.concat(softMatches.filter((tz) => !exactMatches.includes(tz))) : softMatches;

	if (matches.length === 0) {
		return { error: "Timezone not found" };
	}

	const name = matches[0];
	const similarName = matches.slice(1);

	const formatter = new Intl.DateTimeFormat("en-US", {
		timeZone: name,
		timeZoneName: "longOffset",
	});

	function getOffsetMinutes(date: Date) {
		const parts = formatter.formatToParts(date);
		const offsetPart = parts.find((p) => p.type === "timeZoneName")?.value || "GMT";
		let str = offsetPart.replace("GMT", "");
		if (str === "") str = "+00:00";

		const sign = str.startsWith("-") ? -1 : 1;
		const match = str.match(/([+-])?(\d{2}):?(\d{2})/);
		if (!match) return 0;
		return sign * (parseInt(match[2], 10) * 60 + parseInt(match[3], 10));
	}

	const dNow = new Date();
	const currentOffsetMinutes = getOffsetMinutes(dNow);

	const LocaleDate = dNow.toLocaleDateString("en-US", { timeZone: name });
	const LocaleTime = dNow.toLocaleTimeString("en-US", { timeZone: name });
	const Locale = dNow.toLocaleString("en-US", { timeZone: name });
	const dateFormatted = dNow.toLocaleDateString("en-US", {
		timeZone: name,
		weekday: "short",
		year: "numeric",
		month: "short",
		day: "2-digit",
	});

	const formatterRaw = new Intl.DateTimeFormat("en-US", {
		timeZone: name,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false,
	});
	const partsRaw = formatterRaw.formatToParts(dNow);
	const p: any = {};
	partsRaw.forEach((part) => {
		p[part.type] = part.value;
	});

	const isoOffsetStr = (currentOffsetMinutes >= 0 ? "+" : "-") + String(Math.abs(Math.floor(currentOffsetMinutes / 60))).padStart(2, "0") + ":" + String(Math.abs(currentOffsetMinutes % 60)).padStart(2, "0");

	const isoLocal = `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${isoOffsetStr}`;
	const utcLocal =
		dNow.toLocaleDateString("en-US", {
			timeZone: name,
			weekday: "short",
			day: "2-digit",
			month: "short",
			year: "numeric",
		}) +
		", " +
		p.hour +
		":" +
		p.minute +
		":" +
		p.second +
		" GMT" +
		isoOffsetStr;

	return {
		data: {
			name,
			conversion: {
				LocaleDate,
				LocaleTime,
				Locale,
				Date: dateFormatted,
				ISO: isoLocal,
				UTC: utcLocal,
				Time: `${p.hour}:${p.minute}:${p.second}`,
			},
			offsetTimeM: String(currentOffsetMinutes),
			offsetTimeS: String(currentOffsetMinutes * 60),
			offsetTimeMS: String(currentOffsetMinutes * 60 * 1000),
			similarName,
		},
	};
};
export const PatreonSearch = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const res = await fetch(`https://www.patreon.com/api/search?q=${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});

		const response = await res.json();

		if (!response?.data?.[0]) {
			return { data: null };
		}

		return {
			data: response.data,
		};
	} catch {
		return null;
	}
};
export const Trakteer = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const res = await fetch(`https://api.trakteer.id/v3/discover/search?limit=10&keywords=${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});

		const response = await res.json();

		if (!response?.result?.data?.[0]) {
			return { data: null };
		}

		return {
			data: response.result.data,
		};
	} catch {
		return null;
	}
};
export const IMDB = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const resBody: any = {
			includeAdult: true,
			isExactMatch: false,
			locale: "en-US",
			numResults: 5,
			originalTitleText: true,
			searchTerm: query,
			skipHasExact: true,
			typeFilter: "TITLE",
		};
		const exter: any = {
			persistedQuery: {
				sha256Hash: "81239879cc7b0b64a327710424325a7c94d418ea69028c1ca67ce0378d9fd73f",
				version: 1,
			},
		};
		const res = await fetch(`https://caching.graphql.imdb.com/?operationName=FindPageSearch&variables=${encodeURIComponent(JSON.stringify(resBody))}&extensions=${encodeURIComponent(JSON.stringify(exter))}`, {
			headers: {
				...commonHeaders,
				Referer: "https://www.imdb.com/",
				Accept: "application/json",
				"Content-Type": "application/json",
				"x-imdb-client-name": "imdb-web-next-localized",
			},
		});

		if (!res.ok) {
			return { error: "Can't process this" };
		}

		const response = await res.json();

		const finalres: any = response?.data?.results?.edges;
		if (!Array.isArray(finalres)) return { data: null };

		return {
			data: finalres.map((a: any) => {
				const { __typename, ...node } = a?.node?.entity;
				return { url: "https://www.imdb.com/title/" + node?.id, ...node };
			}),
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const DiscordVoice = async (token: string, guildId: string, action: string, payload: any) => {
	if (action === "setstatus") {
		const { channelId, content } = payload;
		const res = await discordFetch(`https://discord.com/api/v10/channels/${channelId}/voice-status`, {
			method: "PUT",
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
			body: JSON.stringify({ status: content || "" }),
		});

		if (!res.ok) {
			const body = await res.text();
			let parsed: any;
			try {
				parsed = JSON.parse(body);
			} catch {
				parsed = { message: body };
			}
			return { error: parsed };
		}

		return {
			data: {
				channelId: channelId || null,
				content: content || null,
			},
		};
	}

	if (!token || !guildId || !action) return { error: "Missing required parameters" };

	const modifyMember = async (userId: string, data: any) => {
		const res = await discordFetch(`https://discord.com/api/v10/guilds/${guildId}/members/${userId}`, {
			method: "PATCH",
			headers: {
				Authorization: `Bot ${token}`,
				"Content-Type": "application/json",
				"User-Agent": discordUserAgent,
			},
			body: JSON.stringify(data),
		});
		if (!res.ok) {
			const body = await res.text();
			let parsed: any;
			try {
				parsed = JSON.parse(body);
			} catch {
				parsed = { message: body };
			}
			const err: any = new Error(parsed.message || "Failed to modify member");
			err.json = parsed;
			err.status = res.status;
			throw err;
		}
		const body = res.status === 204 ? {} : await res.json();
		return { status: res.status, data: body };
	};

	try {
		const { getOrCreatePlayer } = await import("./musicPlayer.js");
		const { client } = await getOrCreatePlayer(token);
		const guild = await client.guilds.fetch(guildId);

		const formatMemberData = (m: any) => {
			return JSON.parse(JSON.stringify({ member: m, voiceState: m.voice }));
		};

		const buildAllResult = (action: string, channelId: string, oldData: any[], results: PromiseSettledResult<any>[], totalVoiceMembers: number, excludeAuthors: string[], extra?: Record<string, any>) => {
			const newData = oldData.map((old, i) => {
				const result = results[i];
				const formatted = JSON.parse(JSON.stringify(old));
				if (result.status === "fulfilled") {
					const apiData = result.value.data;
					if (apiData) {
						if (apiData.deaf !== undefined) formatted.voiceState.serverDeaf = apiData.deaf;
						if (apiData.mute !== undefined) formatted.voiceState.serverMute = apiData.mute;
					}
					if (action === "kickall" || action === "kick") {
						formatted.voiceState.channelId = null;
					}
					if (action === "moveall" && extra?.toChannelId) {
						formatted.voiceState.channelId = extra.toChannelId;
					}
				}
				return formatted;
			});

			return {
				data: {
					action,
					channelId,
					excludeAuthors: excludeAuthors,
					usersCount: totalVoiceMembers,
					affectedCount: results.length,
					success: results.filter((r) => r.status === "fulfilled").length,
					failed: results.filter((r) => r.status === "rejected").length,
					data: [oldData, newData],
					...extra,
				},
			};
		};

		if (["deafen", "undeafen", "mute", "unmute", "kick", "move"].includes(action)) {
			const { userId } = payload;
			if (!userId) return { error: "Missing valid parameter: userId" };

			const memberObj = await guild.members.fetch(userId);
			if (!memberObj.voice.channelId) {
				return {
					error: {
						message: "Target user is not connected to voice.",
						code: 40032,
					},
				};
			}
			const oldData = formatMemberData(memberObj);

			let result: any;
			if (action === "deafen") result = await modifyMember(userId, { deaf: true });
			else if (action === "undeafen") result = await modifyMember(userId, { deaf: false });
			else if (action === "mute") result = await modifyMember(userId, { mute: true });
			else if (action === "unmute") result = await modifyMember(userId, { mute: false });
			else if (action === "kick") result = await modifyMember(userId, { channel_id: null });
			else if (action === "move") {
				const { toChannelId } = payload;
				if (!toChannelId) return { error: "Missing valid parameter: toChannelId" };
				result = await modifyMember(userId, { channel_id: toChannelId });
			}

			const newData = formatMemberData(memberObj);
			if (result.data) {
				if (result.data.deaf !== undefined) newData.voiceState.serverDeaf = result.data.deaf;
				if (result.data.mute !== undefined) newData.voiceState.serverMute = result.data.mute;
			}
			if (action === "kick") {
				newData.voiceState.channelId = null;
			}
			if (action === "move") {
				newData.voiceState.channelId = payload.toChannelId;
			}

			return {
				data: {
					status: true,
					action,
					userId,
					data: [oldData, newData],
				},
			};
		}

		const { channelId } = payload;
		if (!channelId) return { error: "Missing valid parameter: channelId" };

		const channel: any = await guild.channels.fetch(channelId);
		if (!channel || !channel.isVoiceBased()) return { error: "Invalid voice channel" };

		if (action === "list") {
			const membersCount = channel.members.size;
			const membersList = channel.members.map((m: any) => {
				const { guild: _g, ...member } = m;
				const { guild: _vg, member: _vm, ...voiceState } = m.voice;
				return { member, voiceState };
			});
			return {
				data: {
					usersCount: membersCount,
					data: membersList,
					...channel,
				},
			};
		}

		const authorIds = (payload.authorId || "")
			.split(",")
			.map((id: string) => id.trim())
			.filter(Boolean);

		if (action === "muteall") {
			const members = [...channel.members.values()].filter((member: any) => !authorIds.includes(member.id));
			const oldData = members.map(formatMemberData);
			const results = await Promise.allSettled(members.map((member: any) => modifyMember(member.id, { mute: true })));
			return buildAllResult("muteall", channelId, oldData, results, channel.members.size, authorIds);
		}

		if (action === "unmuteall") {
			const members = [...channel.members.values()].filter((member: any) => !authorIds.includes(member.id));
			const oldData = members.map(formatMemberData);
			const results = await Promise.allSettled(members.map((member: any) => modifyMember(member.id, { mute: false })));
			return buildAllResult("unmuteall", channelId, oldData, results, channel.members.size, authorIds);
		}

		if (action === "deafall") {
			const members = [...channel.members.values()].filter((member: any) => !authorIds.includes(member.id));
			const oldData = members.map(formatMemberData);
			const results = await Promise.allSettled(members.map((member: any) => modifyMember(member.id, { deaf: true })));
			return buildAllResult("deafall", channelId, oldData, results, channel.members.size, authorIds);
		}

		if (action === "undeafall") {
			const members = [...channel.members.values()].filter((member: any) => !authorIds.includes(member.id));
			const oldData = members.map(formatMemberData);
			const results = await Promise.allSettled(members.map((member: any) => modifyMember(member.id, { deaf: false })));
			return buildAllResult("undeafall", channelId, oldData, results, channel.members.size, authorIds);
		}

		if (action === "kickall") {
			const members = [...channel.members.values()].filter((member: any) => !authorIds.includes(member.id));
			const oldData = members.map(formatMemberData);
			const results = await Promise.allSettled(members.map((member: any) => modifyMember(member.id, { channel_id: null })));
			return buildAllResult("kickall", channelId, oldData, results, channel.members.size, authorIds);
		}

		if (action === "moveall") {
			const { toChannelId } = payload;
			if (!toChannelId) return { error: "Missing valid parameter: toChannelId" };
			const members = [...channel.members.values()].filter((member: any) => !authorIds.includes(member.id));
			const oldData = members.map(formatMemberData);
			const results = await Promise.allSettled(members.map((member: any) => modifyMember(member.id, { channel_id: toChannelId })));
			return buildAllResult("moveall", channelId, oldData, results, channel.members.size, authorIds, { toChannelId });
		}

		return { error: "Unknown action" };
	} catch (e: any) {
		return { error: e.json ?? { message: e.message } };
	}
};
export const Audiomack = async function Audiomack(que: string, type: string = "songs", limits: number = 30): Promise<any> {
	if (!que) return null;

	let searchType = type.toLowerCase();
	if (searchType === "song" || searchType === "songs") searchType = "songs";
	else if (searchType === "album" || searchType === "albums") searchType = "albums";
	else if (searchType === "playlist" || searchType === "playlists") searchType = "playlists";
	else if (searchType === "artist" || searchType === "artists") searchType = "artists";
	else searchType = "songs";

	try {
		const { signature, params } = await mackOauth("GET", "https://api.audiomack.com/v1/search", {
			q: que,
			show: searchType,
			sort: "popular",
			limit: limits,
			page: 1,
		});

		const searchParams = new URLSearchParams(Object.entries({ ...params, oauth_signature: signature }).map(([k, v]): [string, string] => [k, String(v)]));

		const pull = await fetch(`https://api.audiomack.com/v1/search?${searchParams}`, {
			headers: commonHeaders,
		});

		if (pull.status !== 200) {
			return {
				error: `${pull.status} - Can't process this`,
			};
		}

		const res: any = await pull.json();
		return { signature: signature, data: res?.results || null };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const CrunchySearch = async function CrunchySearch(que: string, refresh_auth: boolean = false) {
	if (!que) return null;

	try {
		if (refresh_auth || !keycrunchy) {
			keycrunchy = await crunchyKey();
		}

		const per = await fetch(`https://beta-api.crunchyroll.com/content/v2/discover/search?q=${encodeURIComponent(que)}&n=20&type=series,episode,top_results&ratings=true&locale=en`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				Authorization: "Bearer " + keycrunchy,
			},
		});

		if (per.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		if ((per.status === 400 || per.status === 401) && !refresh_auth) {
			return await CrunchySearch(que, true);
		}

		const res: any = await per.json();
		const finalres: any = {
			episode: res?.data?.find((a: any) => a.type == "episode")?.items,
			series: res?.data?.find((a: any) => a.type == "series")?.items,
			topResults: res?.data?.find((a: any) => a.type == "top_results")?.items,
		};
		return { data: finalres || null };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const SafeBooru = async function SafeBooru(que: string, page: number = 1) {
	if (!que) return null;

	const query = que.trim().replace(/\s+/g, " ");

	try {
		const terms = query.split(/\s+/).filter(Boolean);

		if (terms.length > 1) {
			const req2 = await fetch(`https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&tags=${encodeURIComponent(terms.join(" "))}&limit=100${page > 1 ? `&pid=${page - 1}` : ""}`, {
				headers: commonHeaders,
			});
			if (req2.status === 403) {
				return {
					error: "Cloudflare Turnstile asking to verify you're not a bot",
				};
			}
			const res2: any = await req2.json();
			if (!Array.isArray(res2) || res2.length === 0) {
				return {
					data: null,
				};
			}
			return {
				data: [
					{
						title: query,
						total: String(res2.length),
						data: res2,
					},
				],
			};
		}

		const per = await fetch(`https://safebooru.org/autocomplete.php?q=${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});

		if (per.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		const res: any = await per.text();
		let parseres: any = {};
		try {
			parseres = JSON.parse(res);
		} catch {}

		if (!parseres?.[0]) {
			return {
				data: null,
			};
		}

		const finalres = await Promise.allSettled(
			parseres.map(async (e: any) => {
				const req2 = await fetch(`https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&tags=${encodeURIComponent(e.value)}&limit=100${page > 1 ? `&pid=${page - 1}` : ""}`, {
					headers: commonHeaders,
				});

				const res2: any = await req2.json();

				const totalMatch = e.label.match(/\((\d+)\)/);
				const total = totalMatch ? totalMatch[1] : "0";

				return {
					title: e.value,
					total: total,
					data: res2,
				};
			}),
		);

		return {
			data: finalres.map((r) => (r.status === "fulfilled" ? r.value : null)).filter(Boolean),
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Konachan = async function Konachan(que: string, opts?: { page?: number; order?: string }) {
	if (!que) return null;

	try {
		if (!konaSummary || konaSummary.length === 0) {
			const pullinfo = await fetch(`https://konachan.net/tag/summary.json`, {
				headers: commonHeaders,
			});

			const lookinfo: any = await pullinfo.json();
			const data = lookinfo.data || "";
			// Konachan summary format: "category`tag1`tag2` category`tag3`..."
			konaSummary = data.split(" ").flatMap((group: string) => group.split("`").slice(1, -1));
		}

		const specificTags = konaSummary.filter((tag: string) => tag.includes(que.toLowerCase())).slice(0, 5);

		if (specificTags.length === 0) {
			return {
				data: null,
			};
		}

		const finalres = await Promise.allSettled(
			specificTags.map(async (tag: string) => {
				const orderSuffix = opts?.order && opts.order !== "date" ? ` order:${opts.order}` : "";
				const pageParam = opts?.page && opts.page > 1 ? `&page=${opts.page}` : "";
				const req2 = await fetch(`https://konachan.net/post.json?limit=20&tags=${encodeURIComponent(tag + orderSuffix)}${pageParam}`, {
					headers: commonHeaders,
				});

				const res2: any = await req2.json();

				return {
					title: tag,
					data: res2 || [],
				};
			}),
		);

		return {
			data: finalres.map((r) => (r.status === "fulfilled" ? r.value : null)).filter(Boolean),
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Rule34 = async function Rule34(que: string, page: number = 1) {
	if (!que) return null;

	const query = que.trim().replace(/\s+/g, " ");

	const ajaxHeaders = {
		Origin: "https://rule34.xxx",
		Referer: "https://rule34.xxx/",
		"Sec-Fetch-Dest": "empty",
		"Sec-Fetch-Mode": "cors",
		"Sec-Fetch-Site": "same-site",
	};

	try {
		const resolveTerm = async (term: string): Promise<string[]> => {
			const per = await fetch(`https://ac.rule34.xxx/autocomplete.php?q=${encodeURIComponent(term)}`, {
				headers: { ...commonHeaders, ...ajaxHeaders },
				signal: AbortSignal.timeout(20000),
			});

			if (per.status === 403) {
				throw new Error("turnstile");
			}

			const res: any = await per.text();
			let parseres: any = {};
			try {
				parseres = JSON.parse(res);
			} catch {}
			if (!Array.isArray(parseres) || parseres.length === 0) return [];
			const values = parseres.map((e: any) => e?.value).filter((v: any) => typeof v === "string" && v);
			const exact = values.filter((v: string) => v === term);
			const rest = values.filter((v: string) => v !== term);
			return [...exact, ...rest].slice(0, 5);
		};

		const terms = query.split(/\s+/).filter(Boolean);
		const resolved: string[] = [];
		try {
			for (const term of terms) {
				for (const tag of await resolveTerm(term)) {
					if (!resolved.includes(tag)) resolved.push(tag);
					if (resolved.length >= 10) break;
				}
				if (resolved.length >= 10) break;
			}
		} catch (e) {
			if (String((e as Error)?.message) === "turnstile") {
				return {
					error: "Cloudflare Turnstile asking to verify you're not a bot",
				};
			}
			throw e;
		}

		if (resolved.length === 0) {
			return {
				data: null,
			};
		}

		const session = new HttpcloakSession({ timeout: 15 });
		const searchTag = async (tag: string) => {
			let lastPosts: any[] = [];
			let thumbCount = 0;
			let total = 0;
			let captchaHits = 0;
			for (let attempt = 0; attempt < 20; attempt++) {
				let html = "";
				try {
					const listRes: any = await session.get(`https://rule34.xxx/index.php?page=post&s=list&tags=${encodeURIComponent(tag)}${page > 1 ? `&pid=${page - 1}` : ""}`, {
						headers: { ...commonHeaders, "Sec-Fetch-Site": "same-origin" },
					});
					html = typeof listRes?.text === "string" ? listRes.text : "";
				} catch {
					continue;
				}
				const pageTitle = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
				if (/captcha|just a moment|attention required/i.test(pageTitle)) {
					if (++captchaHits >= 3) throw new Error("captcha");
					continue;
				}
				const posts: any[] = [];
				const blocks = html.split(/<span[^>]*class="thumb"[^>]*>/);
				thumbCount = blocks.length - 1;
				for (const b of blocks.slice(1)) {
					const id = b.match(/page=post(?:&amp;|&)s=view(?:&amp;|&)id=(\d+)/)?.[1] ?? null;
					const src = b.match(/<img[^>]+src="(https?:\/\/[^"]+)"/)?.[1] ?? null;
					const alt = b.match(/<img[^>]+alt="([^"]*)"/)?.[1] ?? null;
					const tagList = alt
						? alt
								.replace(/&amp;#039;/g, "'")
								.replace(/&quot;/g, '"')
								.replace(/&amp;/g, "&")
								.trim()
								.split(/\s+/)
						: [];
					if (!id || posts.some((p: any) => p.id === id)) continue;
					posts.push({
						id,
						preview_url: src,
						file_url: src
							? src
									.replace(/\/thumbnails\//, "//images/")
									.replace(/\/thumbnail_/, "/")
									.replace(/\.jpg(\?|$)/, ".jpeg$1")
							: null,
						tags: tagList,
						ai: tagList.includes("ai_generated") || tagList.includes("ai_assisted"),
						post_url: `https://rule34.xxx/index.php?page=post&s=view&id=${id}`,
					});
					if (posts.length >= 20) break;
				}
				lastPosts = posts;
				const lastPagePid = Number(html.match(/<a[^>]*&amp;pid=(\d+)[^>]*alt="last page"/)?.[1] ?? html.match(/&amp;pid=(\d+)" alt="last page"/)?.[1] ?? 0);
				const perPage = thumbCount || posts.length;
				total = perPage > 0 ? (lastPagePid > 0 ? Math.ceil((lastPagePid + 1) / perPage) * perPage : perPage) : 0;
				if (posts.length > 0) break;
			}
			return { title: tag, posts: lastPosts, total };
		};
		try {
			const finalres = await Promise.allSettled(resolved.map((tag) => searchTag(tag)));
			const groups = finalres.map((r) => (r.status === "fulfilled" ? r.value : null)).filter(Boolean) as any[];

			return {
				total: groups.reduce((sum: number, g: any) => sum + (g.total || 0), 0),
				tags: groups.map((g: any) => ({ tag: g.title, total: g.total || 0 })),
				data: groups.map((g: any) => ({ title: g.title, posts: g.posts })),
			};
		} finally {
			try {
				session.close();
			} catch {}
		}
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Danbooru = async function Danbooru(que: string, opts?: { page?: number; order?: string }) {
	if (!que) return null;

	const ajaxHeaders = {
		Accept: "application/json",
		Referer: "https://danbooru.donmai.us/",
		"Sec-Fetch-Dest": "empty",
		"Sec-Fetch-Mode": "cors",
		"Sec-Fetch-Site": "same-origin",
		"User-Agent": userAgent,
		"X-Requested-With": "XMLHttpRequest",
	};

	try {
		const session = new HttpcloakSession({ timeout: 30 });
		try {
			const tagQuery = que.trim().replace(/\s+/g, "_");
			const acRes: any = await session.get(`https://danbooru.donmai.us/tags.json?search[name_matches]=${encodeURIComponent(tagQuery.endsWith("*") ? tagQuery : tagQuery + "*")}&search[order]=count&limit=10`, {
				headers: ajaxHeaders,
			});

			if (acRes?.statusCode === 403) {
				return {
					error: "Cloudflare Turnstile asking to verify you're not a bot",
				};
			}

			const res: any = typeof acRes?.text === "string" ? acRes.text : "";
			let parseres: any = {};
			try {
				parseres = JSON.parse(res);
			} catch {}

			const tags: any[] = (Array.isArray(parseres) ? parseres : [])
				.map((e: any) => ({
					tag: e?.name ?? null,
					total: Number(e?.post_count) || 0,
					deprecated: !!e?.is_deprecated,
				}))
				.filter((t: any) => t.tag && !t.deprecated)
				.slice(0, 5)
				.map(({ tag, total }: any) => ({ tag, total }));

			if (tags.length === 0) {
				return {
					data: null,
				};
			}

			const total = tags.reduce((sum: number, t: any) => sum + (t.total || 0), 0);

			const finalres = await Promise.allSettled(
				tags.map(async (t: any) => {
					const orderSuffix = opts?.order && opts.order !== "date" ? ` order:${opts.order}` : "";
					const tagQuery = encodeURIComponent(t.tag + orderSuffix)
						.replace(/\(/g, "%28")
						.replace(/\)/g, "%29");
					const pageParam = opts?.page && opts.page > 1 ? `&page=${opts.page}` : "";
					const req2: any = await session.get(`https://danbooru.donmai.us/posts.json?tags=${tagQuery}&limit=20${pageParam}`, {
						headers: ajaxHeaders,
					});

					let res2: any = [];
					try {
						res2 = JSON.parse(typeof req2?.text === "string" ? req2.text : "[]");
					} catch {}

					return {
						title: t.tag,
						posts: Array.isArray(res2) ? res2 : [],
					};
				}),
			);

			return {
				total,
				tags,
				data: finalres.map((r) => (r.status === "fulfilled" ? r.value : null)).filter(Boolean),
			};
		} finally {
			try {
				session.close();
			} catch {}
		}
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Tumblr = async (query: string, sort?: string): Promise<any> => {
	if (!query) return null;

	try {
		const mode = sort === "top" ? "top" : "recent";
		const res = await fetch(`https://api.tumblr.com/v2/timeline/search?limit=40&query=${encodeURIComponent(query)}&mode=${mode}&timeline_type=post&post_role=any&reblog_info=true&notes_info=true&days=0&npf=true`, {
			headers: {
				...commonHeaders,
				Authorization: "Bearer " + keytumblr,
			},
		});

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const response = await res.json();

		if (!response?.response?.timeline?.elements?.[0]) {
			return { data: null };
		}

		return {
			data: response?.response?.timeline?.elements?.map((a: any) => (a.object_type === "post" ? a : null)).filter(Boolean),
		};
	} catch {
		return null;
	}
};
export const googleImgSearch = async (query: string, sort: string = "relevance", safe?: string): Promise<any> => {
	if (!query) return null;

	try {
		const dateRestrictParam = sort === "latest" ? "&dateRestrict=d1" : "";
		const safeParam = safe ? `&safe=${safe}` : "";

		const fetchPage = (start: number) => {
			return fetch(`https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query)}&prettyPrint=false&searchType=image&num=10&start=${start}${dateRestrictParam}${safeParam}&cx=${process.env.GOOG_CX}`, {
				headers: {
					...commonHeaders,
					Referer: process.env.GOOG_RX || "",
					"X-Goog-Api-Key": process.env.GOOG_EX || "",
				},
			});
		};

		const [res1, res2] = await Promise.all([fetchPage(1).catch(() => ({ status: 500, json: async () => ({}) }) as any), fetchPage(11).catch(() => ({ status: 500, json: async () => ({}) }) as any)]);

		const isOk1 = res1.status === 200;
		const isOk2 = res2.status === 200;

		if (!isOk1 && !isOk2) {
			if (res1.status === 503) return { error: "Service unavailable" };
			if (res1.status === 429) return { error: "Rate-limited" };
			return null;
		}

		const response1: any = isOk1 ? await res1.json() : {};
		const response2: any = isOk2 ? await res2.json() : {};

		const combinedItems = [...(response1.items || []), ...(response2.items || [])];
		const validResponse = response1.queries ? response1 : response2;

		let filterResponse = {};
		if (validResponse.queries?.request?.[0]) {
			const { cx, count, startIndex, ...rest } = validResponse.queries.request[0];
			filterResponse = rest;
		}

		return {
			data: {
				...filterResponse,
				sort: sort,
				items: combinedItems,
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const googleImgSearchV2 = async (query: string, refresh_auth: boolean = false): Promise<any> => {
	if (!query) return null;

	try {
		if (refresh_auth || !googleImgSpAuth?.cx) {
			googleImgSpAuth = await googleAuthKey();
		}

		const res = await fetch(`https://cse.google.com/cse/element/v1?rsz=${googleImgSpAuth?.uiOptions?.resultSetSize}&hl=${googleImgSpAuth?.language}&source=gcsc&cselibv=${googleImgSpAuth?.cselibVersion}&searchtype=image&cx=${googleImgSpAuth?.cx}&${googleImgSpAuth?.uiOptions?.queryParameterName}=${encodeURIComponent(query)}&safe=off&cse_tok=${encodeURIComponent(googleImgSpAuth?.cse_token)}&lr=&cr=&gl=&filter=0&sort=&as_oq=&as_sitesearch=&exp=${encodeURIComponent(googleImgSpAuth?.exp?.join(",") || "")}&fexp=${encodeURIComponent(googleImgSpAuth?.fexp?.join(",") || "")}&callback=google.search.cse.api&rurl=${encodeURI(googleImgSpAuth?.uiOptions?.resultsUrl || "")}`, {
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Google asking to verify you're not a bot",
			};
		}

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		let raw = await res.text();

		if (!raw) {
			return { data: null };
		}

		const jsonpMatch = raw.match(/^\/\*.*?\*\/\s*\w[\w.]*\(([\s\S]+)\);?\s*$/);
		if (jsonpMatch) {
			raw = jsonpMatch[1];
		}

		if (raw.trim().charCodeAt(0) === 60) {
			return { error: "Google asking to verify you're not a bot" };
		}

		const response = JSON.parse(raw);

		if (!refresh_auth && (response?.error?.code === 400 || response?.error?.code === 401 || res.status === 400 || res.status === 401)) {
			return await googleImgSearchV2(query, true);
		}

		if (!refresh_auth && !response?.cursor?.estimatedResultCount) {
			return await googleImgSearchV2(query, true);
		}

		return {
			data: {
				estimatedResultCount: response.cursor?.estimatedResultCount || "0",
				searchResultTime: response.cursor?.searchResultTime || "0",
				items: response.results || [],
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const googleSearch = async (query: string, refresh_auth: boolean = false): Promise<any> => {
	if (!query) return null;

	try {
		if (refresh_auth || !googleImgSpAuth?.cx) {
			googleImgSpAuth = await googleAuthKey();
		}

		const res = await fetch(`https://cse.google.com/cse/element/v1?rsz=${googleImgSpAuth?.uiOptions?.resultSetSize}&hl=${googleImgSpAuth?.language}&source=gcsc&cselibv=${googleImgSpAuth?.cselibVersion}&cx=${googleImgSpAuth?.cx}&${googleImgSpAuth?.uiOptions?.queryParameterName}=${encodeURIComponent(query)}&safe=off&cse_tok=${encodeURIComponent(googleImgSpAuth?.cse_token)}&lr=&cr=&gl=&filter=0&sort=&as_oq=&as_sitesearch=&exp=${encodeURIComponent(googleImgSpAuth?.exp?.join(",") || "")}&fexp=${encodeURIComponent(googleImgSpAuth?.fexp?.join(",") || "")}&callback=google.search.cse.api&rurl=${encodeURI(googleImgSpAuth?.uiOptions?.resultsUrl || "")}`, {
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Google asking to verify you're not a bot",
			};
		}

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		let raw = await res.text();

		if (!raw) {
			return { data: null };
		}

		const jsonpMatch = raw.match(/^\/\*.*?\*\/\s*\w[\w.]*\(([\s\S]+)\);?\s*$/);
		if (jsonpMatch) {
			raw = jsonpMatch[1];
		}

		if (raw.trim().charCodeAt(0) === 60) {
			return { error: "Google asking to verify you're not a bot" };
		}

		const response = JSON.parse(raw);

		if (!refresh_auth && (response?.error?.code === 400 || response?.error?.code === 401 || res.status === 400 || res.status === 401)) {
			return await googleSearch(query, true);
		}

		if (!refresh_auth && !response?.cursor?.estimatedResultCount) {
			return await googleSearch(query, true);
		}

		return {
			_warning: "This endpoint will be discontinue at 31st December following new Google terms",
			data: {
				estimatedResultCount: response.cursor?.estimatedResultCount || "0",
				searchResultTime: response.cursor?.searchResultTime || "0",
				items:
					response.results?.map((a: any) => {
						const { clicktrackUrl, ...c } = a;
						return c;
					}) || [],
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
const mergeGoogleWebCookies = (res: Response): void => mergeGoogleTrust(res);
const citeUrlFromBox = (window: string): string | null => {
	try {
		const citeHtml = GOOGLE_CITE_RE.exec(window)?.[1] || "";
		if (!citeHtml) return null;
		const base = decodeHTML(citeHtml.split("<")[0]).trim();
		if (!HTTP_URL_RE.test(base) || /\s/.test(base)) return null;
		const parts = decodeHTML(citeHtml.replace(/<[^>]*>/g, " "))
			.split("›")
			.map((s) => s.trim())
			.filter(Boolean);
		if (parts.length && (parts[0] === base || /^https?:\/\//.test(parts[0]))) parts.shift();
		const valid = parts.every((seg) => GOOGLE_CITE_SEG_RE.test(seg) && !seg.includes("...") && !seg.includes("…"));
		const url = base.replace(/\/+$/, "") + (valid && parts.length ? "/" + parts.join("/") : "");
		if (!HTTP_URL_RE.test(url) || /\s/.test(url)) return null;
		new URL(url);
		return url;
	} catch {
		return null;
	}
};
export const parseGoogleWebItems = (html: string): any[] => {
	const raw: any[] = [];
	GOOGLE_BOX_RE.lastIndex = 0;
	const starts: number[] = [];
	let bm: RegExpExecArray | null;
	while ((bm = GOOGLE_BOX_RE.exec(html))) starts.push(bm.index);
	for (let i = 0; i < starts.length; i++) {
		const window = html.slice(starts[i], i + 1 < starts.length ? starts[i + 1] : starts[i] + 12000);
		let href = decodeHTML(GOOGLE_HREF_RE.exec(window)?.[1] || "");
		if (!href) continue;
		if (GOOGLE_URLQ_RE.test(href)) {
			try {
				const params = new URLSearchParams(href.split("?")[1] ?? "");
				href = params.get("q") || params.get("url") || href;
			} catch {}
		}
		const h3 = GOOGLE_H3_RE.exec(window)?.[1];
		const anchorText = h3 ?? GOOGLE_ANCHOR_TEXT_RE.exec(window)?.[1] ?? "";
		const title = decodeHTML(anchorText.replace(TAG_STRIP_RE, "")).replace(WS_COLLAPSE_RE, " ").trim();
		if (!title) continue;
		const site = decodeHTML(GOOGLE_SITE_RE.exec(window)?.[1]?.replace(TAG_STRIP_RE, "") || "")
			.replace(WS_COLLAPSE_RE, " ")
			.trim();
		const snippet = decodeHTML(GOOGLE_SNIPPET_RE.exec(window)?.[1]?.replace(TAG_STRIP_RE, "") || "")
			.replace(WS_COLLAPSE_RE, " ")
			.trim();
		const citeUrl = citeUrlFromBox(window);
		raw.push({
			title,
			href,
			...(site ? { siteName: site } : {}),
			...(snippet ? { snippet } : {}),
			...(citeUrl ? { citeUrl } : {}),
		});
	}
	return raw;
};
// Walk Google's inline var m wiz payload for ["/goto?url=...", title, snippet, ...] rows, not DOM classes.
const extractGoogleWebM = (html: string): any | null => {
	try {
		const mStart = html.indexOf("var m={");
		if (mStart < 0) return null;
		const mEnd = html.indexOf("};", mStart);
		if (mEnd < 0) return null;
		const mStr = html.slice(mStart + "var m=".length, mEnd + 1);
		return JSON.parse(mStr);
	} catch {
		return null;
	}
};
const parseGoogleWebItemsFromJson = (html: string): any[] => {
	const m = extractGoogleWebM(html);
	if (!m) return [];
	const raw: any[] = [];
	const seen = new Set<string>();
	const walk = (node: any): void => {
		if (!Array.isArray(node)) return;
		if (node.length >= 4 && typeof node[0] === "string" && GOOGLE_GOTO_RE.test(node[0]) && typeof node[1] === "string" && node[1].length > 2 && typeof node[2] === "string" && node[2].length > 10) {
			const gotoUrl = node[0];
			if (!seen.has(gotoUrl)) {
				seen.add(gotoUrl);
				raw.push({
					title: node[1],
					snippet: node[2],
					...(typeof node[9] === "string" && node[9] ? { siteName: node[9] } : {}),
					href: gotoUrl,
				});
			}
		}
		for (const child of node) walk(child);
	};
	for (const key of Object.keys(m)) walk(m[key]);
	return raw;
};
export const parseGoogleWebItemsSmart = (html: string): any[] => {
	const domItems = parseGoogleWebItems(html);
	const jsonItems = parseGoogleWebItemsFromJson(html);
	if (!jsonItems.length) return domItems;
	// Merge JSON enrichment (richer snippet, siteName) into DOM items by goto URL.
	const byHref = new Map<string, any>();
	for (const j of jsonItems) byHref.set(j.href, j);
	return domItems.map((d) => {
		const j = byHref.get(d.href);
		if (!j) return d;
		return {
			...d,
			...(j.snippet && j.snippet.length > (d.snippet?.length ?? 0) ? { snippet: j.snippet } : {}),
			...(j.siteName && !d.siteName ? { siteName: j.siteName } : {}),
		};
	});
};
// Google embeds image data in inline scripts as [...,{"2000":[..]}] with escaped chars.
const unescapeGoogleImageData = (text: string): string =>
	text
		.replace(/\\u003d/g, "=")
		.replace(/\\u0026/g, "&")
		.replace(/\\u003f/g, "?")
		.replace(/\\\//g, "/");
const extractJsonArrayAt = (text: string, start: number): string | null => {
	let depth = 0;
	let inString = false;
	let escaped = false;
	for (let i = start; i < text.length; i++) {
		const char = text[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (char === "\\") escaped = true;
			else if (char === '"') inString = false;
			continue;
		}
		if (char === '"') inString = true;
		else if (char === "[") depth++;
		else if (char === "]") {
			depth--;
			if (depth === 0) return text.slice(start, i + 1);
		}
	}
	return null;
};
const parseGoogleImageMeta = (html: string): { byToken: Map<string, GoogleImageMeta>; containers: string[] } => {
	const meta = new Map<string, GoogleImageMeta>();
	const containers = new Set<string>();
	const containerPattern = /"([A-Za-z0-9_-]{16,})":\[/g;
	let container: RegExpExecArray | null;
	while ((container = containerPattern.exec(html))) {
		containers.add(container[1]);
	}
	const pattern = /\[\s*"https:\/\/encrypted-tbn\d+\.gstatic\.com\/images\?q(?:=|\\u003d)tbn:([A-Za-z0-9_\-]+)[^"]*"\s*,\s*\d+\s*,\s*\d+\s*\]\s*,\s*\[\s*"([^"]*)"\s*(?:,\s*\d+\s*,\s*\d+\s*)?\]/g;
	const entries: Array<{
		token: string;
		originalUrl: string;
		start: number;
		end: number;
	}> = [];
	let match: RegExpExecArray | null;
	while ((match = pattern.exec(html))) {
		entries.push({
			token: match[1],
			originalUrl: unescapeGoogleImageData(match[2]),
			start: match.index,
			end: match.index + match[0].length,
		});
	}
	for (let i = 0; i < entries.length; i++) {
		const entry = entries[i];
		const bound = i + 1 < entries.length ? entries[i + 1].start : html.length;
		const tail = html.slice(entry.end, bound);
		const info: GoogleImageMeta = { originalUrl: entry.originalUrl };
		const size = tail.match(/"2000":\[\s*null\s*,\s*"[^"]*"\s*,\s*"([^"]*)"/);
		if (size) info.imageSize = size[1];
		const keyIndex = tail.indexOf('"2003":[');
		if (keyIndex !== -1) {
			const arrayStart = tail.indexOf("[", keyIndex + '"2003":'.length);
			const arrayText = extractJsonArrayAt(tail, arrayStart);
			if (arrayText) {
				try {
					fillGoogleImageInfo(info, JSON.parse(arrayText));
				} catch {
					// malformed payload, keep the original image url only
				}
			}
		}
		meta.set(entry.token, info);
	}
	return { byToken: meta, containers: [...containers] };
};
// Tracking anchor precedes the card in raw HTML: use the last /goto href in the lookbehind.
const findGoogleTrackingUrl = (html: string, cardStart: number, cardHtml: string): string => {
	const own = GOOGLE_GOTO_HREF_RE.exec(cardHtml)?.[1];
	if (own) return `https://www.google.com${own}`;
	const prefix = html.slice(cardStart > 6000 ? cardStart - 6000 : 0, cardStart);
	let last = "";
	for (const m of prefix.matchAll(/<a[^>]*\bhref="(\/goto\?[^"]*)"/g)) last = m[1];
	return last ? `https://www.google.com${last}` : "";
};
// Deferred thumbnails: real cdn url lives in bootstrap payload, keyed by jsdata blob id.
const findGoogleDeferredImage = (html: string, cardHtml: string): string => {
	const key = GOOGLE_JSDATA_RE.exec(cardHtml)?.[1] || "";
	if (!key || !html.includes(`"${key}":`)) return "";
	const at = html.indexOf(`"${key}":`);
	const match = GOOGLE_DEFERRED_TBN_RE.exec(html.slice(at, at + 800))?.[0];
	return match ? unescapeGoogleImageData(match) : "";
};
const fillGoogleImageInfo = (info: GoogleImageMeta, fields: any): void => {
	if (!Array.isArray(fields)) return;
	if (typeof fields[3] === "string") info.pageTitle = fields[3];
	for (const value of fields) {
		if (typeof value === "string") {
			if (value.includes("about-this-image")) {
				info.aboutImageUrl ??= value;
			} else if (/^https?:\/\//i.test(value)) {
				if (!value.includes("/translate?") && !GOOGLE_IMAGE_HOST_RE.test(value)) info.pageUrl ??= value;
			} else if (/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(value)) {
				info.domain ??= value;
			} else if (value.includes(" - ") && value !== info.pageTitle) {
				info.siteName ??= value;
			}
			continue;
		}
		if (Array.isArray(value) && typeof value[0] === "string" && /^https?:\/\//i.test(value[0])) {
			if (!GOOGLE_IMAGE_HOST_RE.test(value[0])) info.pageUrl ??= value[0];
			if (typeof value[1] === "string" && !/^https?:\/\//i.test(value[1])) info.language ??= value[1];
		}
	}
};
const extractGoogleImageEntries = (
	html: string,
): Array<{
	key: string;
	thumb: string;
	thumbW: number;
	thumbH: number;
	original: string;
	info: GoogleImageMeta;
}> => {
	const js = lensUnescapeJs(html);
	const out: Array<{
		key: string;
		thumb: string;
		thumbW: number;
		thumbH: number;
		original: string;
		info: GoogleImageMeta;
	}> = [];
	GOOGLE_IMG_ENTRY_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = GOOGLE_IMG_ENTRY_RE.exec(js))) {
		const wrapped = !!m[2];
		const start = m.index + m[0].length - (wrapped ? 6 : 3);
		let depth = 0;
		let inStr = false;
		let esc = false;
		let end = -1;
		for (let i = start; i < js.length && i - start < 20000; i++) {
			const ch = js[i];
			if (inStr) {
				if (esc) esc = false;
				else if (ch === "\\") esc = true;
				else if (ch === '"') inStr = false;
			} else if (ch === '"') inStr = true;
			else if (ch === "[") depth++;
			else if (ch === "]" && --depth === 0) {
				end = i + 1;
				break;
			}
		}
		if (end < 0) continue;
		try {
			const parsed = JSON.parse(js.slice(start, end));
			// Newer payloads wrap the entry as [1, [0, ...]]; unwrap before reading.
			const entry = Array.isArray(parsed?.[1]) ? parsed[1] : parsed;
			if (!Array.isArray(entry)) continue;
			const triples = entry.filter((x: any) => Array.isArray(x) && typeof x[0] === "string" && HTTP_URL_RE.test(x[0]));
			const thumbT = triples.find((t: any[]) => /tbn:/.test(String(t[0]))) || triples[0] || [];
			const origT = triples.find((t: any[]) => t !== thumbT) || [];
			if (typeof thumbT[0] !== "string" || !thumbT[0]) continue;
			const holder = entry.find((x: any) => x && typeof x === "object" && !Array.isArray(x) && "2003" in x);
			const info: GoogleImageMeta = {};
			if (typeof origT[0] === "string" && origT[0]) info.originalUrl = origT[0];
			const m2000 = holder?.["2000"];
			if (Array.isArray(m2000) && typeof m2000[2] === "string") info.imageSize = m2000[2];
			fillGoogleImageInfo(info, holder?.["2003"]);
			out.push({
				key: m[1],
				thumb: thumbT[0],
				thumbW: Number(thumbT[1]) || 0,
				thumbH: Number(thumbT[2]) || 0,
				original: typeof origT[0] === "string" ? origT[0] : "",
				info,
			});
		} catch {}
	}
	return out;
};
const googleImageEntryAgrees = (cardHtml: string, orig: string): boolean | null => {
	const site = (GOOGLE_SITE_SPAN_RE.exec(cardHtml)?.[1] || "").toLowerCase().replace(/[^a-z0-9]/g, "");
	let host = "";
	try {
		host = new URL(orig).hostname.toLowerCase().replace(/^www\./, "");
	} catch {
		return null;
	}
	if (!site || !host) return null;
	if (host.includes(site) || site.includes(host.split(".")[0])) return true;
	return host.split(".").some((p) => p.length > 3 && site.includes(p));
};
export const parseGoogleImageItems = (html: string): any[] => {
	// Markup may rotate: positional pairing self-checks via the agreement gate with legacy fallback.
	const { byToken } = parseGoogleImageMeta(html);
	const raw: any[] = [];
	const seen = new Set<string>();
	GOOGLE_CARD_RE.lastIndex = 0;
	const starts: number[] = [];
	let cm: RegExpExecArray | null;
	while ((cm = GOOGLE_CARD_RE.exec(html))) starts.push(cm.index);
	const wins: string[] = starts.map((s, i) => html.slice(s, i + 1 < starts.length ? starts[i + 1] : s + 20000));
	const imgOf = (cardHtml: string): { src: string; imgId: string; alt: string } => {
		let fallback = { src: "", imgId: "", alt: "" };
		for (const m of cardHtml.matchAll(/<img\b[^>]*>/g)) {
			const tag = m[0];
			GOOGLE_ATTR_RE.lastIndex = 0;
			let src = "";
			let imgId = "";
			let alt = "";
			let am: RegExpExecArray | null;
			while ((am = GOOGLE_ATTR_RE.exec(tag))) {
				if (am[1] === "src") src = am[2];
				else if (am[1] === "id") imgId = am[2];
				else if (am[1] === "alt") alt = am[2];
			}
			if (!imgId) continue;
			if (alt.replace(WS_COLLAPSE_RE, " ").trim()) return { src, imgId, alt };
			if (!fallback.imgId) fallback = { src, imgId, alt };
		}
		return fallback;
	};
	const googleImagePreviewUrl = (html: string): string => {
		for (const m of html.matchAll(/https?:\/\/[^"'\\ <)]+/g)) {
			const url = m[0].replace(/&amp;/g, "&");
			if (/gstatic|google\.com|googleusercontent|g\.co\/|w3\.org|schema\.org|gmpg\.org/i.test(url)) continue;
			return url;
		}
		return "";
	};

	const pushItem = (title: string, src: string, imgId: string, info: GoogleImageMeta | undefined, trackingUrl: string, displayUrl = ""): void => {
		if (!HTTP_URL_RE.test(src) || !title) return;
		const token = src.split("tbn:")[1]?.split(/&/)[0] ?? "";
		const dkey = token || src;
		if (seen.has(dkey)) return;
		seen.add(dkey);
		const hash = imgId.replace(/^dimg_/, "").replace(/_\d+$/, "");
		const pageUrl = displayUrl || info?.pageUrl;
		raw.push({
			title,
			href: src,
			...(imgId ? { id: imgId } : {}),
			...(hash ? { hash } : {}),
			...(info?.originalUrl ? { originalImageUrl: info.originalUrl } : {}),
			...(info?.pageTitle ? { pageTitle: info.pageTitle } : {}),
			...(info?.siteName ? { siteName: info.siteName } : {}),
			...(info?.domain ? { domain: info.domain } : {}),
			...(pageUrl ? { pageUrl } : {}),
			...(info?.language ? { language: info.language } : {}),
			...(info?.aboutImageUrl ? { aboutImageUrl: info.aboutImageUrl } : {}),
			...(info?.imageSize ? { imageSize: info.imageSize } : {}),
			...(info?.domain ? { iconDomain: info.domain } : {}),
			...(trackingUrl ? { trackingUrl } : {}),
		});
	};
	const bootEntries = extractGoogleImageEntries(html);
	const byKey = new Map<string, (typeof bootEntries)[number]>();
	for (const e of bootEntries) byKey.set(e.key, e);
	// Newer payloads order cards differently from entries, so pair by the
	// jsdata key carried on the card instead of by position.
	const cardKey = (cardHtml: string): string => {
		let key = "";
		for (const mm of cardHtml.matchAll(/jsdata="([^"]+)"/g)) {
			for (const part of mm[1].split(";")) {
				const k = part.trim();
				if (byKey.has(k)) key = k;
			}
		}
		return key;
	};
	let keyed = 0;
	for (const w of wins) if (cardKey(w)) keyed++;
	const pairedByKey = wins.length > 0 && keyed / wins.length >= 0.5;
	let paired = false;
	if (!pairedByKey && bootEntries.length === wins.length && wins.length > 0) {
		let agree = 0;
		let checkable = 0;
		for (let i = 0; i < wins.length; i++) {
			const verdict = googleImageEntryAgrees(wins[i], bootEntries[i].original);
			if (verdict === null) continue;
			checkable++;
			if (verdict) agree++;
		}
		paired = checkable > 0 && agree / checkable >= 0.5;
	}
	const previews = wins.map((w) => googleImagePreviewUrl(w));
	const leadingPreview = googleImagePreviewUrl(html.slice(Math.max(0, starts[0] - 12000), starts[0]));
	const displayUrlFor = (i: number): string => {
		const candidate = i > 0 ? previews[i - 1] : leadingPreview;
		if (!candidate) return "";
		return googleImageEntryAgrees(wins[i], candidate) === false ? "" : candidate;
	};
	if (pairedByKey || paired) {
		for (let i = 0; i < wins.length; i++) {
			const { imgId, alt } = imgOf(wins[i]);
			const entryKey = imgId.replace(/^dimg_/, "").replace(/_(\d+)$/, "$1");
			const e = byKey.get(entryKey) ?? (pairedByKey ? byKey.get(cardKey(wins[i])) : bootEntries[i]);
			if (!e) continue;
			const title = alt.replace(WS_COLLAPSE_RE, " ").trim();
			const trackingUrl = findGoogleTrackingUrl(html, starts[i], wins[i]);
			pushItem(title, e.thumb, imgId, { ...e.info, originalUrl: e.original || e.info.originalUrl }, trackingUrl, displayUrlFor(i));
		}
		return raw;
	}
	for (let i = 0; i < wins.length; i++) {
		const cardHtml = wins[i];
		const { src: rawSrc, imgId, alt } = imgOf(cardHtml);
		let src = rawSrc;
		if (!HTTP_URL_RE.test(src)) src = findGoogleDeferredImage(html, cardHtml);
		const title = alt.replace(WS_COLLAPSE_RE, " ").trim();
		const token = src.split("tbn:")[1]?.split(/&/)[0] ?? "";
		const info = token ? byToken.get(token) : undefined;
		const trackingUrl = findGoogleTrackingUrl(html, starts[i], cardHtml);
		pushItem(title, src, imgId, info, trackingUrl, displayUrlFor(i));
	}
	return raw;
};
const googleCloakLocation = (res: any): string => {
	try {
		const headers = res?.headers || {};
		for (const k of Object.keys(headers)) {
			if (k.toLowerCase() === "location") return String((headers as any)[k] || "");
		}
	} catch {}
	return "";
};
const resolveGoogleWebUrls = async (raw: any[], limit = 10, urlKey = "url"): Promise<any[]> => {
	const sliced = raw.slice(0, limit);
	const resolveOne = async (item: any): Promise<string | null> => {
		const href = item.href;
		if (HTTP_URL_RE.test(href)) return href;
		// Fast path: Google's <cite> already shows the final URL. Resolving the
		// opaque /goto?url= token over the network costs a round-trip per result
		// (~1.5s for 10) and almost always lands on the same URL.
		if (item.citeUrl && HTTP_URL_RE.test(item.citeUrl)) return item.citeUrl;
		if (!GOOGLE_GOTO_RE.test(href)) return null;
		const target = `https://www.google.com${href}`;
		try {
			googleWebCloakSyncCookies();
			const res: any = await googleWebCloak.get(target, {
				headers: { Referer: "https://www.google.com/" },
				fetchMode: "navigate",
				allowRedirects: false,
			});
			mergeGoogleCloakCookies(res?.cookies);
			const loc = googleCloakLocation(res);
			if (HTTP_URL_RE.test(loc)) return loc;
		} catch {}
		try {
			const r = await fetch(target, {
				headers: {
					Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
					"Accept-Language": "en-US,en;q=0.9",
					"User-Agent": googleWebUA,
					Referer: "https://www.google.com/",
					"Sec-Fetch-Site": "same-origin",
					"Sec-Fetch-Mode": "navigate",
					"Sec-Fetch-Dest": "document",
					...(googleWebJar() ? { Cookie: googleWebJar() } : {}),
				},
				redirect: "manual",
				signal: AbortSignal.timeout(15000),
			});
			await r.text().catch(() => {});
			const loc = r.headers.get("location") ?? "";
			if (HTTP_URL_RE.test(loc)) return loc;
		} catch {}
		return null;
	};
	const resolved = await Promise.all(sliced.map((s) => resolveOne(s)));
	const items: any[] = [];
	const seen = new Set<string>();
	sliced.forEach((item, idx) => {
		const url = HTTP_URL_RE.test(item.href) ? item.href : resolved[idx] || item.citeUrl || null;
		if (url && seen.has(url)) return;
		if (url) seen.add(url);
		const { href: _href, iconDomain: _iconDomain, citeUrl: _citeUrl, ...rest } = item;
		let iconUrl = "";
		try {
			const host = typeof item.iconDomain === "string" && item.iconDomain ? item.iconDomain : url ? new URL(url).hostname : "";
			if (host) iconUrl = `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
		} catch {}
		items.push({
			...rest,
			[urlKey]: url,
			...(iconUrl ? { iconUrl } : {}),
			...(GOOGLE_GOTO_RE.test(item.href) ? { trackingUrl: `https://www.google.com${item.href}` } : {}),
		});
	});
	return items;
};
const isGoogleWebChallenged = (html: string, finalUrl = "", imageSearch = false): boolean => finalUrl.includes("/sorry/") || html.includes("detected unusual traffic") || (html.includes("enablejs") && (imageSearch ? !html.includes('jsname="PNoEC"') : !html.includes("yuRUbf")));
const isGoogleSafeSearchHidden = (html: string): boolean => /hidden by safesearch|disembunyikan oleh safesearch/i.test(html);
// SafeSearch hides server-side; signed setprefs link flips safeui=off for this jar.
// Returns items on bypass, [] when network-enforced, null when not a SafeSearch wall/no signature.
const bypassGoogleSafeSearch = async (html: string, searchUrl: string, parse: (html: string) => any[] = parseGoogleWebItems, limit = 10, urlKey = "url"): Promise<any[] | null> => {
	if (!isGoogleSafeSearchHidden(html)) return null;
	const sig = html.match(/\/setprefs\?sig=([A-Za-z0-9\-_%]+)/)?.[1];
	if (!sig) return null;
	try {
		const jar = googleWebJar();
		const sp = await fetch(`https://www.google.com/setprefs?sig=${sig}${parGoogle}`, {
			headers: {
				Accept: "*/*",
				"User-Agent": googleWebUA,
				Referer: "https://www.google.com/",
				...(jar ? { Cookie: jar } : {}),
			},
			redirect: "manual",
			signal: AbortSignal.timeout(15000),
		});
		await sp.text().catch(() => {});
		mergeGoogleWebCookies(sp);
		const retry = await fetch(searchUrl, {
			headers: {
				Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
				"Accept-Language": "en-US,en;q=0.9",
				"User-Agent": googleWebUA,
				Referer: "https://www.google.com/",
				Cookie: googleWebJar(),
			},
			redirect: "manual",
			signal: AbortSignal.timeout(20000),
		});
		mergeGoogleWebCookies(retry);
		if (retry.status !== 200) return [];
		return await resolveGoogleWebUrls(parse(await retry.text()), limit, urlKey);
	} catch {
		return [];
	}
};
const googleWebCloakSyncCookies = (): void => {
	const jar = googleWebJar();
	for (const part of jar.split("; ")) {
		const at = part.indexOf("=");
		if (at > 0) {
			const name = part.slice(0, at);
			const value = part.slice(at + 1);
			try {
				googleWebCloak.setCookie(name, value, {
					domain: ".google.com",
					path: "/",
					secure: true,
					httpOnly: true,
					sameSite: "Lax",
				});
			} catch {}
		}
	}
};
const mergeGoogleCloakCookies = (cookies: any[] | undefined): void => {
	if (!cookies?.length) return;
	const record: Record<string, string> = {};
	for (const cookie of cookies) {
		if (cookie?.name) {
			record[cookie.name] = String(cookie.value ?? "");
			try {
				googleWebCloak.setCookie(cookie.name, String(cookie.value ?? ""), {
					domain: cookie.domain || ".google.com",
					path: cookie.path || "/",
					secure: !!cookie.secure,
					httpOnly: !!cookie.httpOnly,
					sameSite: cookie.sameSite || "Lax",
				});
			} catch {}
		}
	}
	mergeGoogleTrustCookies(record);
};
const googleWebCloakAcquire = (): Promise<void> => {
	if (googleWebCloakActive < GOOGLE_WEB_CLOAK_CONCURRENCY) {
		googleWebCloakActive++;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => googleWebCloakQueue.push(resolve));
};
const googleWebCloakRelease = (): void => {
	const next = googleWebCloakQueue.shift();
	if (next) next();
	else googleWebCloakActive--;
};
const googleWebCloakGet = async (url: string): Promise<any> => {
	await googleWebCloakAcquire();
	try {
		googleWebCloakSyncCookies();
		return await googleWebCloak.get(url, {
			headers: { Referer: "https://www.google.com/" },
			fetchMode: "navigate",
		});
	} finally {
		googleWebCloakRelease();
	}
};
const googleWebCloakFetch = async (url: string, retryOn429 = true): Promise<{ html: string; finalUrl: string; status: number } | null> => {
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const res: any = await googleWebCloakGet(url);
			mergeGoogleCloakCookies(res?.cookies);
			const status = Number(res?.statusCode ?? 0);
			const finalUrl = String(res?.finalUrl ?? url);
			if (status === 200) return { html: String(res.text ?? ""), finalUrl, status };
			// 429/403: retry immediately, no backoff. Anything else is a hard answer.
			if ((status === 429 || status === 403) && retryOn429 && attempt < 2) continue;
			return { html: "", finalUrl, status };
		} catch {}
	}
	return null;
};
// Drives the bridge once to collect challenge cookies. Web results ship in the
// first response, so the bridge stops at `domcontentloaded`; images wait for
// `load` because their thumbnails are deferred until the DOM renders.
const googleWebSolve = async (url: string, imageSearch = false): Promise<any | null> => {
	const res = await browserRequest({
		url,
		fetcherType: "stealthy",
		headers: googleWebJar() ? { Cookie: googleWebJar() } : undefined,
		googleSearch: true,
		googleSolve: true,
		googleImage: imageSearch,
		extractHtml: true,
		timeoutMs: 45000,
	});
	mergeGoogleTrustCookies(res?.cookies);
	if (!res?.success || !res.html) {
		return null;
	}
	return res;
};
const googleWebSolveCold = async (url: string, imageSearch = false): Promise<any | null> => {
	if (googleTrustIsFresh()) return null;
	if (googleWebSolveInflight) {
		await googleWebSolveInflight;
		return googleTrustIsFresh() ? null : googleWebSolve(url, imageSearch);
	}
	googleWebSolveInflight = (async () => {
		try {
			return await googleWebSolve(url, imageSearch);
		} catch {
			return null;
		}
	})();
	try {
		return await googleWebSolveInflight;
	} finally {
		googleWebSolveInflight = null;
	}
};
const googleWebSearchFor = async (query: string, url: string, parse: (html: string) => any[] = parseGoogleWebItemsSmart, limit = 10, urlKey = "url"): Promise<any> => {
	if (!query) return null;

	const imageSearch = parse === parseGoogleImageItems;
	const finish = async (html: string, finalUrl = ""): Promise<any | null> => {
		const items = await resolveGoogleWebUrls(parse(html), limit, urlKey);
		if (items.length) return { total: items.length, data: items };
		const bypassed = await bypassGoogleSafeSearch(html, url, parse, limit, urlKey);
		if (bypassed) {
			const data = bypassed.slice(0, limit);
			if (data.length) return { total: data.length, data };
			return { error: "Google SafeSearch hid the results for this query" };
		}
		if (isGoogleWebChallenged(html, finalUrl, imageSearch)) return null;
		return { data: null };
	};

	try {
		// A single image hit usually means an unfamiliar deferred-thumbnail layout
		// the parser could not pair; the bridge renders it, so treat it as a miss.
		const weak = (out: any): boolean => imageSearch && Array.isArray(out?.data) && out.data.length < 2;

		// 1. Cold jar (no NID): bridge first - the only way to earn trust cookies.
		if (!googleTrustIsFresh()) {
			const solved = await googleWebSolveCold(url, imageSearch);
			if (solved?.html) {
				const out = await finish(solved.html, solved.url ?? "");
				if (out && !weak(out)) return out;
			}
		}

		// 2. Warm jar: httpcloak primary (jar synced in, response cookies merged back).
		const cloak = await googleWebCloakFetch(url);
		if (cloak?.status === 200) {
			const out = await finish(cloak.html, cloak.finalUrl);
			if (out && !weak(out)) return out;
		}

		// 3. SearchGuard/challenge: bridge solve (harvests cookies), use its results if usable.
		const solved = googleTrustIsFresh() ? await googleWebSolve(url, imageSearch) : await googleWebSolveCold(url, imageSearch);
		if (solved?.html) {
			const out = await finish(solved.html, solved.url ?? "");
			if (out && !weak(out)) return out;
		}

		// 4. httpcloak retry with bridge-harvested jar.
		const retry = await googleWebCloakFetch(url);
		if (retry?.status === 200) {
			const out2 = await finish(retry.html, retry.finalUrl);
			if (out2) return out2;
		}

		return { error: "Google asking to verify you're not a bot" };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const googleWebSearch = async (query: string): Promise<any> => googleWebSearchFor(query, `https://www.google.com/search?q=${encodeURIComponent(query)}&udm=web`);
export const googleImgWebSearch = async (query: string, filters?: { size?: string; color?: string; imgtype?: string; time?: string }): Promise<any> => {
	const tbsParts = ["imgo:1"];
	if (filters?.size) tbsParts.push(filters.size);
	if (filters?.color) tbsParts.push(filters.color);
	if (filters?.imgtype) tbsParts.push(filters.imgtype);
	if (filters?.time) tbsParts.push(filters.time);
	return googleWebSearchFor(query, `https://www.google.com/search?q=${encodeURIComponent(query)}&udm=2&tbm=isch&tbs=${tbsParts.join(",")}`, parseGoogleImageItems, 100, "imageUrl");
};
const yahooDecodeResultUrl = (href: string): string | null => {
	if (!href) return null;
	const ru = /\/RU=([^/]+)\//.exec(href)?.[1];
	if (ru) {
		try {
			const decoded = decodeURIComponent(ru);
			return /^https?:\/\//i.test(decoded) ? decoded : null;
		} catch {
			return null;
		}
	}
	return /^https?:\/\//i.test(href) ? href : null;
};
const yahooBlockText = (block: string, re: RegExp): string =>
	decodeHTML((re.exec(block)?.[1] || "").replace(TAG_STRIP_RE, ""))
		.replace(WS_COLLAPSE_RE, " ")
		.trim();
const yahooResultBlocks = (html: string, re: RegExp, sliceSize: number): string[] => {
	re.lastIndex = 0;
	const starts: number[] = [];
	let m: RegExpExecArray | null;
	while ((m = re.exec(html))) starts.push(m.index);
	return starts.map((s, i) => html.slice(s, i + 1 < starts.length ? starts[i + 1] : s + sliceSize));
};
// richAlgo blocks carry sitelinks: title, description, nested deep links.
const yahooParseSitelinks = (block: string): any[] => {
	const altStart = block.indexOf("alternative-links");
	if (altStart < 0) return [];
	const alt = block.slice(altStart, altStart + 20000);
	const titleRe = /<a[^>]*class="[^"]*algo-sitelink-title[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
	const titles = [...alt.matchAll(titleRe)];
	const out: any[] = [];
	for (let i = 0; i < titles.length; i++) {
		const m = titles[i];
		const seg = alt.slice(m.index ?? 0, i + 1 < titles.length ? (titles[i + 1].index ?? alt.length) : alt.length);
		const url = yahooDecodeResultUrl(decodeHTML(m[1]));
		const title = decodeHTML(m[2].replace(TAG_STRIP_RE, "")).replace(WS_COLLAPSE_RE, " ").trim();
		if (!url || !title) continue;
		const description = decodeHTML((/<p><span[^>]*>([\s\S]*?)<\/span><\/p>/.exec(seg)?.[1] || "").replace(TAG_STRIP_RE, ""))
			.replace(WS_COLLAPSE_RE, " ")
			.trim();
		const links: any[] = [];
		const linkRe = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
		let lm: RegExpExecArray | null;
		let seenTitle = false;
		while ((lm = linkRe.exec(seg))) {
			if (!seenTitle) {
				seenTitle = true;
				continue;
			}
			const linkUrl = yahooDecodeResultUrl(decodeHTML(lm[1]));
			const linkTitle = decodeHTML(lm[2].replace(TAG_STRIP_RE, "")).replace(WS_COLLAPSE_RE, " ").trim();
			if (linkUrl && linkTitle) links.push({ title: linkTitle, url: linkUrl });
		}
		out.push({
			title,
			url,
			...(description ? { description } : {}),
			...(links.length ? { links } : {}),
		});
	}
	return out;
};
export const parseYahooWebItems = (html: string): any[] => {
	const webStart = html.indexOf('<div id="web"');
	const webEnd = html.indexOf('<div id="right"');
	const web = webStart >= 0 ? html.slice(webStart, webEnd > webStart ? webEnd : webStart + 200000) : html;
	const raw: any[] = [];
	for (const block of yahooResultBlocks(web, YAHOO_WEB_RESULTS_RE, 9000)) {
		const url = yahooDecodeResultUrl(decodeHTML(/<a[^>]*href="([^"]+)"/.exec(block)?.[1] || ""));
		if (!url) continue;
		const title = yahooBlockText(block, /<h3[^>]*>([\s\S]*?)<\/h3>/);
		if (!title) continue;
		const siteName = yahooBlockText(block, /<span class="fc-141414 d-b">([\s\S]*?)<\/span>/);
		const snippet = yahooBlockText(block, /<div class="compText[^"]*"[^>]*>([\s\S]*?)<\/div>/);
		const displayUrl = decodeHTML(/<span class="fc-141414 d-b">[\s\S]*?<\/span>([^<]*)<\/span>/.exec(block)?.[1] || "")
			.replace(WS_COLLAPSE_RE, " ")
			.trim();
		const imgTag = /<img[^>]*>/.exec(block)?.[0] || "";
		const favicon = /src="([^"]+)"/.exec(imgTag)?.[1] || "";
		const sitelinks = yahooParseSitelinks(block);
		raw.push({
			title,
			url,
			...(siteName ? { siteName } : {}),
			...(displayUrl ? { displayUrl } : {}),
			...(snippet ? { snippet } : {}),
			...(favicon ? { favicon } : {}),
			...(sitelinks.length ? { sitelinks } : {}),
		});
	}
	const seen = new Set<string>();
	return raw.filter((item) => (seen.has(item.url) ? false : (seen.add(item.url), true)));
};
export const parseYahooImageItems = (html: string): any[] => {
	const listStart = html.indexOf("image-results__list");
	const list = listStart >= 0 ? html.slice(listStart, listStart + 400000) : html;
	const raw: any[] = [];
	for (const block of yahooResultBlocks(list, YAHOO_IMAGE_TILE_RE, 4000)) {
		const imageUrl = decodeHTML(/data-origurl="([^"]+)"/.exec(block)?.[1] || "");
		if (!HTTP_URL_RE.test(imageUrl)) continue;
		const pageUrl = decodeHTML(/data-referenceurl="([^"]+)"/.exec(block)?.[1] || "");
		const imgTag = /<img[^>]*>/.exec(block)?.[0] || "";
		const thumbnailUrl = decodeHTML(/src="([^"]+)"/.exec(imgTag)?.[1] || "");
		const title = yahooBlockText(block, /<p class="[^"]*\btile-title\b[^"]*"[^>]*>([\s\S]*?)<\/p>/);
		const domain = yahooBlockText(block, /<p class="[^"]*\btile-domain\b[^"]*"[^>]*>([\s\S]*?)<\/p>/);
		let width: number | undefined;
		let height: number | undefined;
		try {
			const meta = JSON.parse(decodeHTML(/data-meta="([^"]+)"/.exec(block)?.[1] || "{}"));
			if (Number.isFinite(meta?.ow)) width = meta.ow;
			if (Number.isFinite(meta?.oh)) height = meta.oh;
		} catch {}
		if (!width || !height) {
			const size = /(\d+)\s*x\s*(\d+)/.exec(yahooBlockText(block, /<p class="[^"]*\btile-more-detail\b[^"]*"[^>]*>([\s\S]*?)<\/p>/));
			if (size) {
				width = Number(size[1]);
				height = Number(size[2]);
			}
		}
		raw.push({
			title,
			imageUrl,
			...(thumbnailUrl ? { thumbnailUrl } : {}),
			...(pageUrl ? { pageUrl } : {}),
			...(domain ? { domain } : {}),
			...(width ? { width } : {}),
			...(height ? { height } : {}),
		});
	}
	const seen = new Set<string>();
	return raw.filter((item) => (seen.has(item.imageUrl) ? false : (seen.add(item.imageUrl), true)));
};
// Related searches: AlsoTry_N tiles on images, AlsoTry tables on web.
export const yahooParseRelated = (html: string, imageMode: boolean): any[] => {
	const anchor = imageMode ? 'id="results"' : '<div id="web"';
	const start = html.indexOf(anchor);
	const scope = start >= 0 ? html.slice(start, start + 120000) : html;
	const marker = imageMode ? "AlsoTry_N" : "AlsoTry";
	const i = scope.indexOf(marker);
	if (i < 0) return [];
	const section = scope.slice(i, i + 20000);
	const out: any[] = [];
	const seen = new Set<string>();
	if (imageMode) {
		const tileRe = /<li class="[^"]*\bpla-item\b[^"]*"[^>]*>([\s\S]*?)<\/li>/g;
		let m: RegExpExecArray | null;
		while ((m = tileRe.exec(section))) {
			const tile = m[1];
			const href = decodeHTML(/<a[^>]*href="([^"]+)"/.exec(tile)?.[1] || "");
			const title = yahooBlockText(tile, /<p class="[^"]*"[^>]*>([\s\S]*?)<\/p>/);
			if (!href || !title || seen.has(title)) continue;
			seen.add(title);
			const thumb = decodeHTML(/<img[^>]*src="([^"]+)"/.exec(tile)?.[1] || "");
			out.push({ title, url: href, ...(thumb ? { thumbnailUrl: thumb } : {}) });
		}
	} else {
		const linkRe = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
		let m: RegExpExecArray | null;
		while ((m = linkRe.exec(section))) {
			const href = decodeHTML(m[1]);
			const title = decodeHTML(m[2].replace(TAG_STRIP_RE, "")).replace(WS_COLLAPSE_RE, " ").trim();
			if (!title || !href.includes("search.yahoo.com/search") || !href.includes("p=") || seen.has(title)) continue;
			seen.add(title);
			out.push({ title, url: href });
		}
	}
	return out.slice(0, 10);
};
const yahooCloakSession = (): any => {
	if (!yahooCloakSessionRef) {
		yahooCloakSessionRef = new HttpcloakSession({
			preset: HttpcloakPreset.FIREFOX_LATEST_LINUX,
			httpVersion: "h2",
			timeout: 30,
		});
	}
	try {
		yahooCloakSessionRef.setCookie("guccounter", "1", {
			domain: ".yahoo.com",
			path: "/",
			secure: true,
		});
		// vm=p = "Off - do not filter results" (r = strict, i = moderate). Without
		// this, literal queries like "nsfw" get an adultRegion notice instead of images.
		yahooCloakSessionRef.setCookie("sB", "vm=p&pn=10&rw=new&v=1&userset=true", {
			domain: ".yahoo.com",
			path: "/",
			secure: true,
		});
	} catch {}
	return yahooCloakSessionRef;
};
const mergeYahooCloakCookies = (cookies: any[] | undefined): void => {
	if (!cookies?.length || !yahooCloakSessionRef) return;
	for (const cookie of cookies) {
		if (!cookie?.name) continue;
		try {
			yahooCloakSessionRef.setCookie(cookie.name, String(cookie.value ?? ""), {
				domain: cookie.domain || ".yahoo.com",
				path: cookie.path || "/",
				secure: !!cookie.secure,
				httpOnly: !!cookie.httpOnly,
				sameSite: cookie.sameSite || "Lax",
			});
		} catch {}
	}
};
const yahooCloakAcquire = (): Promise<void> => {
	if (yahooCloakActive < YAHOO_CLOAK_CONCURRENCY) {
		yahooCloakActive++;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => yahooCloakQueue.push(resolve));
};
const yahooCloakRelease = (): void => {
	const next = yahooCloakQueue.shift();
	if (next) next();
	else yahooCloakActive--;
};
const yahooCloakFetch = async (url: string): Promise<{ html: string; status: number } | null> => {
	await yahooCloakAcquire();
	try {
		const res: any = await yahooCloakSession().get(url, {
			headers: {
				Referer: "https://search.yahoo.com/",
				"Accept-Language": "en-US,en;q=0.9",
			},
			fetchMode: "navigate",
		});
		mergeYahooCloakCookies(res?.cookies);
		return {
			html: String(res?.text ?? ""),
			status: Number(res?.statusCode ?? 0),
		};
	} catch {
		return null;
	} finally {
		yahooCloakRelease();
	}
};
const yahooSearchFor = async (url: string, parse: (html: string) => any[], limit: number, parseRelated?: (html: string) => any[]): Promise<any> => {
	try {
		const res = await yahooCloakFetch(url);
		if (!res) return null;
		if (res.status === 403) return { error: "Blocked / Challenge" };
		if (res.status === 429) return { error: "Rate-limited" };
		if (/We had temporary problems searching/i.test(res.html) && !res.html.includes("algo-sr") && !res.html.includes("image-results__list")) return { error: "Yahoo throttled this request; try again later" };
		// Yahoo replaces image results with an adultRegion notice when Safe Search is on.
		if (/class="[^"]*adultRegion[^"]*"/.test(res.html) || /Safe Search must be turned off/i.test(res.html)) return { error: "Yahoo Safe Search hid the results for this query" };
		const items = parse(res.html).slice(0, limit);
		if (!items.length) return { error: "Yahoo did not return results; try again later" };
		const out: any = { total: items.length, data: items };
		if (parseRelated) {
			const related = parseRelated(res.html);
			if (related.length) out.related = related;
		}
		return out;
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const yahooWebSearch = async (query: string): Promise<any> => yahooSearchFor(`https://search.yahoo.com/search?p=${encodeURIComponent(query)}&nojs=1`, parseYahooWebItems, 10, (html) => yahooParseRelated(html, false));
export const yahooImageSearch = async (query: string): Promise<any> => yahooSearchFor(`https://images.search.yahoo.com/search/images?p=${encodeURIComponent(query)}`, parseYahooImageItems, 20, (html) => yahooParseRelated(html, true));
export const duckSearch = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const res = await fetch(`https://duckduckgo.com/?q=${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Blocked / Challenge",
			};
		}

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const duckHtml = await res.text();
		const linkstarget = duckHtml.split("initialize('")?.[1]?.split("',")?.[0];

		const res2 = await fetch(`https://links.duckduckgo.com${linkstarget}`, {
			headers: {
				...commonHeaders,
				Accept: "*/*",
				Referer: "https://duckduckgo.com/",
				"Sec-Fetch-Dest": "script",
				"Sec-Fetch-Mode": "no-cors",
				"Sec-Fetch-Site": "same-site",
			},
		});

		if (res2.status === 403) {
			return {
				error: "Blocked / Challenge",
			};
		}

		if (res2.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		if (res2.status === 202) {
			return {
				error: "Can't process due unusual requests",
			};
		}

		const final = await res2.text();

		let instantAnswers: any = null;
		let duckbarData: any = null;
		try {
			// Parse the entity card unconditionally: deepPayload can be present but
			// answerless (e.g. "anime"), in which case duckbar.add is the only source.
			const duckbarMatch = final.match(/DDG\.duckbar\.add\((\{[\s\S]*?\})\);/);
			if (duckbarMatch) duckbarData = JSON.parse(duckbarMatch[1])?.data || null;

			const deepMatch = final.match(/DDG\.deep\.deepPayload\s*=\s*(\{[\s\S]*?\});/);
			if (deepMatch) {
				const payload = JSON.parse(deepMatch[1]);
				instantAnswers = payload?.instantAnswers?.[0]?.data || null;
			}
			if (!instantAnswers) instantAnswers = duckbarData;

			if (!instantAnswers) {
				const iaMatch = final.match(/^(\{.*?\});/);
				if (iaMatch) {
					const iaJson = JSON.parse(iaMatch[1]);
					instantAnswers = iaJson?.instantAnswers?.[0]?.data || null;
				}
			}
		} catch {}

		let organicResults: any[] = [];
		try {
			const organicMatch = final.match(/DDG\.pageLayout\) DDG\.pageLayout\.load\('d',\s*(\[[\s\S]*?\])\);/);
			if (organicMatch) {
				const parsed = JSON.parse(organicMatch[1]);
				organicResults = parsed
					.filter((r: any) => r.u)
					.map((r: any) => ({
						title: r.t || null,
						url: r.u || null,
						snippet: (r.a || "").replace(/<\/?b>/g, ""),
						domain: r.d || null,
						siteName: r.sn || null,
						icon: r.i ? `https://external-content.duckduckgo.com/ip3/${r.i}.ico` : null,
						siteLinks:
							r.l?.map((sl: any) => ({
								text: sl.text,
								url: sl.targetUrl,
								snippet: sl.snippet,
							})) || [],
						date: r.e || null,
						...(r.b ? { bang: `!${String(r.b).split("\t")[0]}` } : {}),
						...(r.c ? { canonicalUrl: r.c } : {}),
						...(r.da ? { category: r.da } : {}),
						...(r.richCaption ? { richCaption: r.richCaption } : {}),
					}));
			}
		} catch {}

		// Extract related searches from DDG.duckbar.loadModule('related_searches', {...})
		let relatedSearches: any[] = [];
		try {
			const relatedMatch = final.match(/DDG\.duckbar\.loadModule\('related_searches',\s*(\{[\s\S]*?\})\);/);
			if (relatedMatch) {
				const parsed = JSON.parse(relatedMatch[1]);
				relatedSearches =
					parsed.results?.map((r: any) => ({
						text: r.text,
						displayText: (r.display_text || "").replace(/<\/?b>/g, ""),
					})) || [];
			}
		} catch {}

		// Merge the generated answer (deepPayload) with the entity card (duckbar.add).
		let instantAnswerOut: any = null;
		if (instantAnswers || duckbarData) {
			const a = instantAnswers || {};
			const d = duckbarData || {};
			instantAnswerOut = {
				answer: a.answer ?? d.Answer ?? null,
				expandedAnswer: a.expanded_answer ?? null,
				sources: a.sources ?? [],
				query: a.query ?? query,
				...(d.Abstract ? { abstract: d.Abstract } : {}),
				...(d.AbstractText ? { abstractText: d.AbstractText } : {}),
				...(d.AbstractSource ? { abstractSource: d.AbstractSource } : {}),
				...(d.AbstractURL ? { abstractUrl: d.AbstractURL } : {}),
				...(d.AnswerType ? { answerType: d.AnswerType } : {}),
				...(d.Heading ? { heading: d.Heading } : {}),
				...(d.Entity ? { entity: d.Entity } : {}),
				...(d.Definition ? { definition: d.Definition } : {}),
				...(d.DefinitionSource ? { definitionSource: d.DefinitionSource } : {}),
				...(d.DefinitionURL ? { definitionUrl: d.DefinitionURL } : {}),
				...(d.Image ? { image: d.Image } : {}),
				...(d.ImageWidth ? { imageWidth: d.ImageWidth } : {}),
				...(d.ImageHeight ? { imageHeight: d.ImageHeight } : {}),
				...(d.OfficialWebsite ? { officialWebsite: d.OfficialWebsite } : {}),
				...(d.OfficialDomain ? { officialDomain: d.OfficialDomain } : {}),
				...(d.Infobox ? { infobox: d.Infobox } : {}),
				...(d.RelatedTopics?.length ? { relatedTopics: d.RelatedTopics } : {}),
				...(d.Type ? { type: d.Type } : {}),
			};
		}

		return {
			data: {
				instantAnswer: instantAnswerOut,
				relatedSearches,
				items: organicResults,
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const duckImageSearch = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const landingUrl = `https://duckduckgo.com/?q=${query}&iax=images&ia=images`;
		const res = await fetch(landingUrl, {
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Blocked / Challenge",
			};
		}

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const duckHtml = await res.text();
		const vqd = duckHtml.match(/vqd=['"]?([^'"&<>\\]+)/)?.[1];
		if (!vqd) {
			return {
				error: "Can't get vqd token",
			};
		}

		const imageHeaders = {
			...commonHeaders,
			Accept: "*/*",
			Referer: "https://duckduckgo.com/",
			"Sec-Fetch-Dest": "empty",
			"Sec-Fetch-Mode": "cors",
			"Sec-Fetch-Site": "same-origin",
		};

		const res2 = await fetch(`https://duckduckgo.com/i.js?o=json&q=${encodeURIComponent(query)}&l=us-en&vqd=${encodeURIComponent(vqd)}&p=-1&ct=US`, {
			headers: imageHeaders,
		});

		if (res2.status === 403) {
			return {
				error: "Blocked / Challenge",
			};
		}

		if (res2.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		if (res2.status === 202) {
			return {
				error: "Can't process due unusual requests",
			};
		}

		const response = JSON.parse(await res2.text());

		return {
			data: {
				items: response.results || [],
			},
			altData: response.query_expansions || [],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const duckVideoSearch = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const landingUrl = `https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=videos&ia=videos`;
		const res = await fetch(landingUrl, {
			headers: commonHeaders,
		});

		if (res.status === 403) {
			return {
				error: "Blocked / Challenge",
			};
		}

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const duckHtml = await res.text();
		const vqd = duckHtml.match(/vqd=['"]?([^'"&<>\\]+)/)?.[1];
		if (!vqd) {
			return {
				error: "Can't get vqd token",
			};
		}

		const videoHeaders = {
			...commonHeaders,
			Referer: landingUrl,
			"Sec-Fetch-Dest": "empty",
			"Sec-Fetch-Mode": "cors",
			"Sec-Fetch-Site": "same-origin",
		};

		const res2 = await fetch(`https://duckduckgo.com/v.js?o=json&q=${encodeURIComponent(query)}&l=us-en&vqd=${encodeURIComponent(vqd)}&p=-2&ct=US`, {
			headers: videoHeaders,
		});

		if (res2.status === 403) {
			return {
				error: "Blocked / Challenge",
			};
		}

		if (res2.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		if (res2.status === 202) {
			return {
				error: "Can't process due unusual requests",
			};
		}

		const response = JSON.parse(await res2.text());

		return {
			data: {
				items: response.results || [],
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
const bingCloakSession = (): any => {
	if (!bingCloakSessionRef) {
		bingCloakSessionRef = new HttpcloakSession({
			preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
			httpVersion: "h2",
			timeout: 30,
		});
	}
	try {
		// Keep SafeSearch off even if Bing re-issues a default SRCHHPGUSR later.
		bingCloakSessionRef.setCookie("SRCHHPGUSR", "SRCHLANG=en&ADLT=OFF", {
			domain: ".bing.com",
			path: "/",
			secure: true,
		});
	} catch {}
	return bingCloakSessionRef;
};
const mergeBingCloakCookies = (cookies: any[] | undefined): void => {
	if (!cookies?.length || !bingCloakSessionRef) return;
	for (const cookie of cookies) {
		if (!cookie?.name || cookie.name === "SRCHHPGUSR") continue;
		try {
			bingCloakSessionRef.setCookie(cookie.name, String(cookie.value ?? ""), {
				domain: cookie.domain || ".bing.com",
				path: cookie.path || "/",
				secure: !!cookie.secure,
				httpOnly: !!cookie.httpOnly,
				sameSite: cookie.sameSite || "Lax",
			});
		} catch {}
	}
};
const bingCloakAcquire = (): Promise<void> => {
	if (bingCloakActive < BING_CLOAK_CONCURRENCY) {
		bingCloakActive++;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => bingCloakQueue.push(resolve));
};
const bingCloakRelease = (): void => {
	const next = bingCloakQueue.shift();
	if (next) next();
	else bingCloakActive--;
};
const bingCloakFetch = async (url: string): Promise<{ html: string; status: number } | null> => {
	await bingCloakAcquire();
	try {
		const res: any = await bingCloakSession().get(url, {
			headers: {
				Referer: "https://www.bing.com/",
				"Accept-Language": "en-US,en;q=0.9",
			},
			fetchMode: "navigate",
		});
		mergeBingCloakCookies(res?.cookies);
		return {
			html: String(res?.text ?? ""),
			status: Number(res?.statusCode ?? 0),
		};
	} catch {
		return null;
	} finally {
		bingCloakRelease();
	}
};
export const warmBingCookies = async (): Promise<boolean> => {
	try {
		const res: any = await bingCloakSession().get("https://www.bing.com/", {
			headers: {
				Referer: "https://www.bing.com/?cc=sg&setlang=en",
				"Accept-Language": "en-US,en;q=0.9",
			},
			fetchMode: "navigate",
		});
		mergeBingCloakCookies(res?.cookies);
		const ok = Number(res?.statusCode) === 200;
		if (ok) console.log("[Bing] cookies collected");
		else console.warn("[Bing] warmup status:", res?.statusCode);
		return ok;
	} catch (e) {
		console.warn("[Bing] warmup failed:", String(e).slice(0, 200));
		return false;
	}
};
export const bingImageSearch = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const url = `https://www.bing.com/images/search?q=${encodeURIComponent(query)}&form=HDRSC3&adlt=off&cc=sg&mkt=sg-SG`;
		const res = await bingCloakFetch(url);
		if (!res) return null;

		if (res.status !== 200) {
			console.error("bingImageSearch failed", res.status);
			return { error: "Upstream failed" };
		}

		const html = res.html;

		if (/(?:you are not a robot|captcha|verify your identity)/i.test(html) && /class="iusc"/.test(html) === false) {
			return { error: "Bing asking to verify you're not a bot" };
		}

		const numOrNull = (value: string | undefined): number | null => {
			if (value === undefined || value === "") return null;
			const parsed = Number(value);
			return Number.isFinite(parsed) ? parsed : null;
		};
		const absoluteBingUrl = (value: string | undefined): string | null => {
			if (!value) return null;
			const decoded = decodeHTML(value);
			if (/^https?:\/\//i.test(decoded)) return decoded;
			return `https://www.bing.com${decoded.startsWith("/") ? "" : "/"}${decoded}`;
		};
		const hostnameOrNull = (value: unknown): string | null => {
			if (typeof value !== "string" || !value) return null;
			try {
				return new URL(value).hostname || null;
			} catch {
				return null;
			}
		};
		const extractSerpData = (tagHtml: string, block: string, raw: any) => {
			const href = tagHtml.match(/\bhref="([^"]*)"/)?.[1];
			const detailUrl = absoluteBingUrl(href);
			const label = tagHtml.match(/\baria-label="([^"]*)"/)?.[1];
			const imgTag = block.match(/<img\b[^>]*>/)?.[0] || "";
			const thumbSrc = imgTag.match(/\bdata-src="([^"]*)"/)?.[1] || imgTag.match(/\bsrc="([^"]*)"/)?.[1];
			const dimensions = block.match(/class="nowrap"[^>]*>([^<]*)</)?.[1];
			const dimensionMatch = dimensions ? decodeHTML(dimensions).match(/(\d+)\s*[×xX]\s*(\d+)/) : null;
			const domain = block.match(/lnkw[\s\S]*?<a\b[^>]*\btitle="([^"]*)"/)?.[1];
			const favicon = block.match(/rms_iac[\s\S]*?\bdata-src="([^"]*)"/)?.[1];
			return {
				title: label ? decodeHTML(label) : null,
				idpos: numOrNull(tagHtml.match(/\bdata-idpos="([^"]*)"/)?.[1]),
				detailUrl,
				width: dimensionMatch ? Number(dimensionMatch[1]) : numOrNull(detailUrl?.match(/[?&]expw=(\d+)/)?.[1]),
				height: dimensionMatch ? Number(dimensionMatch[2]) : numOrNull(detailUrl?.match(/[?&]exph=(\d+)/)?.[1]),
				thumbUrl: thumbSrc ? decodeHTML(thumbSrc) : null,
				thumbWidth: numOrNull(imgTag.match(/\bwidth="?(\d+)"?/)?.[1]),
				thumbHeight: numOrNull(imgTag.match(/\bheight="?(\d+)"?/)?.[1]),
				sourceDomain: domain ? decodeHTML(domain) : hostnameOrNull(raw?.purl) || hostnameOrNull(raw?.murl),
				favicon: favicon ? decodeHTML(favicon) : null,
			};
		};
		const data: any[] = [];
		const seen = new Set<string>();
		BING_IMAGE_IUSC_TAG_RE.lastIndex = 0;
		let tag: RegExpExecArray | null;
		while ((tag = BING_IMAGE_IUSC_TAG_RE.exec(html))) {
			const mAttr = BING_IMAGE_M_ATTR_RE.exec(tag[0])?.[1];
			if (!mAttr) continue;
			try {
				const raw = JSON.parse(decodeHTML(mAttr));
				if (raw && typeof raw === "object" && typeof raw.murl === "string" && /^https?:\/\//i.test(raw.murl) && !seen.has(raw.murl)) {
					const liStart = html.lastIndexOf("<li ", tag.index);
					const liEnd = html.indexOf("</li>", tag.index);
					const block = liStart !== -1 && liEnd !== -1 ? html.slice(liStart, liEnd + 5) : tag[0];
					seen.add(raw.murl);
					data.push({ ...raw, serp: extractSerpData(tag[0], block, raw) });
				}
			} catch {
				// skip malformed entries
			}
		}

		return { total: data.length, data };
	} catch (e) {
		console.error(e);
		return null;
	}
};
const braveCloakSession = (): any => {
	if (!braveCloakSessionRef) {
		braveCloakSessionRef = new HttpcloakSession({
			preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
			httpVersion: "h2",
			timeout: 30,
		});
	}
	return braveCloakSessionRef;
};
const braveCloakAcquire = (): Promise<void> => {
	if (braveCloakActive < BRAVE_CLOAK_CONCURRENCY) {
		braveCloakActive++;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => braveCloakQueue.push(resolve));
};
const braveCloakRelease = (): void => {
	const next = braveCloakQueue.shift();
	if (next) next();
	else braveCloakActive--;
};
const braveCloakFetch = async (url: string): Promise<{ html: string; status: number } | null> => {
	await braveCloakAcquire();
	try {
		const res: any = await braveCloakSession().get(url, {
			headers: {
				Referer: "https://search.brave.com/images",
				"Accept-Language": "en-US,en;q=0.9",
			},
			fetchMode: "navigate",
		});
		return {
			html: String(res?.text ?? ""),
			status: Number(res?.statusCode ?? 0),
		};
	} catch {
		return null;
	} finally {
		braveCloakRelease();
	}
};
// Index just past the bracket matching the opener at openPos; -1 when unbalanced.
const braveMatchBracket = (text: string, openPos: number): number => {
	const pairs: Record<string, string> = { "{": "}", "[": "]", "(": ")" };
	const stack: string[] = [pairs[text[openPos]!]!];
	let quote: string | null = null;
	let escaped = false;
	for (let i = openPos + 1; i < text.length; i++) {
		const ch = text[i]!;
		if (quote) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === quote) quote = null;
			continue;
		}
		if (ch === '"' || ch === "'" || ch === "`") quote = ch;
		else if (pairs[ch]) stack.push(pairs[ch]!);
		else if (ch === "}" || ch === "]" || ch === ")") {
			if (stack.pop() !== ch) return -1;
			if (stack.length === 0) return i + 1;
		}
	}
	return -1;
};
const braveSplitTopLevel = (text: string): string[] => {
	const parts: string[] = [];
	const pairs: Record<string, string> = { "{": "}", "[": "]", "(": ")" };
	let depth = 0;
	let quote: string | null = null;
	let escaped = false;
	let start = 0;
	for (let i = 0; i < text.length; i++) {
		const ch = text[i]!;
		if (quote) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === quote) quote = null;
			continue;
		}
		if (ch === '"' || ch === "'" || ch === "`") quote = ch;
		else if (pairs[ch]) depth++;
		else if (ch === "}" || ch === "]" || ch === ")") depth--;
		else if (ch === "," && depth === 0) {
			parts.push(text.slice(start, i).trim());
			start = i + 1;
		}
	}
	const tail = text.slice(start).trim();
	if (tail || parts.length) parts.push(tail);
	return parts;
};
// Whole-word param substitution outside strings; skips object-key positions.
const braveSubstituteParams = (text: string, params: Map<string, string>): string => {
	let out = "";
	let quote: string | null = null;
	let escaped = false;
	let lastNonWs = "";
	for (let i = 0; i < text.length; i++) {
		const ch = text[i]!;
		if (quote) {
			out += ch;
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === quote) quote = null;
			continue;
		}
		if (ch === '"' || ch === "'" || ch === "`") {
			quote = ch;
			out += ch;
			lastNonWs = ch;
			continue;
		}
		if (/[A-Za-z_$]/.test(ch)) {
			let j = i + 1;
			while (j < text.length && /[\w$]/.test(text[j]!)) j++;
			const ident = text.slice(i, j);
			let k = j;
			while (k < text.length && /\s/.test(text[k]!)) k++;
			const isKey = text[k] === ":" && (lastNonWs === "{" || lastNonWs === ",");
			out += !isKey && params.has(ident) ? params.get(ident)! : ident;
			lastNonWs = "x";
			i = j - 1;
			continue;
		}
		out += ch;
		if (!/\s/.test(ch)) lastNonWs = ch;
	}
	return out;
};
// Resolves (function(a,b){return {...}})(args) / ((a,b)=>({...}))(args) nodes.
const braveResolveIifes = (text: string): string => {
	for (let iter = 0; iter < 32; iter++) {
		const fn = BRAVE_IIFE_FN_RE.exec(text);
		const arrow = BRAVE_IIFE_ARROW_RE.exec(text);
		if (!fn && !arrow) break;
		const useFn = fn !== null && (arrow === null || fn.index <= arrow.index);
		const m = (useFn ? fn : arrow)!;
		const params = m[1]!
			.split(",")
			.map((p) => p.trim())
			.filter(Boolean);
		const objStart = m.index + m[0].length;
		const objText = extractBalancedJsObjectAt(text, objStart);
		if (!objText) break;
		let pos = objStart + objText.length;
		const skipWs = () => {
			while (pos < text.length && /\s/.test(text[pos]!)) pos++;
		};
		// IIFE tails vary: (function(a,b){return {...}}(args)) calls inside the
		// group parens, (function(a,b){return {...}})(args) / ((a,b)=>({...}))(args)
		// call outside them. Consume closers on both sides of the args.
		skipWs();
		if (text[pos] === "}") pos++;
		skipWs();
		while (text[pos] === ")") {
			pos++;
			skipWs();
		}
		if (text[pos] !== "(") break;
		const argsEnd = braveMatchBracket(text, pos);
		if (argsEnd === -1) break;
		const args = braveSplitTopLevel(text.slice(pos + 1, argsEnd - 1));
		const map = new Map<string, string>();
		params.forEach((param, i) => map.set(param, args[i] ?? "null"));
		let callEnd = argsEnd;
		for (;;) {
			let p = callEnd;
			while (p < text.length && /\s/.test(text[p]!)) p++;
			if (text[p] !== ")") break;
			callEnd = p + 1;
		}
		text = text.slice(0, m.index) + braveSubstituteParams(objText, map) + text.slice(callEnd);
	}
	return text;
};
const braveExtractImageResults = (html: string): { results: any[] | null; noResults: boolean } => {
	const kitIdx = html.indexOf("kit.start(");
	if (kitIdx === -1) return { results: null, noResults: false };
	const dataIdx = html.indexOf("data:", kitIdx);
	if (dataIdx === -1) return { results: null, noResults: false };
	const arrStart = html.indexOf("[", dataIdx);
	if (arrStart === -1) return { results: null, noResults: false };
	const arrEnd = braveMatchBracket(html, arrStart);
	if (arrEnd === -1) return { results: null, noResults: false };
	const resolved = braveResolveIifes(html.slice(arrStart, arrEnd));
	// Parse node-by-node so one exotic layout node cannot sink the results node.
	const inner = resolved.slice(1, -1).trim();
	const nodeTexts = inner ? braveSplitTopLevel(inner) : [];
	let logged = false;
	for (const nodeText of nodeTexts) {
		let node: any;
		try {
			node = parseLooseJsValue(nodeText);
		} catch (e) {
			if (!logged) {
				logged = true;
				console.error("braveImageSearch node parse failed:", String(e).slice(0, 160));
			}
			continue;
		}
		const data = node?.data;
		if (data?.noResults === true) return { results: null, noResults: true };
		const response = data?.body?.response ?? data?.response;
		if (Array.isArray(response?.results)) return { results: response.results, noResults: false };
	}
	return { results: null, noResults: false };
};
export const braveImageSearch = async (query: string): Promise<any> => {
	if (!query) return null;

	try {
		const url = `https://search.brave.com/images?q=${encodeURIComponent(query)}&source=web`;
		const res = await braveCloakFetch(url);
		if (!res) return null;

		if (res.status !== 200) {
			console.error("braveImageSearch failed", res.status);
			return { error: "Upstream failed" };
		}

		const { results, noResults } = braveExtractImageResults(res.html);
		if (!results || results.length === 0) {
			if (results || noResults) return { error: "No results from Brave" };
			console.error("braveImageSearch: no results node in payload, html len", res.html.length);
			if (/(?:verify you are (?:a )?human|are you a robot|please (?:solve|complete) the captcha|checking your browser)/i.test(res.html)) {
				return { error: "Brave asking to verify you're not a bot" };
			}
			return { error: "Brave payload not found" };
		}

		return { total: results.length, data: results };
	} catch (e) {
		console.error(e);
		return null;
	}
};
async function loadEmojiData() {
	if (emojiDataCache) return emojiDataCache;
	if (emojiLoadPromise) return emojiLoadPromise;

	emojiLoadPromise = (async () => {
		try {
			const res = await fetch(EMOJI_SOURCE_URL);
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			emojiDataCache = (await res.json()) as EmojiDatabase;
			return emojiDataCache;
		} catch (e) {
			console.error("Failed to fetch emoji data:", e);
			emojiLoadPromise = null;
			return emojiDataCache;
		}
	})();

	const result = await emojiLoadPromise;
	emojiLoadPromise = null;
	return result;
}
export const EmojiLookup = async function EmojiLookup(query: string, limit: number = 25) {
	if (!query || query.trim().length === 0) return { error: "Missing parameter 'q'" };

	const qInput = query.trim();

	const discordEmojiMatch = qInput.match(/^<(a?):(\w+):(\d+)>$/);

	if (discordEmojiMatch) {
		const name = discordEmojiMatch[2];
		const id = discordEmojiMatch[3];

		let isAnimated = true;
		let emojiUrl = `https://media.discordapp.net/emojis/${id}.gif`;
		let available = await fetch(emojiUrl, { method: "HEAD" })
			.then((a) => a.ok)
			.catch(() => false);

		if (!available) {
			isAnimated = false;
			emojiUrl = `https://media.discordapp.net/emojis/${id}.png`;
			available = await fetch(emojiUrl, { method: "HEAD" })
				.then((a) => a.ok)
				.catch(() => false);
		}

		const finalUrl = emojiUrl + "?size=4096&quality=lossless";

		return {
			query: qInput,
			count: 1,
			limit: limit,
			data: [
				{
					type: "discordEmoji",
					id: id,
					name: name,
					animated: isAnimated,
					available: available,
					emojiUrl: finalUrl,
					created_at: String(getSnowflakeDate(id)),
				},
			],
		};
	}

	const trimmed = query.trim();

	const isEmoji = /\p{Emoji}/u.test(trimmed);
	let emojibaseMatches: any[] = [];

	if (isEmoji) {
		emojibaseMatches = emojibaseData.filter((e: any) => e.emoji === trimmed);
	} else {
		const searchQ = trimmed.toLowerCase();
		emojibaseMatches = emojibaseData.filter((e: any) => e.label.toLowerCase().includes(searchQ) || e.tags?.some((t: string) => t.toLowerCase().includes(searchQ)));

		emojibaseMatches.sort((a: any, b: any) => {
			const aLabel = a.label.toLowerCase();
			const bLabel = b.label.toLowerCase();
			const aTags = (a.tags || []).map((t: string) => t.toLowerCase());
			const bTags = (b.tags || []).map((t: string) => t.toLowerCase());

			if (aLabel === searchQ && bLabel !== searchQ) return -1;
			if (bLabel === searchQ && aLabel !== searchQ) return 1;

			if (aLabel.startsWith(searchQ) && !bLabel.startsWith(searchQ)) return -1;
			if (bLabel.startsWith(searchQ) && !aLabel.startsWith(searchQ)) return 1;

			const aHasExactTag = aTags.includes(searchQ);
			const bHasExactTag = bTags.includes(searchQ);
			if (aHasExactTag && !bHasExactTag) return -1;
			if (bHasExactTag && !aHasExactTag) return 1;

			return (a.order || 0) - (b.order || 0);
		});
	}

	if (emojibaseMatches.length > 0) {
		const limited = emojibaseMatches.slice(0, limit);
		return {
			query: trimmed,
			count: emojibaseMatches.length,
			limit,
			data: limited.map((entry: any) => {
				const codepoint = entry.hexcode.toLowerCase().replace(/-fe0f/g, "");
				const cpNoto = codepoint.replace(/-/g, "_");
				return {
					type: "twemoji",
					alt: entry.label,
					emoji: entry.emoji,
					codepoint,
					emojiUrl: `https://raw.githubusercontent.com/googlefonts/noto-emoji/main/2D/png/512/emoji_u${cpNoto}.png`,
					emojiUrl2: `https://raw.githubusercontent.com/jdecked/twemoji/refs/heads/main/assets/72x72/${codepoint}.png`,
					emojiUrl3: `https://raw.githubusercontent.com/googlefonts/noto-emoji/main/3D/png/512/emoji_u${cpNoto}.png`,
					gBoardOrder: entry.order,
					keywords: [entry.label.toLowerCase().replace(/ /g, "_"), ...(entry.tags ?? [])],
					category: (emojibaseGroups.groups as any)[entry.group]?.toLowerCase() || "",
					subcategory: (emojibaseGroups.subgroups as any)[entry.subgroup] || "",
				};
			}),
			isFallback: false,
		};
	}

	// Fallback to Google Emoji Kitchen data
	const db = await loadEmojiData();
	if (!db) return { error: "Emoji data unavailable" };

	const q = query.toLowerCase().trim();
	const terms = q.split(/\s+/);
	const results: any[] = [];

	// Check if query looks like a codepoint (hex string like "2615" or "1f600")
	const isCodepointQuery = /^[0-9a-f]+(-[0-9a-f]+)*$/i.test(q.replace(/\s+/g, "-"));

	const normalizedQuery = query.trim().replace(/\uFE0F/g, "");

	for (const [codepoint, entry] of Object.entries(db.data)) {
		// Direct emoji character match
		if (entry.emoji && entry.emoji.replace(/\uFE0F/g, "") === normalizedQuery) {
			results.unshift({ ...entry, codepoint });
			continue;
		}

		// Direct codepoint match
		if (isCodepointQuery && codepoint.toLowerCase() === q.replace(/\s+/g, "-")) {
			results.unshift({ ...entry, codepoint });
			continue;
		}

		const alt = (entry.alt || "").toLowerCase();
		const keywords: string[] = (entry.keywords || []).map((k: string) => k.toLowerCase());
		const category = (entry.category || "").toLowerCase();
		const subcategory = (entry.subcategory || "").toLowerCase();
		const searchable = `${alt} ${keywords.join(" ")} ${category} ${subcategory}`;

		const matches = terms.every((term) => searchable.includes(term));
		if (matches) {
			results.push({ ...entry, codepoint });
		}
	}

	const totalCount = results.length;
	// Apply limit to the results before heavy mapping
	const limitedResults = results.slice(0, limit);

	// Attach combinations for each matched emoji
	const withCombinations = limitedResults.map((entry) => {
		const combos = entry.combinations;
		const combinationList: any[] = [];

		if (combos && typeof combos === "object") {
			for (const [partnerCodepoint, comboEntries] of Object.entries(combos)) {
				if (Array.isArray(comboEntries)) {
					for (const combo of comboEntries) {
						combinationList.push({
							...combo,
							partnerCodepoint,
						});
					}
				}
			}
		}

		return {
			type: "twemoji",
			alt: entry.alt,
			emoji: entry.emoji,
			codepoint: entry.codepoint,
			emojiUrl: `https://raw.githubusercontent.com/googlefonts/noto-emoji/main/2D/png/512/emoji_u${entry.codepoint.toLowerCase().replace(/-fe0f$/, "")}.png`,
			emojiUrl2: `https://raw.githubusercontent.com/jdecked/twemoji/refs/heads/main/assets/72x72/${entry.codepoint.toLowerCase().replace(/-fe0f$/, "")}.png`,
			emojiUrl3: `https://raw.githubusercontent.com/googlefonts/noto-emoji/main/3D/png/512/emoji_u${entry.codepoint.toLowerCase().replace(/-fe0f$/, "")}.png`,
			gBoardOrder: entry.gBoardOrder,
			keywords: entry.keywords,
			category: entry.category,
			subcategory: entry.subcategory,
			combinationCount: combinationList.length,
		};
	});

	return {
		query: q,
		count: totalCount,
		limit: limit,
		data: withCombinations,
		isFallback: true,
	};
};
export const EmojiKitchen = async function EmojiKitchen(q1: string, q2: string) {
	if (!q1 || !q2) return null;

	const fetchEmoji = async (query: string) => {
		const url = `https://tenor.googleapis.com/v2/featured?key=${process.env.GOOG_TENOR_EMOJI}&client_key=emoji_kitchen_funbox&q=${encodeURIComponent(query)}&collection=emoji_kitchen_v6`;
		const res = await fetch(url, {
			headers: commonHeaders,
		});
		if (res.status === 200) {
			const data = (await res.json()) as any;
			if (data.results && data.results.length > 0) {
				return data.results[0];
			}
		}
		return null;
	};

	try {
		let result = await fetchEmoji(`${q1}_${q2}`);
		if (!result) {
			result = await fetchEmoji(`${q2}_${q1}`);
		}

		if (!result) return { error: "No combination found" };

		return {
			data: result,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
function discordAutomodName(map: Record<string, number>, value: number) {
	return Object.entries(map).find(([, v]) => v === value)?.[0] || "UNKNOWN";
}
function parseDiscordAutomodMappedNumber(value: any, map: Record<string, number>, label: string) {
	if (value === undefined || value === null || value === "") return { value: undefined as number | undefined };
	const raw = String(value).trim();
	if (/^\d+$/.test(raw)) return { value: parseInt(raw, 10) };
	const key = raw.toUpperCase().replace(/[\s-]+/g, "_");
	if (map[key] !== undefined) return { value: map[key] };
	return {
		error: `Invalid ${label}. Use: ${Object.keys(map).join(", ")} or numeric value`,
	};
}
function parseDiscordAutomodBoolean(value: any, label: string) {
	if (value === undefined || value === null || value === "") return { value: undefined as boolean | undefined };
	const raw = String(value).trim().toLowerCase();
	if (raw === "true" || raw === "1" || raw === "yes") return { value: true };
	if (raw === "false" || raw === "0" || raw === "no") return { value: false };
	return { error: `Invalid ${label}. Use true or false` };
}
function parseDiscordAutomodNumber(value: any, label: string) {
	if (value === undefined || value === null || value === "") return { value: undefined as number | undefined };
	const parsed = parseInt(String(value), 10);
	if (!Number.isFinite(parsed)) return { error: `Invalid ${label}. Use a number` };
	return { value: parsed };
}
function parseDiscordAutomodStringArray(value: any, label: string, jsonArrayOnly = false) {
	if (value === undefined || value === null) return { value: undefined as string[] | undefined };
	if (Array.isArray(value)) return { value: value.map((v) => String(v)).filter(Boolean) };
	const raw = String(value).trim();
	if (!raw) return { value: [] };
	if (raw.charCodeAt(0) === 91) {
		try {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed)) return { value: parsed.map((v) => String(v)).filter(Boolean) };
		} catch {}
		return {
			error: `Invalid ${label}. Use a JSON array${jsonArrayOnly ? "" : " or comma-separated values"}`,
		};
	}
	if (jsonArrayOnly) return { error: `Invalid ${label}. Use a JSON array` };
	return {
		value: raw
			.split(",")
			.map((v) => v.trim())
			.filter(Boolean),
	};
}
function parseDiscordAutomodPresetArray(value: any) {
	const parsed = parseDiscordAutomodStringArray(value, "presets");
	if (parsed.error || parsed.value === undefined) return parsed as { value?: number[]; error?: string };

	const presets: number[] = [];
	for (const item of parsed.value) {
		const preset = parseDiscordAutomodMappedNumber(item, DISCORD_AUTOMOD_PRESET_TYPES, "presets");
		if (preset.error || preset.value === undefined) return { error: preset.error || "Invalid presets" };
		presets.push(preset.value);
	}

	return { value: presets };
}
function formatDiscordAutomodRule(rule: any) {
	if (!rule || typeof rule !== "object") return rule;
	const formatted = { ...rule };
	formatted.trigger_type_name = discordAutomodName(DISCORD_AUTOMOD_TRIGGER_TYPES, formatted.trigger_type);
	formatted.event_type_name = discordAutomodName(DISCORD_AUTOMOD_EVENT_TYPES, formatted.event_type);
	formatted.created_at = formatted.id ? String(getSnowflakeDate(formatted.id)) : null;

	if (Array.isArray(formatted.actions)) {
		formatted.actions = formatted.actions.map((action: any) => ({
			...action,
			type_name: discordAutomodName(DISCORD_AUTOMOD_ACTION_TYPES, action.type),
		}));
	}

	if (formatted.trigger_metadata?.presets) {
		formatted.trigger_metadata = {
			...formatted.trigger_metadata,
			presets_resolved: formatted.trigger_metadata.presets.map((p: number) => discordAutomodName(DISCORD_AUTOMOD_PRESET_TYPES, p)),
		};
	}

	return formatted;
}
function buildDiscordAutomodPayload(params: any, mode: "set" | "modify") {
	const rawPayload = params.payload || params.body || params.rule;
	if (rawPayload) {
		try {
			const parsed = JSON.parse(String(rawPayload));
			if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return { payload: parsed };
		} catch {}
		return { error: "Invalid payload. Use a JSON object" };
	}

	const payload: any = {};
	const name = params.name;
	if (name !== undefined) payload.name = String(name);

	const eventRaw = params.eventType ?? params.event_type;
	const eventType = parseDiscordAutomodMappedNumber(eventRaw ?? (mode === "set" ? "MESSAGE_SEND" : undefined), DISCORD_AUTOMOD_EVENT_TYPES, "eventType");
	if (eventType.error) return { error: eventType.error };
	if (eventType.value !== undefined) payload.event_type = eventType.value;

	const triggerRaw = params.triggerType ?? params.trigger_type;
	const triggerType = parseDiscordAutomodMappedNumber(triggerRaw, DISCORD_AUTOMOD_TRIGGER_TYPES, "triggerType");
	if (triggerType.error) return { error: triggerType.error };
	if (triggerType.value !== undefined) payload.trigger_type = triggerType.value;

	const enabled = parseDiscordAutomodBoolean(params.enabled ?? (mode === "set" ? "true" : undefined), "enabled");
	if (enabled.error) return { error: enabled.error };
	if (enabled.value !== undefined) payload.enabled = enabled.value;

	if (mode === "set") {
		if (!payload.name) return { error: "Missing parameter: name" };
		if (!payload.trigger_type) return { error: "Missing parameter: triggerType" };
	}

	const triggerMetadata: any = {};
	const keywordFilter = parseDiscordAutomodStringArray(params.keywordFilter ?? params.keyword_filter, "keywordFilter", true);
	if (keywordFilter.error) return { error: keywordFilter.error };
	if (keywordFilter.value !== undefined) triggerMetadata.keyword_filter = keywordFilter.value;

	const regexPatterns = parseDiscordAutomodStringArray(params.regexPatterns ?? params.regex_patterns, "regexPatterns");
	if (regexPatterns.error) return { error: regexPatterns.error };
	if (regexPatterns.value !== undefined) triggerMetadata.regex_patterns = regexPatterns.value;

	const allowList = parseDiscordAutomodStringArray(params.allowList ?? params.allow_list, "allowList");
	if (allowList.error) return { error: allowList.error };
	if (allowList.value !== undefined) triggerMetadata.allow_list = allowList.value;

	const presets = parseDiscordAutomodPresetArray(params.presets);
	if (presets.error) return { error: presets.error };
	if (presets.value !== undefined) triggerMetadata.presets = presets.value;

	const mentionTotalLimit = parseDiscordAutomodNumber(params.mentionTotalLimit ?? params.mention_total_limit, "mentionTotalLimit");
	if (mentionTotalLimit.error) return { error: mentionTotalLimit.error };
	if (mentionTotalLimit.value !== undefined) triggerMetadata.mention_total_limit = mentionTotalLimit.value;

	const mentionRaidProtection = parseDiscordAutomodBoolean(params.mentionRaidProtection ?? params.mention_raid_protection_enabled, "mentionRaidProtection");
	if (mentionRaidProtection.error) return { error: mentionRaidProtection.error };
	if (mentionRaidProtection.value !== undefined) triggerMetadata.mention_raid_protection_enabled = mentionRaidProtection.value;

	const eventTypeName = eventType.value !== undefined ? discordAutomodName(DISCORD_AUTOMOD_EVENT_TYPES, eventType.value) : undefined;
	const triggerTypeName = triggerType.value !== undefined ? discordAutomodName(DISCORD_AUTOMOD_TRIGGER_TYPES, triggerType.value) : undefined;

	if (mode === "set") {
		if (eventTypeName === "MESSAGE_SEND" && triggerTypeName === "MEMBER_PROFILE") {
			return {
				error: "Invalid triggerType for eventType MESSAGE_SEND. Use KEYWORD, SPAM, KEYWORD_PRESET, or MENTION_SPAM",
			};
		}
		if (eventTypeName === "GUILD_MEMBER_JOIN_OR_UPDATE" && triggerTypeName !== "MEMBER_PROFILE") {
			return {
				error: "Invalid triggerType for eventType GUILD_MEMBER_JOIN_OR_UPDATE. Use MEMBER_PROFILE",
			};
		}

		if ((triggerTypeName === "KEYWORD" || triggerTypeName === "MEMBER_PROFILE") && !keywordFilter.value?.length && !regexPatterns.value?.length) {
			return { error: "Missing parameter: keywordFilter or regexPatterns" };
		}
		if (triggerTypeName === "KEYWORD_PRESET" && !presets.value?.length) {
			return { error: "Missing parameter: presets" };
		}
		if (triggerTypeName === "MENTION_SPAM" && mentionTotalLimit.value === undefined) {
			return { error: "Missing parameter: mentionTotalLimit" };
		}
	}

	if (Object.keys(triggerMetadata).length || mode === "set") payload.trigger_metadata = triggerMetadata;

	if (params.actions) {
		try {
			const actions = JSON.parse(String(params.actions));
			if (!Array.isArray(actions)) return { error: "actions must be a JSON array" };
			payload.actions = actions;
		} catch {
			return { error: "Invalid actions. Use a JSON array" };
		}
	} else {
		const hasActionInput = params.actionType !== undefined || params.action !== undefined || params.alertChannelId !== undefined || params.alert_channel_id !== undefined || params.timeoutSeconds !== undefined || params.duration_seconds !== undefined || params.customMessage !== undefined || params.custom_message !== undefined;
		if (hasActionInput || mode === "set") {
			const rawActionType = String(params.actionType ?? params.action ?? "BLOCK_MESSAGE")
				.trim()
				.replace(/[\s]+/g, "");
			const actionTypeEntries = rawActionType
				.split(",")
				.map((v: string) => v.trim())
				.filter(Boolean);

			const actions: any[] = [];
			const alertChannelId = params.alertChannelId ?? params.alert_channel_id;
			const timeoutSeconds = parseDiscordAutomodNumber(params.timeoutSeconds ?? params.duration_seconds, "timeoutSeconds");
			if (timeoutSeconds.error) return { error: timeoutSeconds.error };

			for (const entry of actionTypeEntries) {
				const actionType = parseDiscordAutomodMappedNumber(entry, DISCORD_AUTOMOD_ACTION_TYPES, "actionType");
				if (actionType.error || actionType.value === undefined) return { error: actionType.error || "Invalid actionType" };
				const actionTypeName = discordAutomodName(DISCORD_AUTOMOD_ACTION_TYPES, actionType.value);

				if (mode === "set") {
					if (triggerTypeName === "MEMBER_PROFILE" && actionTypeName !== "BLOCK_MEMBER_INTERACTION") {
						return {
							error: "Invalid actionType for triggerType MEMBER_PROFILE. Use BLOCK_MEMBER_INTERACTION",
						};
					}
					if (triggerTypeName !== "MEMBER_PROFILE" && actionTypeName === "BLOCK_MEMBER_INTERACTION") {
						return {
							error: "Invalid actionType. BLOCK_MEMBER_INTERACTION requires triggerType MEMBER_PROFILE",
						};
					}
				}

				const action: any = { type: actionType.value };
				const metadata: any = {};
				const customMessage = params.customMessage ?? params.custom_message;
				if (customMessage !== undefined) metadata.custom_message = String(customMessage);
				if (actionTypeName === "SEND_ALERT_MESSAGE" && (alertChannelId === undefined || alertChannelId === "")) return { error: "Missing parameter: alertChannelId" };
				if (alertChannelId !== undefined && alertChannelId !== "") metadata.channel_id = String(alertChannelId);
				if (actionTypeName === "TIMEOUT" && timeoutSeconds.value === undefined) return { error: "Missing parameter: timeoutSeconds" };
				if (timeoutSeconds.value !== undefined) metadata.duration_seconds = timeoutSeconds.value;
				if (Object.keys(metadata).length) action.metadata = metadata;
				actions.push(action);
			}

			payload.actions = actions;
		}
	}

	const exemptRoles = parseDiscordAutomodStringArray(params.exemptRoles ?? params.exempt_roles, "exemptRoles");
	if (exemptRoles.error) return { error: exemptRoles.error };
	if (exemptRoles.value !== undefined) payload.exempt_roles = exemptRoles.value;

	const exemptChannels = parseDiscordAutomodStringArray(params.exemptChannels ?? params.exempt_channels, "exemptChannels");
	if (exemptChannels.error) return { error: exemptChannels.error };
	if (exemptChannels.value !== undefined) payload.exempt_channels = exemptChannels.value;

	return { payload };
}
async function fetchDiscordAutomodRule(ruleUrl: string, headers: any) {
	const req = await discordFetch(ruleUrl, { headers });
	let data: any = null;
	try {
		data = await req.json();
	} catch {}
	return { status: req.status, statusText: req.statusText, data };
}
export const DiscordSetAutomod = async (token: string, guildId: string, ruleId: string | undefined, params: any, mode: "set" | "modify") => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};
	const reason = params.reason;
	if (reason) headers["X-Audit-Log-Reason"] = encodeURIComponent(String(reason));

	try {
		const baseUrl = `https://discord.com/api/v10/guilds/${guildId}/auto-moderation/rules`;
		let operationMode = mode;
		let resolvedRuleId = ruleId;
		let existingRule: any = null;

		if (resolvedRuleId) {
			const existing = await fetchDiscordAutomodRule(`${baseUrl}/${resolvedRuleId}`, headers);
			if (existing.status === 200) existingRule = existing.data;
			else if (existing.status !== 404) {
				return {
					data: null,
					error: existing.data || {
						status: existing.status,
						statusText: existing.statusText,
					},
				};
			}
		} else if (operationMode === "modify") {
			if (!params.name) return { error: "Missing parameter: ruleId or name" };
			const rules = await fetchDiscordAutomodRule(baseUrl, headers);
			if (rules.status !== 200) {
				return {
					data: null,
					error: rules.data || {
						status: rules.status,
						statusText: rules.statusText,
					},
				};
			}
			if (!Array.isArray(rules.data)) return { error: "Invalid automod rules response" };
			existingRule = rules.data.find((rule: any) => rule?.name === String(params.name));
			resolvedRuleId = existingRule?.id;
		}

		if (operationMode === "set" && existingRule) {
			return {
				data: null,
				error: {
					message: "Automod rule already exists",
					ruleId: resolvedRuleId,
					rule: formatDiscordAutomodRule(existingRule),
				},
			};
		}

		if (operationMode === "modify" && (!existingRule || !resolvedRuleId)) {
			if (!ruleId) operationMode = "set";
			else
				return {
					data: null,
					error: {
						message: "Automod rule not found",
						ruleId: resolvedRuleId,
						name: params.name ? String(params.name) : undefined,
					},
				};
		}

		const built = buildDiscordAutomodPayload(params, operationMode);
		if (built.error) return { error: built.error };
		const payload = built.payload || {};

		if (operationMode === "modify" && existingRule) {
			for (const field of ["name", "event_type", "trigger_type", "enabled", "trigger_metadata", "actions", "exempt_roles", "exempt_channels"] as const) {
				if (payload[field] === undefined && existingRule[field] !== undefined) {
					payload[field] = existingRule[field];
				}
			}
		}

		if (operationMode === "modify" && Object.keys(payload).length === 0) {
			return { data: [formatDiscordAutomodRule(existingRule), null, 204] };
		}

		const response = await discordFetch(operationMode === "modify" ? `${baseUrl}/${resolvedRuleId}` : baseUrl, {
			method: operationMode === "modify" ? "PATCH" : "POST",
			headers,
			body: JSON.stringify(payload),
		});

		let result: any = null;
		try {
			result = await response.json();
		} catch {}

		if (response.status < 200 || response.status >= 300) {
			return {
				data: operationMode === "modify" ? [formatDiscordAutomodRule(existingRule), null, response.status] : null,
				error: result || {
					status: response.status,
					statusText: response.statusText,
				},
			};
		}

		return {
			data: [operationMode === "modify" ? formatDiscordAutomodRule(existingRule) : null, formatDiscordAutomodRule(result), response.status, ...(reason ? [String(reason)] : [])],
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const DiscordInfoAutomod = async (token: string, guildId: string, ruleId: string | null = null) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		const urlRules = ruleId ? `https://discord.com/api/v10/guilds/${guildId}/auto-moderation/rules/${ruleId}` : `https://discord.com/api/v10/guilds/${guildId}/auto-moderation/rules`;
		const urlGuild = `https://discord.com/api/v10/guilds/${guildId}`;

		const [rulesReq, guildReq] = await Promise.all([discordFetch(urlRules, { headers }), discordFetch(urlGuild, { headers })]);

		let rulesData: any = null;
		let guildData: any = null;

		try {
			rulesData = await rulesReq.json();
		} catch {}
		try {
			guildData = await guildReq.json();
		} catch {}

		if (rulesReq.status !== 200) {
			return {
				data: null,
				error: rulesData || {
					status: rulesReq.status,
					statusText: rulesReq.statusText,
				},
			};
		}

		let formattedRules = rulesData;
		if (!Array.isArray(rulesData) && rulesData && ruleId) {
			formattedRules = [rulesData];
		}
		if (Array.isArray(formattedRules)) {
			formattedRules = formattedRules.map((rule: any) => {
				const triggerTypeName = discordAutomodName(DISCORD_AUTOMOD_TRIGGER_TYPES, rule.trigger_type);
				const eventTypeName = discordAutomodName(DISCORD_AUTOMOD_EVENT_TYPES, rule.event_type);
				const resolvedActions = (rule.actions || []).map((action: any) => {
					const actionTypeName = discordAutomodName(DISCORD_AUTOMOD_ACTION_TYPES, action.type);
					return {
						...action,
						type_name: actionTypeName,
					};
				});

				const triggerMetadata = rule.trigger_metadata || {};
				if (triggerMetadata.presets) {
					triggerMetadata.presets_resolved = triggerMetadata.presets.map((p: number) => discordAutomodName(DISCORD_AUTOMOD_PRESET_TYPES, p));
				}

				return {
					...rule,
					trigger_type_name: triggerTypeName,
					event_type_name: eventTypeName,
					actions: resolvedActions,
					trigger_metadata: triggerMetadata,
					created_at: rule.id ? String(getSnowflakeDate(rule.id)) : null,
				};
			});
		}

		let contentFilters: any = null;
		if (guildReq.status === 200 && guildData && guildData.explicit_content_filter !== undefined) {
			const filterLevel = guildData.explicit_content_filter;
			const EXPLICIT_CONTENT_FILTER_LEVELS: Record<number, { name: string; description: string }> = {
				0: { name: "DISABLED", description: "Do not filter" },
				1: {
					name: "MEMBERS_WITHOUT_ROLES",
					description: "Filter messages from server members without roles",
				},
				2: {
					name: "ALL_MEMBERS",
					description: "Filter messages from all members",
				},
			};
			const resolved = EXPLICIT_CONTENT_FILTER_LEVELS[filterLevel] || {
				name: "UNKNOWN",
				description: "Unknown",
			};
			contentFilters = {
				explicit_content_filter: filterLevel,
				...resolved,
			};
		}

		const count = {
			total: 0,
			disable: 0,
			enable: 0,
			types: {
				MESSAGE_SEND: 0,
				UNKNOWN: 0,
			} as Record<string, number>,
			triggers: {
				SPAM: 0,
				UNKNOWN: 0,
				MENTION_SPAM: 0,
				KEYWORD: 0,
				KEYWORD_PRESET: 0,
			} as Record<string, number>,
		};

		if (Array.isArray(formattedRules)) {
			count.total = formattedRules.length;
			formattedRules.forEach((rule: any) => {
				if (rule.enabled) {
					count.enable++;
				} else {
					count.disable++;
				}
				const eventTypeName = rule.event_type_name || "UNKNOWN";
				count.types[eventTypeName] = (count.types[eventTypeName] || 0) + 1;

				const triggerTypeName = rule.trigger_type_name || "UNKNOWN";
				count.triggers[triggerTypeName] = (count.triggers[triggerTypeName] || 0) + 1;
			});
		}

		return {
			data: {
				content: formattedRules,
				content_filters: contentFilters,
			},
			count: count,
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const AppleMusicSearch = async function AppleMusicSearch(query: string, limit: number = 1) {
	if (!query) return null;
	try {
		const [res, res2, res3, res4, res5, res6] = await Promise.all([
			fetch(`https://itunes.apple.com/search?media=music&limit=${limit}&country=US&term=${encodeURIComponent(query)}`, {
				headers: commonHeaders,
			}),
			(httpcloakGet as any)(`https://music.apple.com/us/search?term=${encodeURIComponent(query)}`, {
				httpVersion: "h2",
				tlsOnly: false,
				headers: commonHeaders,
			}),
			fetch(`https://itunes.apple.com/search?media=audiobook&limit=${limit}&country=US&term=${encodeURIComponent(query)}`, {
				headers: commonHeaders,
			}),
			fetch(`https://itunes.apple.com/search?media=podcast&limit=${limit}&country=US&term=${encodeURIComponent(query)}`, {
				headers: commonHeaders,
			}),
			fetch(`https://itunes.apple.com/search?media=musicVideo&limit=${limit}&country=US&term=${encodeURIComponent(query)}`, {
				headers: commonHeaders,
			}),
			fetch(`https://itunes.apple.com/search?media=tvShow&limit=${limit}&country=US&term=${encodeURIComponent(query)}`, {
				headers: commonHeaders,
			}),
		]);

		const [lks, lks2, lks3, lks4, lks5, lks6]: any = await Promise.all([res.json(), responseText(res2), res3.json(), res4.json(), res5.json(), res6.json()]);

		let parselks2: any = [];
		try {
			const serverDataMatch = lks2.match(/<script[^>]*id=["']serialized-server-data["'][^>]*>([\s\S]*?)<\/script>/);
			if (serverDataMatch) {
				parselks2 = JSON.parse(serverDataMatch[1]);
			}
		} catch (e) {
			console.error("Apple Music parse error:", e);
		}

		return {
			data: [
				{
					music: lks?.results || null,
					musicVideo: lks5?.results || null,
					audiobook: lks3?.results || null,
					podcast: lks4?.results || null,
					tvShow: lks6?.results || null,
				},
				parselks2?.data?.[0]?.data?.sections || null,
			],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const stockCake = async function stockCake(query: string) {
	if (!query) return null;
	try {
		const searchUrl = `https://stockcake.com/api/search-typesense?size=100&page=1&locale=en&keyword=${encodeURIComponent(query)}`;
		let req = await fetch(searchUrl, { headers: commonHeaders });

		// At certain condition Cloudflare temp-block for TLS Fingerprinting
		if (req.status === 403) req = await fetch(searchUrl, { headers: commonHeaders });

		if (req.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		const res: any = await req.json();
		return { total: res.total, data: res?.results || [] };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Pixabay = async function Pixabay(query: string, opts?: { orientation?: string; order?: string }) {
	if (!query) return null;
	try {
		const extraQs = `${opts?.orientation ? `&orientation=${opts.orientation}` : ""}${opts?.order ? `&order=${opts.order}` : ""}`;
		const req = await fetch(`https://pixabay.com/en/images/search/${encodeURIComponent(query)}/?pagi=1${extraQs}`, {
			headers: {
				...commonHeaders,
				Accept: "application/json",
				"x-fetch-bootstrap": "1",
				"sec-fetch-dest": "empty",
				"sec-fetch-mode": "cors",
				"sec-fetch-site": "same-origin",
				referer: `https://pixabay.com/id/images/search/${encodeURIComponent(query)}/`,
				"User-Agent": commonHeaders["User-Agent"] + " Pixabay",
			},
		});

		if (req.status === 403) {
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		}

		const res: any = await req.json();
		const res2: any = res.page.results?.map((a: any) => (a?.mediaType === "photo" ? a : null)).filter(Boolean);
		return { total: res.page.total, data: res2 || [] };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const LastfmProfile = async function LastfmProfile(query: string) {
	if (!query) return null;

	const headers = {
		"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
		Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
		"Accept-Language": "en-US,en;q=0.9",
		"sec-ch-ua": '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
		"sec-ch-ua-mobile": "?0",
		"sec-ch-ua-platform": '"Windows"',
		"Sec-Fetch-Dest": "document",
		"Sec-Fetch-Mode": "navigate",
		"Sec-Fetch-Site": "none",
		"Sec-Fetch-User": "?1",
		"Upgrade-Insecure-Requests": "1",
	};
	const parseNum = (v: any): number | null => {
		const n = parseInt(String(v ?? "").replace(/,/g, ""), 10);
		return Number.isFinite(n) ? n : null;
	};
	const stripTags = (s: string): string =>
		decodeHTML(
			s
				.replace(/<script[\s\S]*?<\/script>/gi, " ")
				.replace(/<style[\s\S]*?<\/style>/gi, " ")
				.replace(/<[^>]+>/g, " ")
				.replace(/&nbsp;/g, " ")
				.replace(/\s+/g, " ")
				.trim(),
		);
	const absUrl = (p: string) => {
		const d = decodeHTML(p);
		return d.startsWith("http") ? d : "https://www.last.fm" + d;
	};
	const sizedImage = (u: string | null) => (u ? decodeHTML(u).replace(/\/i\/u\/[^/]+\//, "/i/u/avatar0s/") : u);
	const fastlyFetch = async (url: string): Promise<{ status: number; text: string } | null> =>
		await fetchWithFastlyChallenge({
			origin: "https://www.last.fm",
			url,
			userAgent: headers["User-Agent"],
			headers: {
				Accept: headers.Accept,
				"Accept-Language": headers["Accept-Language"],
				"Sec-Fetch-Dest": "document",
				"Sec-Fetch-Mode": "navigate",
				"Sec-Fetch-Site": "none",
				"Sec-Fetch-User": "?1",
				"Upgrade-Insecure-Requests": "1",
			},
			warmupPath: "/pro",
			triggerPath: "/join",
			cacheKey: "lastfm",
		});
	const fetchText = async (url: string): Promise<{ status: number; text: string }> => {
		const viaFastly = await fastlyFetch(url);
		if (viaFastly && viaFastly.status === 200 && !isFastlyBlockedPage(viaFastly.status, viaFastly.text) && !viaFastly.text.includes("Last.fm - Rate Limited")) {
			return viaFastly;
		}
		let last = viaFastly || { status: 0, text: "" };
		for (let attempt = 0; attempt < 3; attempt++) {
			const session = new HttpcloakSession({
				preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
				httpVersion: "h2",
				timeout: 30,
			});
			const res: any = await session.get(url, { headers });
			let text = "";
			try {
				text = await res.text();
			} catch {
				const b = res?.body ?? res?.data ?? "";
				text = Buffer.isBuffer(b) ? b.toString("utf8") : b instanceof Uint8Array ? new TextDecoder().decode(b) : String(b);
			}
			last = { status: res?.statusCode ?? res?.status ?? 0, text };
			if (last.status === 200 && !text.includes("Client Challenge") && !text.includes("Temporarily unavailable")) break;
			if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
		}
		return last;
	};
	const apiFallback = async (artist: string): Promise<any> => {
		const key = process.env.LASTFM_API_KEY || process.env.LASTFM_KEY;
		if (!key) return null;
		try {
			const api = async (method: string, extra: string) => {
				const url = `https://ws.audioscrobbler.com/2.0/?method=${method}&artist=${encodeURIComponent(artist)}&api_key=${key}&format=json${extra}`;
				for (let attempt = 0; attempt < 4; attempt++) {
					const r = await fetch(url);
					if (r.status === 429 && attempt < 3) {
						const retryAfter = parseInt(r.headers.get("retry-after") || "", 10);
						const waitMs = Number.isFinite(retryAfter) ? retryAfter * 1000 : Math.min(8000, 1000 * 2 ** attempt);
						await new Promise((resolve) => setTimeout(resolve, waitMs));
						continue;
					}
					return r.ok ? await r.json() : null;
				}
				return null;
			};
			const [info, topTracksRes, topAlbumsRes, searchRes] = await Promise.all([api("artist.getinfo", ""), api("artist.gettoptracks", "&limit=10"), api("artist.gettopalbums", "&limit=10"), api("artist.search", "&limit=10")]);
			const a = info?.artist;
			if (!a) return null;
			const bioRaw = a?.bio?.content || a?.bio?.summary || "";
			const bioLinks: any[] = [];
			{
				const seenLinks = new Set<string>();
				for (const lm of String(bioRaw || "").matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
					const linkText = stripTags(lm[2]).trim();
					if (!linkText || /^(read more|view wiki)$/i.test(linkText) || lm[1].includes("+wiki") || seenLinks.has(lm[1])) continue;
					seenLinks.add(lm[1]);
					bioLinks.push({ text: linkText, url: absUrl(lm[1]) });
				}
			}
			const searchedArtists = (Array.isArray(searchRes?.results?.artistmatches?.artist) ? searchRes.results.artistmatches.artist : []).map((s: any) => ({
				name: s.name || null,
				url: s.url || null,
				listeners: parseNum(s.listeners),
				image: sizedImage((Array.isArray(s.image) && (s.image[s.image.length - 1]?.["#text"] || null)) || null),
			}));
			return {
				source: "api",
				data: {
					artists: searchedArtists,
					profile: {
						name: a.name || artist,
						url: a.url || null,
						image: sizedImage((Array.isArray(a.image) && (a.image[a.image.length - 1]?.["#text"] || null)) || null),
						listeners: parseNum(a?.stats?.listeners),
						scrobbles: parseNum(a?.stats?.playcount),
						metadata: {},
						latestRelease: null,
						photos: [],
						topTracks: (Array.isArray(topTracksRes?.toptracks?.track) ? topTracksRes.toptracks.track : []).map((t: any, i: number) => ({
							rank: i + 1,
							name: t.name || null,
							url: t.url || null,
							playcount: parseNum(t.playcount),
							listeners: parseNum(t.listeners),
							image: sizedImage((Array.isArray(t.image) && (t.image[t.image.length - 1]?.["#text"] || null)) || null),
						})),
						albums: (Array.isArray(topAlbumsRes?.topalbums?.album) ? topAlbumsRes.topalbums.album : []).map((al: any) => ({
							name: al.name || null,
							url: al.url || null,
							listeners: null,
							playcount: parseNum(al.playcount),
							releasedAt: null,
							trackCount: null,
							image: sizedImage((Array.isArray(al.image) && (al.image[al.image.length - 1]?.["#text"] || null)) || null),
						})),
						similarArtists: (Array.isArray(a?.similar?.artist) ? a.similar.artist : []).map((s: any) => ({
							name: s.name || null,
							url: s.url || null,
							image: sizedImage((Array.isArray(s.image) && (s.image[s.image.length - 1]?.["#text"] || null)) || null),
						})),
						tags: (Array.isArray(a?.tags?.tag) ? a.tags.tag : []).map((tg: any) => ({
							name: tg.name || null,
							url: tg.url || null,
						})),
						bio: bioRaw ? stripTags(String(bioRaw)) : null,
						bioLinks,
					},
				},
			};
		} catch {
			return null;
		}
	};

	try {
		const search = await fetchText(`https://www.last.fm/search/artists?q=${encodeURIComponent(query)}`);
		const artists: any[] = [];
		{
			const seen = new Set<string>();
			for (const m of search.text.matchAll(/<li\s[^>]*artist-result[\s\S]*?<\/li>/g)) {
				const card = m[0];
				const chref = card.match(/<a\s[^>]*href="(\/music\/[^"]+)"/)?.[1] || null;
				if (!chref || seen.has(chref)) continue;
				seen.add(chref);
				const listenersText = card.match(/artist-result-listeners[\s\S]*?>\s*([\d,]+)/)?.[1] || "";
				artists.push({
					name: decodeHTML(card.match(/link-block-target[^>]*>([^<]+)</)?.[1] || card.match(/title="([^"]*)"/)?.[1] || "").trim() || null,
					url: absUrl(chref),
					listeners: parseNum(listenersText),
					image: sizedImage(card.match(/<img[^>]*src="([^"]+)"/)?.[1] || null),
				});
			}
		}
		if (!artists.length) {
			const listIdx = search.text.indexOf("artist-results");
			const fh = listIdx >= 0 ? search.text.slice(listIdx).match(/<a\s[^>]*href="(\/music\/[^"]+)"/)?.[1] : null;
			if (fh)
				artists.push({
					name: null,
					url: absUrl(fh),
					listeners: null,
					image: null,
				});
		}
		if (!artists.length) return (await apiFallback(query)) || { data: null };
		const topHref = artists[0].url.replace("https://www.last.fm", "");
		const searchName = artists[0].name || null;
		let profile: any = null;
		try {
			const page = await fetchText(`https://www.last.fm${topHref}?_pjax=%23content`);
			if (page.status !== 200 || page.text.includes("Client Challenge") || page.text.includes("Temporarily unavailable")) {
				throw new Error("Last.fm artist page blocked");
			}
			const html = page.text;

			let listeners: number | null = null;
			let scrobbles: number | null = null;
			for (const m of html.matchAll(/header-metadata-tnew-title">\s*([^<]+?)\s*<\/h4>[\s\S]*?<abbr[^>]*title="([^"]+)"/g)) {
				const label = m[1].trim().toLowerCase();
				if (label === "listeners") listeners = parseNum(m[2]);
				else if (label === "scrobbles") scrobbles = parseNum(m[2]);
			}

			const name = searchName || decodeHTML(html.match(/<meta property="og:title" content="([^"]*)"/)?.[1] || "").trim() || query;
			const ogImage = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/)?.[1] || null;
			const headerIdx = html.indexOf("artist-header");
			const headerImg = headerIdx >= 0 ? html.slice(headerIdx, headerIdx + 6000).match(/<img[^>]*src="([^"]*\/i\/u\/[^"]*)"/)?.[1] || null : null;
			const avatarImg = html.match(/<img[^>]*src="([^"]*\/i\/u\/avatar[^"]*)"/)?.[1] || null;
			const isDefaultAvatar = (u: string | null) => !!u && u.includes("c6f59c1e5e7240a4c0d427abd71f3dbb");
			const image = sizedImage([ogImage, headerImg, avatarImg].find((u) => u && !isDefaultAvatar(u)) || null);

			let latestRelease: any = null;
			{
				const lr = html.match(/Latest release[\s\S]*?<a\s[^>]*href="(\/music\/[^"]+)"[^>]*>([^<]+)<\/a>[\s\S]*?artist-header-featured-items-item-date[\s\S]*?>\s*([^<]+?)\s*<\/p>/);
				if (lr)
					latestRelease = {
						name: decodeHTML(lr[2].trim()),
						url: absUrl(lr[1]),
						releasedAt: decodeHTML(lr[3].trim()),
					};
			}

			const topTracks: any[] = [];
			html
				.split(/<tr\s[^>]*?chartlist-row/)
				.slice(1)
				.forEach((rowSeg, idx) => {
					const nm = rowSeg.match(/chartlist-name[\s\S]*?<a\s[^>]*href="([^"]+)"[^>]*>([^<]*)</);
					if (!nm) return;
					const barText = stripTags(rowSeg.slice(rowSeg.indexOf("chartlist-count-bar")));
					const lm = barText.match(/(\d[\d,]*)/);
					topTracks.push({
						rank: idx + 1,
						name: decodeHTML(nm[2] || "").trim() || null,
						url: absUrl(nm[1]),
						playcount: null,
						listeners: lm ? parseNum(lm[1]) : null,
						image: sizedImage(rowSeg.match(/chartlist-image[\s\S]*?<img[^>]*src="([^"]+)"/)?.[1] || null),
					});
				});

			const albums: any[] = [];
			{
				const secStart = html.indexOf("artist-top-albums--");
				const sec = secStart >= 0 ? html.slice(secStart, html.indexOf("</ol>", secStart)) : "";
				for (const m of sec.matchAll(/<li\s[^>]*artist-top-albums-item-wrap[\s\S]*?<\/li>/g)) {
					const item = m[0];
					const am = item.match(/<a\s[^>]*href="(\/music\/[^"]+)"[^>]*>([^<]+)<\/a>/);
					if (!am) continue;
					const itemText = stripTags(item);
					const listenersText = itemText.match(/(\d[\d,]*)\s*listeners/)?.[1] || "";
					const auxMatch = itemText.match(/(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})\s*·\s*(\d[\d,]*)\s*track/);
					const auxParts = auxMatch ? [auxMatch[1], auxMatch[2] + " track"] : [];
					albums.push({
						name: decodeHTML(am[2].trim()),
						url: absUrl(am[1]),
						listeners: parseNum(listenersText),
						playcount: null,
						releasedAt: auxParts[0] || null,
						trackCount: parseNum((auxParts[1] || "").match(/(\d[\d,]*)/)?.[1]),
						image: sizedImage(item.match(/<img[^>]*src="([^"]+)"/)?.[1] || null),
					});
				}
			}

			const similarArtists: any[] = [];
			{
				const secStart = html.indexOf("artist-similar-artists-sidebar");
				const sec = secStart >= 0 ? html.slice(secStart, html.indexOf("</ol>", secStart)) : "";
				for (const m of sec.matchAll(/<li\s[^>]*artist-similar-artists-sidebar-item-wrap[\s\S]*?<\/li>/g)) {
					const item = m[0];
					const sm = item.match(/<a\s[^>]*href="(\/music\/[^"]+)"[^>]*>([^<]+)<\/a>/);
					if (!sm) continue;
					similarArtists.push({
						name: decodeHTML(sm[2].trim()),
						url: absUrl(sm[1]),
						image: sizedImage(item.match(/<img[^>]*src="([^"]+)"/)?.[1] || null),
					});
				}
			}

			const tags: any[] = [];
			{
				const seen = new Set<string>();
				for (const m of html.matchAll(/<a\s[^>]*href="(\/tag\/[^"]+)"[^>]*>([^<]+)<\/a>/g)) {
					if (seen.has(m[1])) continue;
					seen.add(m[1]);
					tags.push({ name: decodeHTML(m[2].trim()), url: absUrl(m[1]) });
				}
			}

			const bioLinks: any[] = [];
			let bio: string | null = null;
			{
				const wi = html.indexOf("wiki-column");
				const wi2 = html.indexOf("wiki-content");
				const rawSlice = wi >= 0 ? html.slice(wi, wi + 30000) : wi2 >= 0 ? html.slice(wi2, wi2 + 20000) : "";
				if (rawSlice) {
					const segs = wi >= 0 ? rawSlice.split("wiki-block-inner-2").slice(1) : [rawSlice];
					let best = "";
					let bestSeg = "";
					for (const seg of segs) {
						let txt = stripTags(seg).replace(/^(\S+\s+)?">\s*/, "");
						let cut = txt.length;
						const rmIdx = txt.toLowerCase().indexOf("read more");
						if (rmIdx > 0) cut = Math.min(cut, rmIdx);
						for (const mk of ["Top Tracks", "Albums", "Similar To", "Tag this artist", "Upcoming Events", "Join others", "View wiki", "Related Tags", "Add tags", "View all tags"]) {
							const ci = txt.indexOf(mk);
							if (ci > 0 && ci < cut) cut = ci;
						}
						txt = txt
							.slice(0, cut)
							.replace(/…+\s*$/, "")
							.trim();
						if (rmIdx > 0) {
							const lastDot = txt.lastIndexOf(". ");
							if (lastDot > 80) txt = txt.slice(0, lastDot + 1);
						}
						if (txt.length > best.length) {
							best = txt;
							bestSeg = seg;
						}
					}
					bio = best || null;
					const seenLinks = new Set<string>();
					for (const lm of bestSeg.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
						const linkText = stripTags(lm[2]).trim();
						if (!linkText || /^(read more|view wiki)$/i.test(linkText) || lm[1].includes("+wiki") || seenLinks.has(lm[1])) continue;
						seenLinks.add(lm[1]);
						bioLinks.push({ text: linkText, url: absUrl(lm[1]) });
					}
				}
			}

			const metadata: Record<string, string> = {};
			{
				const dl = html.match(/<dl class="catalogue-metadata">([\s\S]*?)<\/dl>/)?.[1] || "";
				for (const m of dl.matchAll(/<dt[^>]*>([^<]+)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)) {
					metadata[decodeHTML(m[1].trim())] = stripTags(m[2]);
				}
			}
			const photos: any[] = [];
			{
				const secStart = html.indexOf("sidebar-image-list");
				const sec = secStart >= 0 ? html.slice(secStart, html.indexOf("</ul>", secStart)) : "";
				for (const m of sec.matchAll(/<a\s[^>]*href="(\/music\/[^"]+\/\+images\/[^"]+)"[^>]*>[\s\S]*?<img[^>]*src="([^"]+)"/g)) {
					photos.push({ url: absUrl(m[1]), image: sizedImage(m[2]) });
					if (photos.length >= 12) break;
				}
			}

			if (listeners === null && scrobbles === null && topTracks.length === 0 && albums.length === 0) {
				throw new Error("Last.fm artist page parse empty");
			}

			profile = {
				name,
				url: absUrl(topHref),
				image,
				listeners,
				scrobbles,
				metadata,
				latestRelease,
				topTracks,
				albums,
				similarArtists,
				tags,
				photos,
				bio,
				bioLinks,
			};
		} catch (e) {
			console.error(e);
			const fb = await apiFallback(searchName || query);
			if (fb) {
				if (!fb.data.artists?.length) fb.data.artists = artists;
				return fb;
			}
			return { source: "web", data: { artists, profile: null } };
		}
		return { source: "web", data: { artists, profile } };
	} catch (e) {
		console.error(e);
		return (await apiFallback(query)) || { data: null };
	}
};
const extractSnapFlightText = (page: string): string => extractFlightPushContents(page).join("");
const extractSnapJsonObjectAt = (text: string, keyIdx: number): any | null => {
	let depth = 0;
	let start = -1;
	let instr = false;
	for (let k = keyIdx - 1; k >= 0 && keyIdx - k < 30000; k--) {
		const ch = text[k];
		if (ch === '"') {
			let bs = 0;
			let j = k - 1;
			while (j >= 0 && text[j] === "\\") {
				bs++;
				j--;
			}
			if (bs % 2 === 0) instr = !instr;
		} else if (!instr) {
			if (ch === "}") depth++;
			else if (ch === "{") {
				if (depth === 0) {
					start = k;
					break;
				}
				depth--;
			}
		}
	}
	if (start < 0) return null;
	let d = 0;
	instr = false;
	let esc = false;
	for (let k = start; k < text.length; k++) {
		const ch = text[k];
		if (instr) {
			if (esc) esc = false;
			else if (ch === "\\") esc = true;
			else if (ch === '"') instr = false;
		} else {
			if (ch === '"') instr = true;
			else if (ch === "{") d++;
			else if (ch === "}") {
				d--;
				if (d === 0) {
					try {
						return JSON.parse(text.slice(start, k + 1));
					} catch {
						return null;
					}
				}
			}
		}
	}
	return null;
};
export const SnapchatProfile = async function SnapchatProfile(query: string) {
	if (!query) return null;
	try {
		const req = await fetch(`https://www.snapchat.com/@${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});

		if (req.status === 403) {
			return { error: "IP Blocked" };
		}

		const res: any = await req.text();
		let finalres: any;
		try {
			finalres = parseScriptJsonAfter(res, 'script id="__NEXT_DATA__" type="application/json">');
		} catch {}

		if (finalres?.props?.pageProps && !finalres.props.pageProps.status) {
			const { viewerInfo, localization, showSnapExpiredToast, lensCursor, curatedHighlightsCursor, spotlightHighlightsCursor, gaid, locale, messages, serverSideConfigs, ...secres } = finalres.props.pageProps;
			return {
				data: {
					...secres,
					...(secres?.encodedSpotlightComments
						? {
								encodedSpotlightComments: JSON.parse(secres.encodedSpotlightComments).flat(Infinity),
							}
						: {}),
					userProfile: secres?.userProfile?.publicProfileInfo || null,
				},
			};
		}

		const html: string = typeof res === "string" ? res : "";
		const flight = extractSnapFlightText(html);
		let flightProfile: any = null;
		const ppKey = flight.indexOf('"publicProfile":');
		if (ppKey >= 0) {
			const unameKey = flight.indexOf('"username"', ppKey + 17);
			if (unameKey >= 0) flightProfile = extractSnapJsonObjectAt(flight, unameKey);
		}
		const tiles: any[] = [];
		const players: any[] = [];
		{
			let idx = -1;
			let guard = 0;
			while ((idx = flight.indexOf('"viewCount":', idx + 1)) >= 0 && guard++ < 300) {
				const obj = extractSnapJsonObjectAt(flight, idx);
				if (!obj || typeof obj.viewCount !== "number") continue;
				if (typeof obj.href === "string") tiles.push(obj);
				else if (typeof obj.videoUrl === "string") players.push(obj);
			}
		}
		const playerBySnap: Record<string, any> = {};
		const playerByCounts: Record<string, any> = {};
		for (const p of players) {
			const key = p.rawSnapId || p.id;
			if (key) playerBySnap[String(key)] = p;
			playerByCounts[[p.viewCount, p.likeCount, p.commentCount, p.shareCount].join("|")] = p;
		}
		const seenHrefs = new Set<string>();
		const posts: any[] = [];
		for (const t of tiles) {
			if (!t.href || seenHrefs.has(t.href)) continue;
			seenHrefs.add(t.href);
			const href: string = t.href;
			const segs = href.split("/");
			const sid = segs.length ? segs[segs.length - 1] : null;
			const countsKey = [t.viewCount, t.likeCount, t.commentCount, t.shareCount].join("|");
			const pl = (sid && playerBySnap[sid]) || playerByCounts[countsKey] || null;
			const type = href.includes("/spotlight/") ? "spotlight" : href.includes("/highlight/") ? "highlight" : "unknown";
			posts.push({
				id: sid || t.id || null,
				type,
				title: t.title ? decodeHTML(String(t.title)) : null,
				description: t.description ? decodeHTML(String(t.description)) : null,
				caption: pl && pl.caption ? decodeHTML(String(pl.caption)) : null,
				creatorName: t.creatorName || (pl && pl.creatorName) || null,
				url: href.startsWith("http") ? href : "https://www.snapchat.com" + href,
				thumbnailUrl: t.thumbnailUrl || null,
				previewUrl: t.videoPreviewUrl || null,
				posterUrl: (pl && pl.posterUrl) || null,
				videoUrl: (pl && pl.videoUrl) || null,
				transcriptUrl: (pl && pl.transcriptUrl) || null,
				viewCount: t.viewCount,
				likeCount: t.likeCount,
				commentCount: t.commentCount,
				shareCount: t.shareCount,
				recommendCount: pl && typeof pl.recommendCount === "number" ? pl.recommendCount : null,
				uploadTimestampMs: (pl && pl.uploadTimestampMs) || null,
				keywords: Array.isArray(t.keywords) ? t.keywords : [],
			});
		}
		const pickText = (re: RegExp): string | null => {
			const m = html.match(re);
			if (!m) return null;
			const v = (m[1] || "").trim();
			return v ? decodeHTML(v) : null;
		};
		const htmlDisplayName = pickText(/data-testid="user-profile-display-name"[^>]*>([^<]+)</);
		const htmlHandle = pickText(/data-testid="user-profile-handle"[^>]*>([^<]+)</);
		const handle = (flightProfile && flightProfile.username) || htmlHandle || null;
		const displayName = (flightProfile && flightProfile.title) || htmlDisplayName || null;
		const subscriberCountText = pickText(/data-testid="profile-subscriber-count"[^>]*>([^<]+)</);
		const lastUpdatedText = pickText(/data-testid="profile-last-updated"[^>]*>([^<]+)</);
		const rawUpdated = flightProfile && Number(flightProfile.lastUpdateTimestampMs);
		const lastUpdated = rawUpdated && Number.isFinite(rawUpdated) && rawUpdated > 0 ? Math.floor(rawUpdated / 1000) : lastUpdatedText && Number.isFinite(Date.parse(lastUpdatedText.replace(/^Last updated\s*/i, ""))) ? Math.floor(Date.parse(lastUpdatedText.replace(/^Last updated\s*/i, "")) / 1000) : null;
		let avatar: string | null = (flightProfile && flightProfile.profilePictureUrl) || null;
		if (!avatar) {
			const avatarTag = html.match(/<img[^>]*alt="[^"]*profile picture"[^>]*>/i)?.[0] || html.match(/<img[^>]*class="[^"]*avatar[^"]*"[^>]*>/i)?.[0] || null;
			if (avatarTag) avatar = avatarTag.match(/src="([^"]+)"/)?.[1] || null;
		}
		const htmlBadge = html.match(/data-testid="profile-badge"[^>]*?data-badge="([^"]+)"/)?.[1] || html.match(/data-badge="([^"]+)"[^>]*?data-testid="profile-badge"/)?.[1] || null;
		const badge = (flightProfile && flightProfile.badge) || htmlBadge || null;
		const pageTitle = pickText(/<title[^>]*>(.*?)<\/title>/s);
		const canonical = html.match(/<link rel="canonical"[^>]*href="([^"]+)"/)?.[1] || null;
		const ogTitle = html.match(/<meta property="og:title" content="([^"]*)"/)?.[1] || null;
		const ogDescription = html.match(/<meta property="og:description" content="([^"]*)"/)?.[1] || null;
		const ogImage = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1] || null;

		if (!handle && !displayName && posts.length === 0) return { data: null };
		const username = handle || query;
		return {
			data: {
				handle: username,
				displayName: displayName || null,
				bio: (flightProfile && flightProfile.bio) || null,
				subscriberCount: flightProfile && typeof flightProfile.subscriberCount === "number" ? flightProfile.subscriberCount : null,
				subscriberCountText: subscriberCountText || null,
				lastUpdated: lastUpdated || null,
				avatar,
				heroImage: (flightProfile && flightProfile.squareHeroImageUrl) || null,
				verified: badge !== null,
				badge,
				category: flightProfile && typeof flightProfile.category === "number" ? flightProfile.category : null,
				tier: flightProfile && typeof flightProfile.tier === "number" ? flightProfile.tier : null,
				websiteUrl: (flightProfile && flightProfile.websiteUrl) || null,
				userId: (flightProfile && flightProfile.userId) || null,
				relatedAccounts: flightProfile && Array.isArray(flightProfile.relatedAccounts) ? flightProfile.relatedAccounts : [],
				title: pageTitle,
				canonical,
				ogTitle: ogTitle ? decodeHTML(ogTitle) : null,
				ogDescription: ogDescription ? decodeHTML(ogDescription) : null,
				ogImage,
				posts,
				postCount: posts.length,
				userProfile: {
					username,
					displayName: displayName || null,
					bio: (flightProfile && flightProfile.bio) || null,
					subscriberCount: flightProfile && typeof flightProfile.subscriberCount === "number" ? flightProfile.subscriberCount : null,
					subscriberCountText: subscriberCountText || null,
					avatar,
					verified: badge !== null,
				},
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const SnapchatSearch = async function SnapchatSearch(query: string) {
	if (!query) return null;
	try {
		const req = await fetch(`https://www.snapchat.com/explore/${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});

		if (req.status === 403) {
			return { error: "IP Blocked" };
		}

		const html: any = await req.text();
		if (typeof html !== "string" || !html) return { data: null };
		const flight = extractSnapFlightText(html);

		const flightTiles: Record<string, any> = {};
		const flightPlayers: Record<string, any> = {};
		{
			let idx = -1;
			let guard = 0;
			while ((idx = flight.indexOf('"viewCount":', idx + 1)) >= 0 && guard++ < 400) {
				const obj = extractSnapJsonObjectAt(flight, idx);
				if (!obj || typeof obj.viewCount !== "number") continue;
				if (typeof obj.href === "string" && obj.href.includes("/spotlight/")) {
					const segs = obj.href.split("/");
					flightTiles[segs[segs.length - 1]] = obj;
				} else if (typeof obj.videoUrl === "string") {
					const key = String(obj.rawSnapId || obj.id || "");
					if (key) flightPlayers[key] = obj;
				}
			}
		}

		const profiles: any[] = [];
		{
			const re = /<a\b([^>]*data-testid="explore-profile-card"[^>]*)>([\s\S]*?)<\/a>/g;
			let m: RegExpExecArray | null;
			while ((m = re.exec(html))) {
				const attrs = m[1];
				const inner = m[2];
				const href = attrs.match(/href="([^"]+)"/)?.[1] || null;
				const resultId = attrs.match(/data-explore-result-id="([^"]+)"/)?.[1] || null;
				const avatar = inner.match(/<img[^>]*src="([^"]+)"[^>]*>/)?.[1] || null;
				const name = inner.match(/__name">([^<]+)</)?.[1] || null;
				const verified = inner.includes("__badge");
				const sub = inner.match(/__subtitle"><span>([^<]*)<\/span><span[^>]*><b>([^<]*)<\/b>\s*Followers/);
				profiles.push({
					handle: href && href.startsWith("/@") ? href.slice(2) : href ? decodeHTML(href) : null,
					url: href ? (href.startsWith("http") ? href : "https://www.snapchat.com" + href) : null,
					displayName: name ? decodeHTML(name) : null,
					subtitleHandle: sub ? decodeHTML(sub[1]) : null,
					followersText: sub ? decodeHTML(sub[2]) + " Followers" : null,
					avatar,
					verified,
					resultId,
				});
			}
		}

		const spotlight: any[] = [];
		{
			const re = /<article\b([^>]*data-testid="spotlight-tile"[^>]*)>([\s\S]*?)<\/article>/g;
			let m: RegExpExecArray | null;
			while ((m = re.exec(html))) {
				const attrs = m[1];
				const inner = m[2];
				const tileId = attrs.match(/data-tile-id="([^"]+)"/)?.[1] || null;
				const linkTag = inner.match(/<a\b[^>]*>/)?.[0] || "";
				const href = linkTag.match(/href="([^"]+)"/)?.[1] || null;
				const label = linkTag.match(/aria-label="([^"]*)"/)?.[1] || null;
				const thumb = inner.match(/<img[^>]*src="([^"]+)"[^>]*>/)?.[1] || null;
				const stats: Record<string, string> = {};
				const sre = /data-stat="([a-z]+)"[^>]*aria-label="([^"]+)"/g;
				let sm: RegExpExecArray | null;
				while ((sm = sre.exec(inner))) stats[sm[1]] = decodeHTML(sm[2]);
				const ft = (tileId && flightTiles[tileId]) || null;
				const segs = (href || "").split("/");
				const sid = segs.length ? segs[segs.length - 1] : tileId;
				const pl = (sid && flightPlayers[sid]) || null;
				spotlight.push({
					id: tileId,
					title: label ? decodeHTML(label) : ft && ft.title ? decodeHTML(String(ft.title)) : null,
					description: ft && ft.description ? decodeHTML(String(ft.description)) : null,
					creatorName: (ft && ft.creatorName) || null,
					url: href ? (href.startsWith("http") ? href : "https://www.snapchat.com" + href) : null,
					thumbnailUrl: thumb || (ft && ft.thumbnailUrl) || null,
					previewUrl: (ft && ft.videoPreviewUrl) || null,
					posterUrl: (pl && pl.posterUrl) || null,
					videoUrl: (pl && pl.videoUrl) || null,
					transcriptUrl: (pl && pl.transcriptUrl) || null,
					viewCount: (ft && ft.viewCount) ?? null,
					likeCount: (ft && ft.likeCount) ?? null,
					commentCount: (ft && ft.commentCount) ?? null,
					shareCount: (ft && ft.shareCount) ?? null,
					statsText: stats,
					keywords: ft && Array.isArray(ft.keywords) ? ft.keywords : [],
				});
			}
		}

		const lenses: any[] = [];
		{
			const re = /<a\b([^>]*data-testid="explore-lens-card"[^>]*)>([\s\S]*?)<\/a>/g;
			let m: RegExpExecArray | null;
			while ((m = re.exec(html))) {
				const attrs = m[1];
				const inner = m[2];
				const href = attrs.match(/href="([^"]+)"/)?.[1] || null;
				const resultId = attrs.match(/data-explore-result-id="([^"]+)"/)?.[1] || null;
				const imgs = [...inner.matchAll(/<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>/g)].map((x) => ({ src: x[1], alt: x[2] }));
				const portrait = imgs[0] || null;
				const icon = inner.match(/__lensIcon"[^>]*src="([^"]+)"/)?.[1] || imgs[1]?.src || null;
				const name = inner.match(/__lensName">([^<]+)</)?.[1] || null;
				const creator = inner.match(/__creator">([^<]+)</)?.[1] || null;
				lenses.push({
					name: name ? decodeHTML(name) : portrait && portrait.alt ? decodeHTML(portrait.alt.split(" by ")[0]) : null,
					creator: creator ? decodeHTML(creator) : null,
					url: href ? decodeHTML(href) : null,
					thumbnailUrl: portrait?.src || null,
					iconUrl: icon || null,
					resultId,
				});
			}
		}

		const topics: any[] = [];
		{
			const re = /<a\b[^>]*data-explore-topic="([^"]+)"[^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g;
			let m: RegExpExecArray | null;
			while ((m = re.exec(html))) {
				topics.push({
					topic: decodeHTML(m[1]),
					label: decodeHTML(m[3] || m[1]),
					url: m[2].startsWith("http") ? m[2] : "https://www.snapchat.com" + m[2],
				});
			}
		}

		const episodes: any[] = [];
		{
			const re = /<article\b([^>]*episodeCard[^>]*)>([\s\S]*?)<\/article>/g;
			let m: RegExpExecArray | null;
			while ((m = re.exec(html))) {
				const attrs = m[1];
				const inner = m[2];
				const resultId = attrs.match(/data-explore-result-id="([^"]+)"/)?.[1] || null;
				const mediaTag = inner.match(/<a\b[^>]*episodeMedia[^>]*>[\s\S]*?<img\b([^>]*)>/) || inner.match(/<img\b([^>]*)>/) || null;
				const mediaHref = inner.match(/<a\b[^>]*episodeMedia[^>]*href="([^"]+)"/)?.[1] || inner.match(/<a\b[^>]*href="([^"]+)"[^>]*>\s*<img/)?.[1] || null;
				const imgAttrs = mediaTag ? mediaTag[1] : "";
				const thumb = imgAttrs.match(/src="([^"]+)"/)?.[1] || null;
				const alt = imgAttrs.match(/alt="([^"]*)"/)?.[1] || null;
				const pubBlock = inner.match(/__publisher"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/) || null;
				const pubName = pubBlock ? pubBlock[2].replace(/<[^>]+>/g, "").trim() : null;
				const titleBlock = inner.match(/__episodeTitle"[^>]*>([\s\S]*?)<\/p>/)?.[1] || "";
				const time = titleBlock.match(/dateTime="([^"]+)"/)?.[1] || null;
				const timeAgo =
					titleBlock
						.replace(/<[^>]+>/g, " ")
						.replace(/\s+/g, " ")
						.trim() || null;
				episodes.push({
					title: alt ? decodeHTML(alt) : null,
					url: mediaHref ? (mediaHref.startsWith("http") ? mediaHref : "https://www.snapchat.com" + mediaHref) : null,
					thumbnailUrl: thumb || null,
					publisherName: pubName ? decodeHTML(pubName) : null,
					publisherUrl: pubBlock ? (pubBlock[1].startsWith("http") ? pubBlock[1] : "https://www.snapchat.com" + pubBlock[1]) : null,
					publishedAt: time,
					timeAgo,
					resultId,
				});
			}
		}

		const order: string[] = [];
		const firstIdx: Record<string, number> = {};
		const mark = (kind: string, needle: string) => {
			const i = html.indexOf(needle);
			if (i >= 0) firstIdx[kind] = i;
		};
		mark("profiles", 'data-testid="explore-profile-card"');
		mark("spotlight", 'data-testid="spotlight-tile"');
		mark("lenses", 'data-testid="explore-lens-card"');
		mark("topics", "explore-topics");
		mark("episodes", "explore-preview-episodes");
		for (const k of Object.keys(firstIdx).sort((a, b) => firstIdx[a] - firstIdx[b])) order.push(k);

		if (!profiles.length && !spotlight.length && !lenses.length && !topics.length && !episodes.length) return { data: null };
		return {
			data: {
				query,
				sections: order,
				profiles,
				spotlight,
				lenses,
				topics,
				episodes,
				counts: {
					profiles: profiles.length,
					spotlight: spotlight.length,
					lenses: lenses.length,
					topics: topics.length,
					episodes: episodes.length,
				},
			},
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const GoogleGemma = async function GoogleGemma(query: string) {
	if (!query) return null;

	try {
		const res = await fetch(atob("aHR0cHM6Ly9tdWx0aS1tb2RhbC5haS5jbG91ZGZsYXJlLmNvbS9hcGkvaW5mZXJlbmNl"), {
			method: "POST",
			headers: { ...commonHeaders, "Content-Type": "application/json" },
			body: JSON.stringify({
				model: "@hf/google/gemma-7b-it",
				prompt: query,
				max_tokens: 256,
				stream: true,
			}),
		});

		if (!res.ok) {
			return { error: `${res.status} - Can't process this` };
		}

		const text = await res.text();
		let response = "";
		let usage = null;

		for (const line of text.split("\n")) {
			const trimmed = line.trim();
			if (!/^data:/.test(trimmed)) continue;
			const payload = trimmed.slice(5).trim();
			if (payload === "[DONE]") break;
			try {
				const json = JSON.parse(payload);
				if (json.response) response += json.response;
				if (json.usage) usage = json.usage;
			} catch {}
		}

		return {
			_warning: "This endpoint will be removed at a certain time",
			response: response || null,
			data: { model: "gemma-7b-it", ...(usage || {}) },
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const DiscordDeleteAutomod = async (token: string, guildId: string, ruleId: string, reasonAudit?: string) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };
	if (!ruleId) return { error: "Missing ruleId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
		...(reasonAudit && { "X-Audit-Log-Reason": reasonAudit }),
	};

	try {
		const ruleUrl = `https://discord.com/api/v10/guilds/${guildId}/auto-moderation/rules/${ruleId}`;
		const req = await discordFetch(ruleUrl, { method: "DELETE", headers });

		if (req.status === 204 || req.status === 200) {
			return { data: [null, req.status] };
		}

		let data: any = null;
		try {
			data = await req.json();
		} catch {}

		return {
			data: null,
			error: data || {
				status: req.status,
				statusText: req.statusText,
			},
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const RadioSearch = async function RadioSearch(query: string, opts?: { tag?: string; codec?: string; bitrateMin?: number; limit?: number }) {
	if (!query) return null;
	try {
		const qs = new URLSearchParams({
			name: query,
			limit: String(opts?.limit ?? 25),
			order: "votes",
			reverse: "true",
		});
		if (opts?.tag) qs.append("tag", opts.tag);
		if (opts?.codec) qs.append("codec", opts.codec);
		if (opts?.bitrateMin) qs.append("bitrateMin", String(opts.bitrateMin));
		const res = await fetch(`https://all.api.radio-browser.info/json/stations/search?${qs.toString()}`, {
			headers: commonHeaders,
		});
		let data: any;
		try {
			data = await res.json();
		} catch {}
		return {
			data: data || null,
		};
	} catch (e: any) {
		return null;
	}
};
// Helper to recursively replace placeholder pattern "{w}x{h}{c}.{f}" with "1x1ss.png" in any string values within an object
function replacePlaceholdersInLockup(value: any): any {
	if (typeof value === "string") {
		return value.replace(/\{w\}x\{h\}\{c\}\.\{f\}/g, "1x1ss.png");
	}
	if (Array.isArray(value)) {
		return value.map(replacePlaceholdersInLockup);
	}
	if (value && typeof value === "object") {
		const newObj: any = {};
		for (const k in value) {
			newObj[k] = replacePlaceholdersInLockup(value[k]);
		}
		return newObj;
	}
	return value;
}
export const AppstoreSearch = async function AppstoreSearch(query: string, type: string) {
	if (!query) return null;
	try {
		const req = await fetch(`https://apps.apple.com/us/${type}/search?term=${query}`, { headers: commonHeaders });

		let parseres: any;
		try {
			const res = await req.text();
			const serverDataMatch = res.match(/<script[^>]*id=["']serialized-server-data["'][^>]*>([\s\S]*?)<\/script>/);
			if (serverDataMatch) {
				parseres = JSON.parse(serverDataMatch[1]);
			}
		} catch (e) {
			console.error("App Store parse error:", e);
		}

		const finalres: any = parseres?.data?.[0]?.data?.shelves?.[0]?.items
			?.filter((a: any) => !!a?.lockup)
			?.map((a: any) => {
				const processedLockup = replacePlaceholdersInLockup(a.lockup);
				const processedAppEvent = replacePlaceholdersInLockup(a?.appEvent);
				return {
					...processedLockup,
					currentEvent: processedAppEvent || null,
				};
			});

		return {
			_warning: "Strict rate-limiting. Response may return null",
			searchType: type,
			data: finalres || null,
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
const cleanDescription = (html: any): string | null => {
	if (typeof html !== "string") return null;
	return decodeHTML(html)
		.replace(/<br\s*\/?>/gi, "\n")
		.replace(/<\/(p|div|li|tr|h[1-6])>/gi, "\n")
		.replace(/<li[^>]*>/gi, "| ")
		.replace(/<[^>]+>/g, "")
		.replace(/[ \t]+\n/g, "\n")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
};
const getPlayStoreBootstrap = async () => {
	if (playStoreBootstrap && playStoreBootstrap.expire > Date.now()) return playStoreBootstrap;
	try {
		const boot = await fetch("https://play.google.com/store/games", {
			headers: commonHeaders,
		});
		const html = await boot.text();
		const fSid = html.match(/"FdrFJe":"(.*?)"/)?.[1];
		const bl = html.match(/"cfb2h":"(.*?)"/)?.[1];
		const x = extractPlayStoreX(html);
		if (!fSid || !bl || !x) return null;
		playStoreBootstrap = { fSid, bl, x, expire: Date.now() + 21600 * 1000 };
	} catch {
		return null;
	}
	return playStoreBootstrap;
};
export const PlayStoreSearch = async function PlayStoreSearch(query: string) {
	if (!query) return null;
	try {
		const cdnThumb = (u: any) => (typeof u === "string" && u.includes("googleusercontent.com") ? `${u.split("=")[0]}=s0` : u);
		const boot = await getPlayStoreBootstrap();
		if (!boot) return { data: null };

		const x = JSON.parse(boot.x);
		const inner = [[[], x, [query], 4, [null, 1], null, null, [], [1]], [1]];
		const payload = [
			["AZO9Cb", JSON.stringify([query, 4, []]), null, "1"],
			["lGYRle", JSON.stringify(inner), null, "3"],
		];

		const url = `https://play.google.com/_/PlayStoreUi/data/batchexecute?rpcids=AZO9Cb%2ClGYRle&source-path=%2Fstore%2Fsearch&f.sid=${encodeURIComponent(boot.fSid)}&bl=${encodeURIComponent(boot.bl)}&hl=en-US&authuser&soc-app=121&soc-platform=1&soc-device=1&_reqid=${Math.floor(Math.random() * 1000000)}&rt=c`;

		const req = await fetch(url, {
			method: "POST",
			headers: {
				...commonHeaders,
				Accept: "*/*",
				"Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
				Referer: "https://play.google.com/",
				Origin: "https://play.google.com",
				"X-Same-Domain": "1",
				"Sec-Fetch-Dest": "empty",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Site": "same-origin",
			},
			body: `f.req=${encodeURIComponent(JSON.stringify([payload]))}&`,
		});

		const text = await req.text();
		let apps: any[] = [];
		for (const line of text.split("\n")) {
			const t = line.trim();
			if (t.charCodeAt(0) !== 91) continue;
			try {
				const arr: any = JSON.parse(t);
				const items = Array.isArray(arr[0]) ? arr : [arr];
				for (const it of items) {
					if (it?.[0] !== "wrb.fr" || it?.[1] !== "lGYRle" || typeof it[2] !== "string") continue;
					const lgy = JSON.parse(it[2]);
					const clusters: any[] = lgy?.[0]?.[1] || [];
					for (const c of clusters) {
						const f16 = c?.[23]?.[16];
						const featured = f16?.[2];
						if (Array.isArray(featured)) {
							const pkg = f16?.[3]?.["12"]?.[0]?.[0];
							if (pkg) {
								const previewImages: string[] = [];
								const isImg = (u: any) => typeof u === "string" && /^https:\/\/(play-lh\.googleusercontent\.com|i\.ytimg\.com)/.test(u);
								const vids = featured[100];
								if (Array.isArray(vids)) {
									for (const v of vids) {
										const t = v?.[1]?.[3]?.[2];
										if (isImg(t)) previewImages.push(cdnThumb(t));
										const p = v?.[0]?.[3]?.[2];
										if (isImg(p)) previewImages.push(cdnThumb(p));
									}
								}
								const shots = Array.isArray(featured[78]?.[0]) ? featured[78][0] : featured[78];
								if (Array.isArray(shots)) {
									for (const s of shots) {
										const u = s?.[3]?.[2];
										if (isImg(u)) previewImages.push(cdnThumb(u));
									}
								}
								apps.push({
									name: featured[0]?.[0] || null,
									package: pkg,
									icon: cdnThumb(featured[95]?.[0]?.[3]?.[2] || null),
									rating: featured[51]?.[0]?.[0] || null,
									genre: featured[79]?.[0]?.[0]?.[0] || null,
									developer: featured[68]?.[0] || null,
									downloads: featured[13]?.[0] || null,
									description: cleanDescription(featured[72]?.[0]?.[1]),
									url: featured[41]?.[0]?.[2] || null,
									contentRating: featured[9]?.[0] || null,
									priceText: featured[19]?.[0] || featured[57]?.[0]?.[0]?.[0]?.[0]?.[3]?.[1] || null,
									previewImage: previewImages,
									highlighted: true,
								});
							}
						}
						const list = c?.[22]?.[0];
						if (Array.isArray(list)) apps.push(...list);
					}
					break;
				}
			} catch {}
		}

		const seen = new Set<string>();
		const data: any[] = [];
		for (const a of apps) {
			if (a?.package) {
				if (seen.has(a.package)) continue;
				seen.add(a.package);
				data.push(a);
				continue;
			}
			const o = a?.[0];
			if (!o) continue;
			const pkg = o[0]?.[0];
			if (!pkg || seen.has(pkg)) continue;
			seen.add(pkg);
			const previewImages: string[] = [];
			const isImg = (u: any) => typeof u === "string" && /^https:\/\/(play-lh\.googleusercontent\.com|i\.ytimg\.com)/.test(u);
			const so = o[2];
			if (Array.isArray(so)) {
				for (const s of so) {
					const u = s?.[3]?.[2];
					if (isImg(u)) previewImages.push(cdnThumb(u));
				}
			}
			data.push({
				name: o[3] || null,
				package: pkg,
				icon: cdnThumb(o[1]?.[3]?.[2] || null),
				rating: o[4]?.[0] || null,
				genre: o[5] || null,
				developer: o[14] || null,
				downloads: o[15] || null,
				description: cleanDescription(o[13]?.[1]),
				url: o[10]?.[4]?.[2] ? `https://play.google.com${o[10][4][2]}` : null,
				contentRating: o[24]?.[0] || null,
				priceText: o[25]?.[0]?.[0]?.[0]?.[0]?.[3]?.[1] || null,
				previewImage: previewImages,
			});
		}

		return { data };
	} catch (e) {
		console.error(e);
		return null;
	}
};
function extractPlayStoreX(html: string): string | null {
	const marker = "[[8,[20,50]],null,null,[";
	const idx = html.indexOf(marker);
	if (idx < 0) return null;
	let depth = 0;
	let inStr = false;
	let escape = false;
	for (let i = idx; i < html.length; i++) {
		const ch = html[i];
		if (inStr) {
			if (escape) escape = false;
			else if (ch === "\\") escape = true;
			else if (ch === '"') inStr = false;
			continue;
		}
		if (ch === '"') inStr = true;
		else if (ch === "[") depth++;
		else if (ch === "]") {
			depth--;
			if (depth === 0) return html.slice(idx, i + 1);
		}
	}
	return null;
}
export const DiscordListMemberTags = async (token: string, guildId: string, type: string = "all", outputLimit: number | null = null, self: boolean = false) => {
	if (!token || token === "null") return { error: "Missing token" };
	if (!guildId) return { error: "Missing guildId" };

	const headers: any = {
		Authorization: `Bot ${token}`,
		"Content-Type": "application/json",
		"User-Agent": discordUserAgent,
	};

	try {
		let data: any[] = [];
		let lastMemberId: string | null = null;
		let guildInfo: any = null;

		const [memberStartRes, guildRes] = await Promise.all([
			discordFetch(`https://discord.com/api/v10/guilds/${guildId}/members?limit=1000`, { headers }),
			discordFetch(`https://discord.com/api/v10/guilds/${guildId}`, {
				headers,
			}),
		]);

		if (guildRes.status === 200) {
			try {
				guildInfo = await guildRes.json();
			} catch {}
		}

		if (memberStartRes.status === 200) {
			try {
				const batch: any = await memberStartRes.json();
				if (Array.isArray(batch) && batch.length > 0) {
					data.push(...batch);
					if (batch.length >= 1000) {
						lastMemberId = batch[batch.length - 1].user?.id;
					}
				}
			} catch {}
		}

		while (lastMemberId) {
			const currentFetchLimit = 1000;
			const urlMembers = `https://discord.com/api/v10/guilds/${guildId}/members?limit=${currentFetchLimit}&after=${lastMemberId}`;

			const memberRes = await discordFetch(urlMembers, { headers });
			if (memberRes.status !== 200) break;

			const batch: any = await memberRes.json();
			if (!Array.isArray(batch) || batch.length === 0) break;

			data.push(...batch);
			if (batch.length < currentFetchLimit) break;
			lastMemberId = batch[batch.length - 1].user?.id;
		}

		if (type) {
			const typeSet = type.split(",").map((t: string) => t.trim());
			for (const t of typeSet) {
				if (t === "oldest") data.sort((a: any, b: any) => new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime());
				else if (t === "newest") data.sort((a: any, b: any) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime());
			}
		}

		const guildMap: Record<string, any> = {};

		for (const member of data) {
			const user = member.user || member;
			const clan = member.clan || user.clan || member.primary_guild || user.primary_guild;
			const identityGuildId = clan?.identity_guild_id || (clan ? guildId : null);

			if (!identityGuildId) continue;

			if (!guildMap[identityGuildId]) {
				guildMap[identityGuildId] = {
					id: identityGuildId,
					tag: null,
					badge: null,
					badge_url: null,
					identify_enabled: null,
					members: [],
				};
			}

			const entry = guildMap[identityGuildId];
			if (clan) {
				entry.tag = clan.tag || null;
				entry.badge = clan.badge || null;
				entry.badge_url = clan.badge ? `https://cdn.discordapp.com/clan-badges/${identityGuildId}/${clan.badge}.png` : null;
				entry.identify_enabled = clan.identity_enabled ?? null;
			}
			entry.members.push(formatDiscordUser(user));
		}

		if (guildInfo && !guildMap[guildId]) {
			if (guildInfo.tag) {
				guildMap[guildId] = {
					id: guildId,
					tag: guildInfo.tag || null,
					badge: guildInfo.badge || null,
					badge_url: guildInfo.badge ? `https://cdn.discordapp.com/clan-badges/${guildId}/${guildInfo.badge}.png` : null,
					identify_enabled: guildInfo.identity_enabled ?? null,
					members: [],
				};
			} else {
				guildMap[guildId] = { id: guildId };
			}
		} else if (guildInfo?.tag && guildMap[guildId]) {
			guildMap[guildId].tag = guildMap[guildId].tag || guildInfo.tag;
			guildMap[guildId].badge = guildMap[guildId].badge || guildInfo.badge;
			guildMap[guildId].badge_url = guildMap[guildId].badge_url || (guildInfo.badge ? `https://cdn.discordapp.com/clan-badges/${guildId}/${guildInfo.badge}.png` : null);
			guildMap[guildId].identify_enabled = guildMap[guildId].identify_enabled ?? guildInfo.identity_enabled ?? null;
		}

		let dataArray = Object.values(guildMap);

		if (type) {
			const typeSet = type.split(",").map((t: string) => t.trim());
			for (const t of typeSet) {
				if (t === "oldest_guild") dataArray.sort((a: any, b: any) => parseInt(a.id || "0") - parseInt(b.id || "0"));
				else if (t === "newest_guild") dataArray.sort((a: any, b: any) => parseInt(b.id || "0") - parseInt(a.id || "0"));
			}
		}

		if (self) {
			dataArray = dataArray.filter((e: any) => e.id === guildId);
		}

		const output = outputLimit ? dataArray.slice(0, outputLimit) : dataArray;
		const outputMap: Record<string, any> = {};
		for (const entry of output) {
			const { id, ...rest } = entry;
			outputMap[id] = rest;
		}

		const tagsCount = Object.values(guildMap).filter((e: any) => e.tag).length;
		const usersCount = Object.values(guildMap).reduce((acc: number, e: any) => acc + (e.members?.length || 0), 0);
		const cachedMembersCount = data.length;

		return {
			_warning: "Using this endpoint can put your discord bot rate-limits faster",
			tagsCount,
			usersCount,
			cachedMembersCount,
			data: outputMap,
			tagsData: output.map((entry: any) => entry?.id).filter(Boolean),
		};
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
// Country list cache (Nager publishes the list the Holidays API itself uses)
async function ensureNagerCountries() {
	if (nagerCountriesCache) return nagerCountriesCache;
	if (nagerCountriesPromise) return nagerCountriesPromise;
	nagerCountriesPromise = (async () => {
		for (const u of ["https://date.nager.at/api/v4/AvailableCountries", "https://date.nager.at/api/v3/AvailableCountries"]) {
			try {
				const res = await fetch(u, { headers: commonHeaders });
				if (!res.ok) continue;
				const json: any = await res.json().catch(() => null);
				if (Array.isArray(json)) {
					nagerCountriesCache = json;
					break;
				}
			} catch {}
		}
		if (!nagerCountriesCache) nagerCountriesPromise = null;
		return nagerCountriesCache;
	})();
	return nagerCountriesPromise;
}
export const MealRecipe = async (query: string) => {
	if (!query) return { error: "Missing query" };
	try {
		const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`, {
			headers: commonHeaders,
		});
		const json: any = await res.json();
		const meals = json?.meals || null;
		if (!meals) return { data: null };

		const simplified = meals.map((meal: any) => {
			const ingredients: { name: string; measure: string }[] = [];
			for (let i = 1; i <= 20; i++) {
				const name = meal[`strIngredient${i}`];
				const measure = meal[`strMeasure${i}`];
				if (name?.trim()) {
					ingredients.push({
						name: name.trim(),
						measure: (measure || "").trim(),
					});
				}
			}

			const ingredientsString = ingredients.map((i) => `${i.measure} ${i.name}`).join(", ");

			// 😭
			const { strIngredient1, strMeasure1, strIngredient2, strMeasure2, strIngredient3, strMeasure3, strIngredient4, strMeasure4, strIngredient5, strMeasure5, strIngredient6, strMeasure6, strIngredient7, strMeasure7, strIngredient8, strMeasure8, strIngredient9, strMeasure9, strIngredient10, strMeasure10, strIngredient11, strMeasure11, strIngredient12, strMeasure12, strIngredient13, strMeasure13, strIngredient14, strMeasure14, strIngredient15, strMeasure15, strIngredient16, strMeasure16, strIngredient17, strMeasure17, strIngredient18, strMeasure18, strIngredient19, strMeasure19, strIngredient20, strMeasure20, strCreativeCommonsConfirmed, strImageSource, dateModified, ...rest } = meal;

			return {
				...rest,
				ingredients,
				ingredientsString,
				dateModified: dateModified ? Math.floor(new Date(dateModified).getTime() / 1000) : null,
			};
		});

		return { data: simplified };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
export const holidaysTime = async (query: string, year: string) => {
	const getEaster = (y: number): Date => {
		const a = y % 19;
		const b = Math.floor(y / 100);
		const c = y % 100;
		const d = Math.floor(b / 4);
		const e = b % 4;
		const f = Math.floor((b + 8) / 25);
		const g = Math.floor((b - f + 1) / 3);
		const h = (19 * a + b - d - g + 15) % 30;
		const i = Math.floor(c / 4);
		const k = c % 4;
		const l = (32 + 2 * e + 2 * i - h - k) % 7;
		const m = Math.floor((a + 11 * h + 22 * l) / 451);
		const month = Math.floor((h + l - 7 * m + 114) / 31);
		const day = ((h + l - 7 * m + 114) % 31) + 1;
		return new Date(y, month - 1, day);
	};

	const getThanksgiving = (y: number): Date => {
		const d = new Date(y, 10, 1);
		const dow = d.getDay();
		const firstThu = 1 + ((4 - dow + 7) % 7);
		return new Date(y, 10, firstThu + 21);
	};

	if (!query) {
		const yearNum = year && /^\d{4}$/.test(year) ? parseInt(year) : new Date().getFullYear();
		const now = Math.floor(Date.now() / 1000);
		const pad = (n: number) => String(n).padStart(2, "0");
		const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
		const data: Record<string, any> = {};
		for (const y of [yearNum, yearNum + 1]) {
			const easter = getEaster(y);
			const thanksgiving = getThanksgiving(y);
			const defaults = [
				{
					key: "new_years_day",
					name: "New Year's Day",
					date: `${y}-01-01`,
					countryCode: "US",
					nationalHoliday: true,
					types: ["Public"],
				},
				{
					key: "valentines_day",
					name: "Valentine's Day",
					date: `${y}-02-14`,
					countryCode: "US",
					nationalHoliday: false,
					types: ["Observance"],
				},
				{
					key: "april_fools",
					name: "April Fools' Day",
					date: `${y}-04-01`,
					countryCode: "US",
					nationalHoliday: false,
					types: ["Observance"],
				},
				{
					key: "easter_egg",
					name: "Easter",
					date: fmt(easter),
					countryCode: "US",
					nationalHoliday: false,
					types: ["Observance"],
				},
				{
					key: "halloween",
					name: "Halloween",
					date: `${y}-10-31`,
					countryCode: "US",
					nationalHoliday: false,
					types: ["Observance"],
				},
				{
					key: "thanksgiving_day",
					name: "Thanksgiving Day",
					date: fmt(thanksgiving),
					countryCode: "US",
					nationalHoliday: true,
					types: ["Public"],
				},
				{
					key: "christmas_day",
					name: "Christmas Day",
					date: `${y}-12-25`,
					countryCode: "US",
					nationalHoliday: true,
					types: ["Public"],
				},
			];
			for (const h of defaults) {
				const timestamp = Math.floor(new Date(h.date).getTime() / 1000);
				if (timestamp - now < 0) continue;
				if (data[h.key]) continue;
				data[h.key] = {
					date: h.date,
					name: h.name,
					countryCode: h.countryCode,
					nationalHoliday: h.nationalHoliday,
					types: h.types,
					timestamp,
					remainTimestamp: timestamp - now,
				};
			}
		}
		return { data, altData: null };
	}

	if (!year || !/^\d{4}$/.test(year)) return { error: "Missing or invalid year" };

	const availableCountries = await ensureNagerCountries();
	if (!availableCountries) return { error: "Failed to load countries data" };

	const lowerQuery = query.toLowerCase();
	let countryCode: string | null = null;
	let countryName: string | null = null;

	for (const country of availableCountries) {
		if (country.name?.toLowerCase() === lowerQuery || country.countryCode?.toLowerCase() === lowerQuery) {
			countryCode = country.countryCode;
			countryName = country.name;
			break;
		}
	}

	if (!countryCode) {
		for (const country of availableCountries) {
			if (country.name?.toLowerCase().includes(lowerQuery)) {
				countryCode = country.countryCode;
				countryName = country.name;
				break;
			}
		}
	}

	if (!countryCode) return { error: "Country not found" };

	try {
		const yNum = parseInt(year);
		const [holidayRes, holidayResNext] = await Promise.all([fetch(`https://date.nager.at/api/v4/Holidays/${countryCode.toUpperCase()}/${yNum}`, { headers: commonHeaders }), fetch(`https://date.nager.at/api/v4/Holidays/${countryCode.toUpperCase()}/${yNum + 1}`, { headers: commonHeaders })]);

		if (holidayRes.status === 204) return { error: "Access restricted" };
		else if (holidayRes.status !== 200) return { error: await holidayRes.json() };

		let holidays: any[] = [];
		try {
			const cur = await holidayRes.json();
			if (Array.isArray(cur)) holidays = holidays.concat(cur);
		} catch {}
		if (holidayResNext.status === 200) {
			try {
				const nxt = await holidayResNext.json();
				if (Array.isArray(nxt)) holidays = holidays.concat(nxt);
			} catch {}
		}

		const altData: Record<string, any> | null = countryCode
			? {
					icon: `https://flagcdn.com/w320/${countryCode.toLowerCase()}.png`,
					name: countryName,
					cca2: countryCode.toUpperCase(),
				}
			: null;

		const now = Math.floor(Date.now() / 1000);
		const data: Record<string, any> = {};
		for (const h of holidays) {
			const timestamp = Math.floor(new Date(h.date).getTime() / 1000);
			if (timestamp - now < 0) continue;
			const key = h.name
				.replace(/'/g, "")
				.replace(/[^a-zA-Z0-9]/g, "_")
				.replace(/_+/g, "_")
				.replace(/^_|_$/g, "")
				.toLowerCase();
			if (data[key]) continue;
			data[key] = {
				date: h.date,
				name: h.name,
				countryCode: h.countryCode,
				nationalHoliday: h.nationalHoliday,
				types: h.holidayTypes,
				timestamp,
				remainTimestamp: timestamp - now,
			};
		}

		return { data, altData };
	} catch (e: any) {
		return { error: e.message || "Something just happened" };
	}
};
const getGoogleTtsWiz = async () => {
	if (googleTtsWiz && googleTtsWiz.expire > Date.now()) return googleTtsWiz;
	const res = await fetch("https://translate.google.com", {
		headers: commonHeaders,
	});
	const text = await res.text();
	const fSid = text.match(/"FdrFJe":"(.*?)"/)?.[1];
	const bl = text.match(/"cfb2h":"(.*?)"/)?.[1];
	const at = text.match(/"SNlM0e":"(.*?)"/)?.[1] || null;
	if (!fSid || !bl) throw new Error("Failed to fetch Google Translate wiz data");
	googleTtsWiz = { fSid, bl, at, expire: Date.now() + 3600 * 1000 };
	if (res.headers.getSetCookie) {
		googleTtsCookies = normalizeCookies(res.headers.getSetCookie());
	} else {
		googleTtsCookies = normalizeCookies(res.headers.get("set-cookie"));
	}
	return googleTtsWiz!;
};
const splitTtsText = (text: string): string[] => {
	const out: string[] = [];
	let cur = "";
	for (const word of text.split(/\s+/)) {
		if (!word) continue;
		if (!cur) cur = word;
		else if (cur.length + 1 + word.length <= MAX_TTS_CHUNK) cur += " " + word;
		else {
			out.push(cur);
			cur = word;
		}
	}
	if (cur) out.push(cur);
	return out.flatMap((c) => (c.length <= MAX_TTS_CHUNK ? [c] : (c.match(new RegExp(`.{1,${MAX_TTS_CHUNK}}`, "g")) as string[])));
};
const synthTtsChunk = async (text: string, langCode: string): Promise<Buffer | null> => {
	try {
		const wiz = await getGoogleTtsWiz();
		const rpcId = "jQ1olc";
		const payload = [text, langCode, null];
		const query = new URLSearchParams({
			rpcids: rpcId,
			"f.sid": wiz.fSid,
			bl: wiz.bl,
			hl: "en",
			"soc-app": "1",
			"soc-platform": "1",
			"soc-device": "1",
			_reqid: String(Math.floor(1000 + Math.random() * 9000)),
			rt: "c",
		});
		const body = new URLSearchParams();
		body.set("f.req", JSON.stringify([[[rpcId, JSON.stringify(payload), null, "generic"]]]));
		if (wiz.at) body.set("at", wiz.at);

		const res = await fetch(`https://translate.google.com/_/TranslateWebserverUi/data/batchexecute?${query.toString()}`, {
			method: "POST",
			headers: {
				"Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
				...commonHeaders,
				...(googleTtsCookies ? { Cookie: googleTtsCookies } : {}),
				// Actually need 'X-Goog-BatchExecute-Bgr' header but not yet
			},
			body: body.toString(),
		});
		if (!res.ok) return null;
		const respText = await res.text();
		const match = respText.match(/\d+/);
		if (!match) return null;
		const start = (match.index ?? 0) + match[0].length;
		const jsonStr = respText.slice(start, start + Number(match[0]));
		const envelopes = JSON.parse(jsonStr);
		const payloadStr = envelopes?.[0]?.[2];
		if (!payloadStr) return null;
		const parsed = JSON.parse(payloadStr);
		const audioB64 = parsed?.[0];
		if (!audioB64) return null;
		return Buffer.from(audioB64, "base64");
	} catch (e: any) {
		console.error("googleTTS error:", e);
		return null;
	}
};
export const googleTTS = async (text: string, lang: string): Promise<Buffer | null> => {
	const langCode = findLangCode(lang) || "en";
	const chunks = splitTtsText(text);
	const buffers: Buffer[] = [];
	for (const chunk of chunks) {
		const buf = await synthTtsChunk(chunk, langCode);
		if (!buf) return null;
		buffers.push(buf);
	}
	return buffers.length ? Buffer.concat(buffers) : null;
};
export const googleCloudTTS = async (text: string, lang: string): Promise<Buffer | null> => {
	try {
		const langCode = findLangCode(lang) || "en";
		const region = GOOGLE_TTS_REGION[langCode] || langCode.toUpperCase();
		const languageCode = `${langCode}-${region}`;
		const url = `https://content-texttospeech.googleapis.com/v1/text:synthesize?prettyPrint=false&alt=json`;
		const res = await fetch(url, {
			method: "POST",
			headers: {
				...commonHeaders,
				"Content-Type": "application/json",
				Referer: process.env.GOOG_RX || "",
				"X-Goog-Api-Key": process.env.GOOG_EX || "",
			},
			body: JSON.stringify({
				input: { text },
				voice: { languageCode },
				audioConfig: { audioEncoding: "MP3" },
			}),
		});
		if (!res.ok) return null;
		const data: any = await res.json();
		const audioB64 = data?.audioContent;
		if (!audioB64) return null;
		return Buffer.from(audioB64, "base64");
	} catch (e: any) {
		console.error("googleCloudTTS error:", e);
		return null;
	}
};
function edgeTtsChunks(text: string): string[] {
	const sentences = text.match(/[^.!?\n\r]+[.!?。！？]*\s*|[^.!?\n\r]+$/g) ?? [text];
	const chunks: string[] = [];
	let cur = "";
	for (const s of sentences) {
		if ((cur + s).length > 600 && cur.trim()) {
			chunks.push(cur.trim());
			cur = s;
		} else cur += s;
	}
	if (cur.trim()) chunks.push(cur.trim());
	return chunks.length ? chunks : [text];
}
function edgeTtsEscapeXml(s: string): string {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function edgeTtsTimestamp(): string {
	const d = new Date();
	const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
	const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	const p2 = (n: number) => String(n).padStart(2, "0");
	return `${days[d.getUTCDay()]} ${months[d.getUTCMonth()]} ${p2(d.getUTCDate())} ${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())} GMT+0000 (Coordinated Universal Time)`;
}
const edgeTTSOnce = async (text: string, voice: string): Promise<Buffer | null> => {
	try {
		const connectionId = crypto.randomUUID().replace(/-/g, "");
		const wsUrl = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${EDGE_TTS_TOKEN}&ConnectionId=${connectionId}&Sec-MS-GEC=${generateSecMsGec(EDGE_TTS_TOKEN)}&Sec-MS-GEC-Version=2-143.0.3650.75`;
		const chunks = edgeTtsChunks(text);
		const buffers: Buffer[] = [];
		await new Promise<void>((resolve, reject) => {
			const ws: any = new WebSocket(wsUrl, {
				headers: {
					"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0",
					Origin: "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
					Pragma: "no-cache",
					"Cache-Control": "no-cache",
					"Accept-Encoding": "gzip, deflate, br, zstd",
					"Accept-Language": "en-US,en;q=0.9",
					Cookie: `muid=${crypto.randomUUID().replace(/-/g, "").toUpperCase()};`,
				},
			} as any);
			ws.binaryType = "arraybuffer";
			let idx = 0;
			let settled = false;
			let queue: Promise<void> = Promise.resolve();
			const timer = setTimeout(() => done(new Error("edge tts timeout")), 120_000);
			const done = (err?: any) => {
				if (settled) return;
				settled = true;
				clearTimeout(timer);
				try {
					ws.close();
				} catch {}
				err ? reject(err) : resolve();
			};
			const sendChunk = () => {
				if (idx >= chunks.length) {
					done();
					return;
				}
				const requestId = crypto.randomUUID().replace(/-/g, "");
				const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${voice}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>${edgeTtsEscapeXml(chunks[idx])}</prosody></voice></speak>`;
				ws.send(`X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${edgeTtsTimestamp()}Z\r\nPath:ssml\r\n\r\n${ssml}`);
			};
			ws.onopen = () => {
				ws.send(`X-Timestamp:${edgeTtsTimestamp()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`);
				sendChunk();
			};
			ws.onmessage = (ev: any) => {
				queue = queue.then(async () => {
					const data = ev.data;
					if (typeof data === "string") {
						if (data.includes("Path:turn.end")) {
							idx++;
							sendChunk();
						}
					} else {
						const ab = data instanceof Blob ? await data.arrayBuffer() : data;
						if (ab instanceof ArrayBuffer && ab.byteLength >= 2) {
							const bytes = new Uint8Array(ab);
							const hlen = (bytes[0] << 8) | bytes[1];
							buffers.push(Buffer.from(bytes.subarray(2 + hlen)));
						}
					}
				});
			};
			ws.onerror = () => done(new Error("edge tts websocket error"));
			ws.onclose = () => {
				if (!settled && idx < chunks.length) done(new Error("edge tts websocket closed early"));
			};
		});
		return buffers.length ? Buffer.concat(buffers) : null;
	} catch (e: any) {
		console.error("edgeTTS error:", e);
		return null;
	}
};
export const edgeTTS = async (text: string, voice: string): Promise<Buffer | null> => {
	for (let attempt = 0; attempt < 2; attempt++) {
		const buf = await edgeTTSOnce(text, voice);
		if (buf?.length) return buf;
	}
	return null;
};
export const YTSuggest = async function YTSuggest(que: string) {
	if (!que) return null;
	try {
		const suggestResult = await fetchYoutubeWithRetry(
			async () => {
				return await fetch(`https://suggestqueries-clients6.youtube.com/complete/search?ds=yt&hl=en&client=youtube&gs_ri=youtube&ytvs=1&q=${encodeURIComponent(que)}`, { headers: commonHeaders });
			},
			parseYoutubeSuggestResponse,
			"YTSuggest",
		);

		if (!suggestResult.ok) {
			return { error: "Rate-limited" };
		}

		const autores = suggestResult.data;
		const alj: any[] = [];
		(autores?.[1] || []).forEach((o: any) => {
			if (o?.[0]) alj.push(o[0]);
		});
		return { autocomplete: alj };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const TenorSuggest = async function TenorSuggest(que: string) {
	if (!que) return null;
	try {
		const tenorHeaders = {
			...commonHeaders,
			Referer: "https://tenor.com",
			Origin: "https://tenor.com",
			"X-Goog-Api-Key": process.env.GOOG_TENOR || "",
		};
		const [apiRes2, apiRes3] = await Promise.all([fetch(`https://tenor.googleapis.com/v2/autocomplete?prettyPrint=false&q=${encodeURIComponent(que.toLowerCase())}&type=trending&profile_limit=0&limit=50&client_key=tenor_web&locale=en`, { headers: tenorHeaders }), fetch(`https://tenor.googleapis.com/v2/search_suggestions?prettyPrint=false&client_key=tenor_web&locale=en&q=${encodeURIComponent(que.toLowerCase())}&limit=50`, { headers: tenorHeaders })]);
		const apiData2: any = await apiRes2.json();
		const apiData3: any = await apiRes3.json();
		return {
			suggestion: apiData3?.results || [],
			autocomplete: apiData2?.results || [],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const GiphySuggest = async function GiphySuggest(que: string, refresh_auth: boolean = false) {
	if (!que) return null;
	try {
		if (refresh_auth || !keygiphy) {
			keygiphy = await giphyKey();
		}
		const res2 = await fetch(`https://api.giphy.com/v1/gifs/search/tags?api_key=${keygiphy}&q=${encodeURIComponent(que)}&limit=25`, {
			headers: commonHeaders,
		});
		if (res2.status === 401 && !refresh_auth) {
			return await GiphySuggest(que, true);
		}
		if (res2.status === 401) {
			return { suggestion: [] };
		}
		const jl2: any = await res2.json();
		return {
			suggestion: jl2?.data?.map((b: any) => b.name) || [],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const KlipySuggest = async function KlipySuggest(que: string) {
	if (!que) return null;
	try {
		const [req2, req3] = await Promise.all([
			fetch(`https://api.klipy.com/api/v1/${process.env.KLIPY}/search-suggestions/${encodeURIComponent(que)}?limit=50`, {
				headers: {
					...commonHeaders,
					Referer: "https://klipy.com",
					Origin: "https://klipy.com",
				},
			}),
			fetch(`https://api.klipy.com/api/v1/${process.env.KLIPY}/autocomplete/${encodeURIComponent(que)}?limit=50`, {
				headers: {
					...commonHeaders,
					Referer: "https://klipy.com",
					Origin: "https://klipy.com",
				},
			}),
		]);
		let res2: any;
		let res3: any;
		try {
			res2 = await req2.json();
		} catch {}
		try {
			res3 = await req3.json();
		} catch {}
		return {
			suggestion: res2?.data || [],
			autocomplete: res3?.data || [],
		};
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const DeviantArt = async (query: string, refresh_auth: boolean = false): Promise<any> => {
	if (!query) return null;
	try {
		if (!keydevian || refresh_auth) keydevian = await devianKey();
		if (!keydevian) return { error: "Can't process this" };

		const res = await fetch(`https://www.deviantart.com/_puppy/dabrowse/search/all?q=${query}&csrf_token=${keydevian.csrfToken}&preload=true`, {
			headers: {
				...commonHeaders,
				...(keydevian?.cookie ? { Cookie: keydevian.cookie } : {}),
				"sec-fetch-dest": "empty",
				"sec-fetch-mode": "cors",
				"sec-fetch-site": "same-origin",
				referer: `https://www.deviantart.com/search?q=${query}`,
			},
		});

		if (res.status === 400) {
			if (!refresh_auth) return await DeviantArt(query, true);
			return {
				error: "Can't process this",
			};
		}

		if (res.status === 403) {
			return {
				error: "IP Blocked",
			};
		}

		if (res.status === 429) {
			return {
				error: "Rate-limited",
			};
		}

		const secres = await res.text();

		let parsed: any;
		try {
			parsed = JSON.parse(secres);
		} catch {
			return { data: null };
		}

		if (!Array.isArray(parsed.deviations)) return { data: null };

		const isDownloadAud = (tok: string): boolean => {
			try {
				const seg = tok.split(".");
				if (seg.length !== 3) return false;
				const p = JSON.parse(Buffer.from(seg[1], "base64url").toString());
				return Array.isArray(p?.aud) && p.aud.includes("urn:service:file.download");
			} catch {
				return false;
			}
		};

		// Decode a token payload, returning { aud, blur, maxW, maxH }.
		const decodeToken = (tok: string): any => {
			try {
				const seg = tok.split(".");
				if (seg.length !== 3) return null;
				const p = JSON.parse(Buffer.from(seg[1], "base64url").toString());
				const obj = Array.isArray(p?.obj) ? p.obj : [];
				const bound = Array.isArray(obj[0]) ? obj[0][0] : obj[0]; // handle both [{...}] and [[{...}]]
				return {
					aud: p?.aud,
					blur: typeof bound?.blur === "string",
					maxW: parseInt(String(bound?.width ?? "").replace(/\D/g, ""), 10) || 0,
					maxH: parseInt(String(bound?.height ?? "").replace(/\D/g, ""), 10) || 0,
				};
			} catch {
				return null;
			}
		};

		const applyBestParams = (url: string): string =>
			url
				.replace(/q_\d+/g, "q_100")
				.replace(/blur_\d+/g, "blur_10")
				.replace(/,strp/g, "");

		// Replace each deviation media with two URLs: original (file.download token) then highest-res variant.
		for (const dev of parsed.deviations) {
			const med = dev?.media;
			if (!med?.baseUri || !Array.isArray(med.token)) continue;

			const urls: string[] = [];
			const ext = med.baseUri.match(/\.(\w+)$/)?.[1] ?? "jpg";

			const dlToken = med.token.find((t: any) => typeof t === "string" && isDownloadAud(t));
			const previewToken = med.token[0];
			const pt = typeof previewToken === "string" ? decodeToken(previewToken) : null;

			if (dlToken) {
				urls.push(med.baseUri + "?token=" + dlToken);
			}

			let bestUrl = "";
			let bestArea = -1;

			if (pt && !pt.blur && pt.maxW && pt.maxH) {
				bestUrl = med.baseUri + `/v1/fill/w_${pt.maxW},h_${pt.maxH},q_100/` + (med.prettyName ?? "x") + "." + ext + "?token=" + previewToken;
			} else if (typeof previewToken === "string" && Array.isArray(med.types)) {
				for (const v of med.types) {
					if (typeof v?.c !== "string" || typeof v?.s === "string") continue;
					const area = (typeof v?.w === "number" ? v.w : 0) * (typeof v?.h === "number" ? v.h : 0);
					if (area > bestArea) {
						bestArea = area;
						const dir = v.c.slice(0, v.c.lastIndexOf("/") + 1);
						bestUrl = applyBestParams(med.baseUri + dir + (med.prettyName ?? "x") + "." + ext + "?token=" + previewToken);
					}
				}
			}

			if (bestUrl) urls.push(bestUrl);

			if (urls.length) dev.media = urls;
		}

		return { estTotal: parsed.estTotal, data: parsed.deviations };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const TiktokInfoUser = async function TiktokInfoUser(query: string, wafRetried: boolean = false) {
	if (!query) return null;
	try {
		if (!tiktokSessionKeys?.device_id) tiktokSessionKeys = await tiktokSessions();

		const response = await (httpcloakGet as any)(`https://www.tiktok.com/@${query.toLowerCase()}`, {
			httpVersion: "h2",
			tlsOnly: true,
			headers: {
				...commonHeaders,
				Cookie: tiktokSessionKeys?.cookie,
				"User-Agent": userAgent_mobile,
			},
		});
		const html = await responseText(response);
		let scriptContent = extractScriptTextAfter(html, '<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">');

		if (!scriptContent && !wafRetried) {
			const testIfNeedSolve = await solveTiktokWAF(html);
			if (testIfNeedSolve) {
				setTiktokWafCookie(testIfNeedSolve);
				return await TiktokInfoUser(query, true);
			}
		}

		if (!scriptContent) return { error: "Akamai asking to verify you're not a bot" };

		const json = JSON.parse(scriptContent);
		const userDetail = json?.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo?.user;
		if (!userDetail) return { error: "User not found" };
		const userStats = json?.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo?.statsV2;
		return { data: { ...userDetail, statistics: userStats } };
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const Magnific = async function Magnific(que: string): Promise<any> {
	if (!que) return null;
	const cacheKey = que.trim().toLowerCase();
	const cached = magnificCache.get(cacheKey);
	if (cached && cached.exp > Date.now()) return cached.data;
	const running = magnificInflight.get(cacheKey);
	if (running) return await running;
	const job = (async () => {
		await magnificPace();
		const session = new HttpcloakSession({
			preset: HttpcloakPreset.CHROME_LATEST_WINDOWS,
			timeout: 30,
		}); // Same JA3 as magnificKey; mixed fingerprints raise the bot score
		const q = encodeURIComponent(que);
		const pullJson = async (build: string) => {
			const dataRes: any = await session.get(`https://www.magnific.com/_next/data/${build}/en/search.json?format=search&last_filter=query&last_value=${q}&query=${q}`, {
				headers: {
					...commonHeaders,
					...(magnificCookies ? { Cookie: magnificCookies } : {}),
					Accept: "*/*",
					Referer: `https://www.magnific.com/en/search?query=${q}`,
					"Sec-Fetch-Dest": "empty",
					"Sec-Fetch-Mode": "cors",
					"Sec-Fetch-Site": "same-origin",
				},
			});
			if (dataRes?.statusCode === 403) {
				let html = "";
				try {
					html = await responseText(dataRes);
				} catch {}
				return { challenged: true, marker: "http-403", html };
			}
			if (dataRes?.statusCode !== 200) return null;
			try {
				return await dataRes.json();
			} catch {
				const text = await responseText(dataRes);
				const marker = text.includes("_sec/verify") ? "_sec/verify" : text.includes("bm-verify") ? "bm-verify" : text.includes("challenge.magnific") ? "challenge.magnific" : null;
				if (marker) return { challenged: true, marker, html: text };
				return JSON.parse(text);
			}
		};
		const shape = (json: any) => {
			const list = json?.pageProps?.regularList;
			if (!list?.items?.length) return { data: null };
			return {
				data: {
					page: list?.pagination?.currentPage || 1,
					perPage: list?.pagination?.perPage || list.items.length,
					lastPage: list?.pagination?.lastPage || 1,
					total: list?.pagination?.total || list.items.length,
					items: list.items || [],
				},
			};
		};
		try {
			if (!magnificBuildId) {
				const fresh = await refreshMagnificKey();
				if (fresh) {
					magnificBuildId = fresh.buildId;
					magnificCookies = fresh.cookies;
				}
			}
			for (let attempt = 0; attempt < 3; attempt++) {
				if (!magnificBuildId) break;
				const json: any = await pullJson(magnificBuildId);
				if (json?.challenged) {
					let html: string = typeof json.html === "string" ? json.html : "";
					if (!html.includes("var i")) {
						const ch = await fetchMagnificChallenge(magnificCookies);
						if (ch) {
							html = ch.html;
							magnificCookies = ch.cookies;
						}
					}
					const solved = html ? await solveMagnificPow(html, magnificCookies, "https://www.magnific.com") : null;
					if (solved) {
						console.warn(`Magnific PoW challenge (${json.marker}) for q=${cacheKey}; solved, retrying`);
						magnificCookies = solved;
						continue;
					}
					console.warn(`Magnific PoW challenge (${json.marker}) for q=${cacheKey}; unsolved, invalidating key and backing off`);
					magnificBuildId = null;
					magnificCookies = "";
					await new Promise((r) => setTimeout(r, 2500));
					const fresh = await refreshMagnificKey();
					if (fresh) {
						magnificBuildId = fresh.buildId;
						magnificCookies = fresh.cookies;
					}
					continue;
				}
				if (!json?.pageProps?.regularList?.items?.length && attempt === 0) {
					const fresh = await refreshMagnificKey();
					if (fresh) {
						magnificBuildId = fresh.buildId;
						magnificCookies = fresh.cookies;
					}
					continue;
				}
				if (!json) return null;
				const out = shape(json);
				if (out?.data) {
					if (magnificCache.size > 200) {
						const now = Date.now();
						for (const [k, v] of magnificCache) if (v.exp <= now) magnificCache.delete(k);
					}
					magnificCache.set(cacheKey, {
						exp: Date.now() + MAGNIFIC_CACHE_TTL_MS,
						data: out,
					});
				}
				return out;
			}
			return { error: "Akamai asking to verify you're not a bot" };
		} catch (e) {
			console.error(e);
			return null;
		} finally {
			try {
				session.close();
			} catch {}
			magnificInflight.delete(cacheKey);
		}
	})();
	magnificInflight.set(cacheKey, job);
	return await job;
};
export const StartpageSearch = async function StartpageSearch(que: string, authRetried: boolean = false): Promise<any> {
	if (!que) return null;
	const session = new HttpcloakSession({ timeout: 30 });
	const q = encodeURIComponent(que).replace(/%20/g, "+");
	const searchUrl = `${STARTPAGE_BASE}/sp/search?t=device&segment=startpage&lui=english&language=english&cat=web&abd=1&abe=1&query=${q}&qadf=none`;

	let wafStatus = false;
	let wafAttempt = 0;
	const waf = () => ({ status: wafStatus, attempt: wafAttempt });
	try {
		let auth = await getStartpageAuth(searchUrl);
		if (!auth) return { error: "Anubis asking to verify you're not a bot" };
		wafStatus = true;
		wafAttempt = auth.reused ? 0 : auth.attempts;
		const fetchResults = async (cookie: string) => {
			const res: any = await session.get(searchUrl, {
				headers: { ...commonHeaders, Cookie: cookie },
			});
			return typeof res?.text === "string" ? res.text : "";
		};
		let html = await fetchResults(auth.cookie);
		if (html.includes("anubis_challenge") && !authRetried) {
			invalidateStartpageAuth();
			auth = await getStartpageAuth(searchUrl);
			if (!auth) return { error: "Startpage asking to verify you're not a bot" };
			wafAttempt = auth.reused ? 0 : auth.attempts;
			html = await fetchResults(auth.cookie);
		}
		if (!html || html.includes("anubis_challenge")) return { error: "Startpage asking to verify you're not a bot" };
		const SP_RESULT_RE = /<(?:div|article)[^>]*class="[^"]*\bresult\b[^"]*"[^>]*>/g;
		const SP_TITLE_A_RE = /<a[^>]*class="[^"]*\bresult-title\b[^"]*"[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/;
		const SP_ANY_HTTP_A_RE = /<a[^>]*\bhref="(https?:[^"]*)"[^>]*>([\s\S]*?)<\/a>/;
		const SP_FIRST_A_RE = /<a[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/;
		const SP_H2_RE = /<h2[^>]*>([\s\S]*?)<\/h2>/;
		const SP_DISPLAY_FULL_RE = /<a[^>]*class="[^"]*\bwgl-display-url\b[^"]*"[^>]*>[\s\S]*?class="[^"]*\bdefault-link-text\b[^"]*"[^>]*>([\s\S]*?)</;
		const SP_SITE_RE = /<a[^>]*class="[^"]*\bwgl-site-title\b[^"]*"[^>]*>[\s\S]*?class="[^"]*\blink-text\b[^"]*"[^>]*>([\s\S]*?)</;
		const SP_DISPLAY_RE = /<a[^>]*class="[^"]*\bwgl-display-url\b[^"]*"[^>]*>([\s\S]*?)<\/a>/;
		const SP_SNIPPET_RE = /<p[^>]*class="[^"]*\bdescription\b[^"]*"[^>]*>([\s\S]*?)<\/p>/;
		const SP_SITELINK_RE = /<a[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
		const SP_ANON_RE = /class="[^"]*\banonymous-view-link\b[^"]*"[^>]*>[\s\S]*?<a[^>]*\bhref="([^"]*)"/;
		const SP_URL_RE = /^https?:\/\/\S+$/;
		const SP_DISPLAY_SUB_RE = /class="[^"]*\bstructured-link-text\b[^"]*"[^>]*>([\s\S]*?)</;
		const rich = (s: string) => decodeHTML(s.replace(TAG_STRIP_RE, "")).replace(WS_COLLAPSE_RE, " ").trim();
		const items: any[] = [];
		SP_RESULT_RE.lastIndex = 0;
		const spStarts: number[] = [];
		let spm: RegExpExecArray | null;
		while ((spm = SP_RESULT_RE.exec(html))) spStarts.push(spm.index);
		for (let i = 0; i < spStarts.length; i++) {
			const window = html.slice(spStarts[i], i + 1 < spStarts.length ? spStarts[i + 1] : spStarts[i] + 20000);
			const titled = SP_TITLE_A_RE.exec(window);
			const httpA = titled ? null : SP_ANY_HTTP_A_RE.exec(window);
			const firstA = titled || httpA ? null : SP_FIRST_A_RE.exec(window);
			const link = titled || httpA || firstA;
			let url = link?.[1] || "";
			if (url && !HTTP_URL_RE.test(url)) {
				const full = rich(SP_DISPLAY_FULL_RE.exec(window)?.[1] || "");
				url = SP_URL_RE.test(full) ? full : "";
			}
			if (!url) continue;
			const linkInner = link?.[2] || "";
			const title = rich(SP_H2_RE.exec(linkInner)?.[1] || linkInner);
			const siteName = rich(SP_SITE_RE.exec(window)?.[1] || "");
			const displayInner = SP_DISPLAY_RE.exec(window)?.[1] || "";
			const displayUrl = rich(SP_DISPLAY_SUB_RE.exec(displayInner)?.[1] || displayInner);
			const snippet = rich(SP_SNIPPET_RE.exec(window)?.[1] || "");
			const sitelinks: any[] = [];
			const slZone = /class="[^"]*\bwgl-sitelinks\b[^"]*"[^>]*>([\s\S]*?)(?=<div[^>]*class="[^"]*\bresult\b|$)/.exec(window)?.[1];
			if (slZone) {
				SP_SITELINK_RE.lastIndex = 0;
				let slm: RegExpExecArray | null;
				while ((slm = SP_SITELINK_RE.exec(slZone))) {
					const su = slm[1];
					if (!su) continue;
					sitelinks.push({
						title: rich(slm[2] || ""),
						url: HTTP_URL_RE.test(su) ? su : `https://www.startpage.com${su}`,
					});
				}
			}
			let anonymousViewUrl = SP_ANON_RE.exec(window)?.[1] || "";
			if (anonymousViewUrl && !HTTP_URL_RE.test(anonymousViewUrl)) anonymousViewUrl = "";
			items.push({
				title,
				url,
				siteName,
				displayUrl,
				snippet,
				sitelinks,
				anonymousViewUrl,
			});
		}
		if (!items.length) return { _wafChallenge: waf(), data: null };
		return { _wafChallenge: waf(), total: items.length, data: items };
	} catch (e) {
		console.error(e);
		return null;
	} finally {
		try {
			session.close();
		} catch {}
	}
};
const absolutizeStartpageUrl = (value: string) => (typeof value === "string" && value.charCodeAt(0) === 47 ? `${STARTPAGE_BASE}${value}` : value);
const matchJsonObjectEnd = (src: string, start: number) => {
	let depth = 0;
	let inStr = false;
	let esc = false;
	for (let i = start; i < src.length; i++) {
		const ch = src[i];
		if (inStr) {
			if (esc) esc = false;
			else if (ch === "\\") esc = true;
			else if (ch === '"') inStr = false;
			continue;
		}
		if (ch === '"') {
			inStr = true;
			continue;
		}
		if (ch === "{") depth++;
		else if (ch === "}") {
			depth--;
			if (depth === 0) return i;
		}
	}
	return -1;
};
export const extractStartpageImageResults = (html: string) => {
	let blob = "";
	SP_SCRIPT_RE.lastIndex = 0;
	let sm: RegExpExecArray | null;
	while ((sm = SP_SCRIPT_RE.exec(html))) {
		const t = sm[1];
		if (t.includes("thumbnailUrl") && t.length > blob.length) blob = t;
	}
	if (!blob) return [];

	const out: any[] = [];
	let from = 0;
	for (;;) {
		const i = blob.indexOf('{"title":', from);
		if (i < 0) break;
		const end = matchJsonObjectEnd(blob, i);
		if (end < 0) {
			from = i + 9;
			continue;
		}
		try {
			const parsed = JSON.parse(blob.slice(i, end + 1));
			if (parsed && parsed.clickUrl && parsed.width && parsed.thumbnailUrl) out.push(parsed);
		} catch {}
		from = end + 1;
	}
	return out;
};
const decodeProxyImage = (value: string) => {
	const m = String(value || "").match(/[?&]piurl=([^&]+)/);
	if (!m) return null;
	try {
		return decodeURIComponent(m[1]);
	} catch {
		return null;
	}
};
export const StartpageImageSearch = async function StartpageImageSearch(que: string, authRetried: boolean = false): Promise<any> {
	if (!que) return null;
	const session = new HttpcloakSession({
		preset: HttpcloakPreset.FIREFOX_LATEST_LINUX,
		timeout: 30,
	});
	const q = que.replace(/\s+/g, "+");
	const searchUrl = `${STARTPAGE_BASE}/sp/search?t=device&segment=startpage&lui=english&language=english&cat=images&abd=1&abe=1&query=${q}&qadf=none`;
	let wafStatus = false;
	let wafAttempt = 0;
	const waf = () => ({ status: wafStatus, attempt: wafAttempt });
	try {
		let auth = await getStartpageAuth(searchUrl);
		if (!auth) return { error: "Anubis asking to verify you're not a bot" };
		wafStatus = true;
		wafAttempt = auth.reused ? 0 : auth.attempts;
		const fetchResults = async (cookie: string) => {
			const res: any = await session.get(searchUrl, {
				headers: { ...commonHeaders, Cookie: cookie },
			});
			return typeof res?.text === "string" ? res.text : "";
		};
		let html = await fetchResults(auth.cookie);
		if (html.includes("anubis_challenge") && !authRetried) {
			invalidateStartpageAuth();
			auth = await getStartpageAuth(searchUrl);
			if (!auth) return { error: "Startpage asking to verify you're not a bot" };
			wafAttempt = auth.reused ? 0 : auth.attempts;
			html = await fetchResults(auth.cookie);
		}
		if (!html || html.includes("anubis_challenge")) return { error: "Startpage asking to verify you're not a bot" };

		const raw = extractStartpageImageResults(html);
		const items = raw.map((r: any) => ({
			...r,
			thumbnailUrl: absolutizeStartpageUrl(r.thumbnailUrl),
			altThumbnail: decodeProxyImage(r.thumbnailUrl),
		}));
		if (!items.length) return { _wafChallenge: waf(), data: null };
		return { _wafChallenge: waf(), total: items.length, data: items };
	} catch (e) {
		console.error(e);
		return null;
	} finally {
		try {
			session.close();
		} catch {}
	}
};
const extractBalancedJson = (html: string, idx: number): string | null => {
	let i = idx;
	let depth = 0;
	let inStr = false;
	let esc = false;
	for (; i < html.length; i++) {
		const ch = html[i];
		if (inStr) {
			if (esc) esc = false;
			else if (ch === "\\") esc = true;
			else if (ch === '"') inStr = false;
		} else if (ch === '"') inStr = true;
		else if (ch === "{") depth++;
		else if (ch === "}") {
			depth--;
			if (depth === 0) return html.slice(idx, i + 1);
		}
	}
	return null;
};
const CanvaSearch = async function CanvaSearch(que: string, searchType: string, withRich: boolean) {
	const session = new HttpcloakSession({
		preset: HttpcloakPreset.FIREFOX_LATEST_LINUX,
		timeout: 30,
	});
	try {
		const q = encodeURIComponent(que);
		const [suggRes, pageRes]: any[] = await Promise.all([
			session.get(`https://www.canva.com/_ajax/seopage/search/suggestions?searchType=${searchType}&query=${q}&locale=en`, {
				headers: {
					...commonHeaders,
					Accept: "*/*",
					Referer: "https://www.canva.com/templates/",
				},
			}),
			session.get(`https://www.canva.com/templates/?query=${q}`, {
				headers: {
					...commonHeaders,
					Referer: "https://www.canva.com/templates/",
				},
			}),
		]);
		if (suggRes?.statusCode === 403 || pageRes?.statusCode === 403) return { challenged: true as const };
		if (!pageRes || pageRes.statusCode < 200 || pageRes.statusCode >= 300) return null;
		let suggestions: any[] = [];
		try {
			const suggRaw = await responseText(suggRes);
			const suggJson = JSON.parse(suggRaw.slice(suggRaw.indexOf("{")));
			const suggBlock = (Array.isArray(suggJson?.B) ? suggJson.B : []).find((b: any) => b?.C === "LIST");
			if (Array.isArray(suggBlock?.B)) {
				suggestions = suggBlock.B.map((s: any) => ({
					text: String(s?.["0"] ?? "").replace(/<[^>]*>/g, ""),
					url: s?.Bk?.A ? `https://www.canva.com${s.Bk.A}` : null,
				})).filter((s: any) => s.text);
			}
		} catch {}
		let items: any[] = [];
		let total = 0;
		try {
			const html = await responseText(pageRes);
			const idx = html.indexOf('{"A?":"H","Bm":{"A":"TEMPLATES_SEARCH_MASONRY"');
			if (idx !== -1) {
				const bal = extractBalancedJson(html, idx)?.replace(/\\'/g, "'");
				const masonry = bal ? JSON.parse(bal) : null;
				const di = masonry?.DI ?? {};
				total = di?.K ?? 0;
				const rawItems: any[] = Array.isArray(di?.E) ? di.E : [];
				items = rawItems
					.map((item: any) => {
						const id = item?.L?.Bk ?? item?.K?.DI?.D?.Bk ?? null;
						const thumbs = Array.isArray(item?.S?.[0]?.Bk) ? item.S[0].Bk : [];
						const best = thumbs.length > 0 ? thumbs[thumbs.length - 1] : null;
						const href = item?.K?.DI?.A ?? null;
						return {
							id,
							title: item?.C ?? null,
							type: null,
							thumbnail: best
								? {
										url: best.C ?? null,
										width: best.D ?? null,
										height: best.E ?? null,
									}
								: null,
							url: href ? `https://www.canva.com${href}` : null,
						};
					})
					.filter((item: any) => item.id);
			}
		} catch {}
		let results = items;
		if (withRich && items.length > 0) {
			results = await Promise.all(
				items.map(async (item: any) => {
					try {
						const prevRes: any = await session.get(`https://www.canva.com/_ajax/seopage/previews?type=GET_TEMPLATE_PREVIEWS_REQUEST&locale=en&offset=1&limit=100&templateId=${item.id}`, {
							headers: {
								...commonHeaders,
								Accept: "*/*",
								Referer: "https://www.canva.com/templates/",
							},
						});
						if (!prevRes || prevRes.statusCode !== 200) return { ...item, richContent: null };
						const prevRaw = await responseText(prevRes);
						const prevJson = JSON.parse(prevRaw.slice(prevRaw.indexOf("{")));
						const pages = Array.isArray(prevJson?.B) ? prevJson.B : [];
						return {
							...item,
							richContent: {
								totalPages: prevJson?.A ?? pages.length,
								pages: pages.map((p: any) => ({
									background: p?.y ?? null,
									title: p?.z ?? null,
									images: Array.isArray(p?.Bk)
										? p.Bk.map((v: any) => ({
												url: v?.C ?? null,
												width: v?.D ?? null,
												height: v?.E ?? null,
											}))
										: [],
									transparent: Array.isArray(p?.Bl)
										? p.Bl.map((v: any) => ({
												url: v?.C ?? null,
												width: v?.D ?? null,
												height: v?.E ?? null,
											}))
										: [],
								})),
							},
						};
					} catch {
						return { ...item, richContent: null };
					}
				}),
			);
		} else {
			results = items.map((item: any) => ({ ...item, richContent: null }));
		}
		return { total: total || items.length, suggestions, data: results };
	} catch (e) {
		console.error(e);
		return null;
	} finally {
		try {
			session.close();
		} catch {}
	}
};
export const CanvaTemplates = async function CanvaTemplates(que: string) {
	if (!que) return null;
	try {
		const out: any = await CanvaSearch(que, "B", true);
		if (!out || out?.challenged)
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		return out;
	} catch (e) {
		console.error(e);
		return null;
	}
};
export const CanvaGraphics = async function CanvaGraphics(que: string) {
	if (!que) return null;
	const session = new HttpcloakSession({
		preset: HttpcloakPreset.FIREFOX_LATEST_LINUX,
		timeout: 30,
	});
	try {
		const q = encodeURIComponent(que);
		const [suggRes, pageRes]: any[] = await Promise.all([
			session.get(`https://www.canva.com/_ajax/seopage/search/suggestions?searchType=C&query=${q}&locale=en`, {
				headers: {
					...commonHeaders,
					Accept: "*/*",
					Referer: "https://www.canva.com/graphics/",
				},
			}),
			session.get(`https://www.canva.com/graphics/?query=${q}`, {
				headers: { ...commonHeaders },
			}),
		]);
		if (suggRes?.statusCode === 403 || pageRes?.statusCode === 403)
			return {
				error: "Cloudflare Turnstile asking to verify you're not a bot",
			};
		let suggestions: any[] = [];
		try {
			const raw = await responseText(suggRes);
			const json = JSON.parse(raw.slice(raw.indexOf("{")));
			const listBlock = (Array.isArray(json?.B) ? json.B : []).find((b: any) => b?.C === "LIST");
			if (Array.isArray(listBlock?.B)) {
				suggestions = listBlock.B.map((s: any) => ({
					text: String(s?.["0"] ?? "").replace(/<[^>]*>/g, ""),
					url: s?.Bk?.A ? `https://www.canva.com${s.Bk.A}` : null,
				})).filter((s: any) => s.text);
			}
		} catch {}
		const html = await responseText(pageRes);
		const total = Number(html.match(/"Bm":\{"A":"SEARCH_MASONRY","K":"[^"]+","H":(\d+)\}/)?.[1] ?? 0);
		const seen = new Set<string>();
		const results: any[] = [];
		const needle = '{"N":{"A?":"K","A":"';
		let idx = 0;
		while ((idx = html.indexOf(needle, idx)) !== -1) {
			let i = idx;
			let depth = 0;
			let inStr = false;
			let esc = false;
			for (; i < html.length; i++) {
				const ch = html[i];
				if (inStr) {
					if (esc) esc = false;
					else if (ch === "\\") esc = true;
					else if (ch === '"') inStr = false;
				} else if (ch === '"') inStr = true;
				else if (ch === "{") depth++;
				else if (ch === "}") {
					depth--;
					if (depth === 0) {
						i++;
						break;
					}
				}
			}
			try {
				const obj = JSON.parse(html.slice(idx, i));
				const ref = obj?.I?.reference;
				const href = obj?.N?.K?.A;
				if (ref && typeof href === "string" && /^\/graphics\/(?!search\/|s\/|collection\/)/.test(href) && !seen.has(ref)) {
					seen.add(ref);
					const thumb = obj?.L?.[0]?.X?.[0];
					results.push({
						id: ref,
						title: obj?.M?.A ?? null,
						type: obj?.I?.type ?? null,
						badge: obj?.M?.C ?? null,
						thumbnail: thumb
							? {
									url: thumb.B ?? null,
									width: thumb.C ?? null,
									height: thumb.D ?? null,
								}
							: null,
						url: `https://www.canva.com${href}`,
					});
				}
			} catch {}
			idx = i;
		}
		const collections: any[] = [];
		const colRe = /\{"A":"([A-Za-z0-9_-]+)","B":"((?:\\.|[^"\\])*)","C":\[([^\]]*)\],"D":"(\/graphics\/collection\/[^"]+)","E":(\d+),"F":"([^"]*)","G":"GRAPHIC_SET"\}/g;
		let m: RegExpExecArray | null;
		while ((m = colRe.exec(html)) !== null) {
			try {
				const col = JSON.parse(m[0]);
				collections.push({
					id: col.A,
					title: col.B,
					covers: col.C,
					url: `https://www.canva.com${col.D}`,
					count: col.E,
					label: col.F,
				});
			} catch {}
		}
		return { total, suggestions, data: { items: results, collections } };
	} catch (e) {
		console.error(e);
		return null;
	} finally {
		try {
			session.close();
		} catch {}
	}
};
async function getDuckFeMeta(): Promise<{ stack: string; feVersion: string }> {
	if (DUCK_STACK && Date.now() < duckStackExpire) return { stack: DUCK_STACK, feVersion: DUCK_FE_VERSION };
	try {
		const res = await fetch("https://duck.ai/", {
			headers: { "User-Agent": DUCK_UA },
			signal: AbortSignal.timeout(10000),
		});
		if (!res.ok) throw new Error(DUCK_FAIL);
		const html = await res.text();
		const entry = html.match(/(?:https:\/\/duck\.ai)?\/dist\/duckai-dist\/entry\.duckai\.[a-z0-9]+\.js/i)?.[0];
		if (!entry) throw new Error(DUCK_FAIL);
		const bundleUrl = entry.startsWith("http") ? entry : "https://duck.ai" + entry;
		const tag = html.match(/data-version-tag="([^"]+)"/)?.[1] || "";
		const sha = html.match(/data-version-sha="([^"]+)"/)?.[1] || "";
		const feVersion = tag && sha ? `${tag}-${sha}` : "";
		let stack = `Error\n    at l (${bundleUrl}:2:2161892)`;
		try {
			const bundleRes = await fetch(bundleUrl, {
				headers: { "User-Agent": DUCK_UA },
				signal: AbortSignal.timeout(15000),
			});
			if (bundleRes.ok) {
				const bundleText = await bundleRes.text();
				const line2 = bundleText.split("\n")[1] || "";
				const c1m = line2.match(/stack:([A-Za-z_$][\w$]*)\(new Error\)/);
				const c2i = line2.indexOf('new Error("jsa_evaluation_timeout")');
				if (c1m && c2i >= 0) {
					const c1 = (c1m.index ?? 0) + 1 + 6 + c1m[1].length + 5;
					const c2 = c2i + 1 + 50;
					stack = `Error\nat c (${bundleUrl}:2:${c1})\nat async ${bundleUrl}:2:${c2}`;
				}
			}
		} catch {}
		DUCK_STACK = stack;
		DUCK_FE_VERSION = feVersion;
		duckStackExpire = Date.now() + 25 * 60 * 1000;
		return { stack, feVersion };
	} catch {
		if (DUCK_STACK) return { stack: DUCK_STACK, feVersion: DUCK_FE_VERSION };
		throw new Error(DUCK_FAIL);
	}
}
function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}
function duckEnqueue<T>(task: () => Promise<T>): Promise<T> {
	const run = async (): Promise<T> => {
		const wait = duckLastAt + DUCK_MIN_GAP_MS - Date.now();
		if (wait > 0) await sleep(wait);
		try {
			return await task();
		} finally {
			duckLastAt = Date.now();
		}
	};
	const result = duckChain.then(run, run);
	duckChain = result.then(
		() => undefined,
		() => undefined,
	);
	return result;
}
function duckHeaders(): Record<string, string> {
	return {
		...commonHeaders,
		Accept: "*/*",
		Origin: DUCK_ORIGIN,
		Referer: DUCK_ORIGIN + "/",
		"Sec-Fetch-Dest": "empty",
		"Sec-Fetch-Mode": "cors",
		"Sec-Fetch-Site": "same-origin",
	};
}
function duckChatHeaders(): Record<string, string> {
	return {
		"x-ddg-journey-id": crypto.randomBytes(16).toString("hex"),
		"x-duckai-consent-purposes": "user-location,image-generation,web-search",
		"x-duckai-continuation": "resubmit-context",
		"x-duckai-response-id": crypto.randomUUID(),
		"x-duckai-tool-approval": "web-search",
	};
}
async function duckSessionCookie(): Promise<string> {
	if (duckCookie && duckCookieExpire > Date.now()) return duckCookie;
	const res = await fetch(DUCK_ORIGIN + "/duckchat/v1/capabilities", {
		headers: duckHeaders(),
	});
	const raw = res.headers.get("set-cookie") || "";
	const match = /duckai_experiment_image-generation-model=([^;,\s]+)/.exec(raw);
	if (res.status === 200 && match) {
		duckCookie = "duckai_experiment_image-generation-model=" + match[1];
		duckCookieExpire = Date.now() + 3600 * 1000;
	}
	return duckCookie;
}
async function duckChallenge(): Promise<string> {
	const { JSDOM, VirtualConsole } = (await import("jsdom")) as any;
	let encoded: string;
	if (duckNext) {
		encoded = duckNext;
		duckNext = null;
	} else {
		const res = await fetch(DUCK_ORIGIN + "/duckchat/v1/status", {
			headers: {
				...duckHeaders(),
				"x-vqd-accept": "1",
				"cache-control": "no-store",
				cookie: await duckSessionCookie(),
			},
		});
		if (res.status === 429) {
			duckCooldownUntil = Date.now() + DUCK_COOLDOWN_MS;
			console.error("duckChat status rate limited");
			throw new Error(DUCK_RATE_LIMIT);
		}
		const next = res.headers.get("x-vqd-hash-1");
		if (res.status !== 200 || !next) {
			console.error("duckChat status failed", res.status);
			throw new Error(DUCK_FAIL);
		}
		encoded = next;
	}

	const script = Buffer.from(encoded, "base64").toString("utf8");
	const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", {
		url: DUCK_ORIGIN + "/",
		runScripts: "dangerously",
		pretendToBeVisual: true,
		virtualConsole: quietJsdomVirtualConsole(VirtualConsole),
	});

	try {
		const win = dom.window as any;
		Object.defineProperty(win.navigator, "userAgent", {
			get: () => DUCK_UA,
			configurable: true,
		});
		Object.defineProperty(win.navigator, "webdriver", {
			get: () => false,
			configurable: true,
		});
		const proto = win.HTMLElement.prototype;
		for (const key of ["offsetWidth", "offsetHeight", "scrollWidth", "scrollHeight", "clientWidth", "clientHeight"]) {
			Object.defineProperty(proto, key, { get: () => 120, configurable: true });
		}
		proto.getBoundingClientRect = () => ({
			x: 0,
			y: 0,
			width: 120,
			height: 120,
			top: 0,
			left: 0,
			right: 120,
			bottom: 120,
		});
		win.getComputedStyle = () => ({ getPropertyValue: () => "block" });

		const { stack } = await getDuckFeMeta();
		const solved = await win.eval(script);
		if (!solved || !Array.isArray(solved.client_hashes)) throw new Error(DUCK_FAIL);

		const hashes = solved.client_hashes.map((value: unknown) => new Bun.CryptoHasher("sha256").update(String(value), "utf8").digest("base64"));
		const payload = {
			...solved,
			client_hashes: hashes,
			meta: {
				...(solved.meta || {}),
				origin: DUCK_ORIGIN,
				stack,
				duration: "192",
			},
		};
		return Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
	} finally {
		dom.window.close();
	}
}
function duckMessages(turns: ChatTurn[], prompt: string) {
	return [...turns.map((turn) => (turn.role === "user" ? { role: "user", content: [{ type: "text", text: turn.content }] } : turn.content ? { role: "assistant", content: "", parts: [{ type: "text", text: turn.content }] } : { role: "assistant", content: "" })), { role: "user", content: [{ type: "text", text: prompt }] }];
}
async function duckRead(body: ReadableStream<Uint8Array>): Promise<{ response: string; reasoning: string; continuation: any; reasoningParts: any[]; images: { partial: DuckImagePartial[]; final: DuckImageResult | null }; imageGenPrompt: string; webSearch: any[] }> {
	const reader = body.getReader();
	const decoder = new TextDecoder();
	const deadline = Date.now() + DUCK_MAX_MS;
	let buffer = "";
	let output = "";
	let reasoning = "";
	let reasoningParts: any[] = [];
	let continuation: any = null;
	const imagePartials: DuckImagePartial[] = [];
	let imageFinal: DuckImageResult | null = null;
	let imageTitle = "";
	let imageGenPrompt = "";
	const webSearch: any[] = [];
	const seenWebSearchUrls = new Set<string>();
	let rawCapture = "";
	let done = false;

	try {
		while (!done && Date.now() < deadline) {
			const wait = Math.min(DUCK_IDLE_MS, deadline - Date.now());
			const chunk = await Promise.race([reader.read(), sleep(wait).then(() => null)]);
			if (!chunk || chunk.done) break;

			const decoded = decoder.decode(chunk.value, { stream: true });
			buffer += decoded;
			if (rawCapture.length < 4000) rawCapture += decoded;
			for (;;) {
				const newline = buffer.indexOf("\n");
				if (newline < 0) break;
				const line = buffer.slice(0, newline).trim();
				buffer = buffer.slice(newline + 1);
				if (!line.startsWith("data:")) continue;

				const payload = line.slice(5).trim();
				if (!payload) continue;
				if (payload === "[DONE]") {
					done = true;
					break;
				}
				if (payload.startsWith("[")) continue;

				let event: any;
				try {
					event = JSON.parse(payload);
				} catch {
					continue;
				}
				if (event?.action === "error") {
					const type = typeof event.type === "string" ? event.type : DUCK_FAIL;
					if (type === "ERR_RATE_LIMIT") {
						duckCooldownUntil = Date.now() + DUCK_COOLDOWN_MS;
						throw new Error(DUCK_RATE_LIMIT);
					}
					throw new Error(type);
				}
				if (event?.role === "reasoning") {
					if ((event.state === "part-start" || event.state === "text-delta") && typeof event.text === "string") {
						reasoning += event.text;
						const progress = reasoningParts.find((p: any) => p.type === "reasoning-progress" && p.id === event.id && p.partIndex === event.partIndex);
						if (progress) progress.text += event.text;
						else reasoningParts.push({ type: "reasoning-progress", id: event.id, partIndex: event.partIndex, text: event.text, complete: false });
					} else if (event.state === "text-done" || event.state === "part-end") {
						const progress = reasoningParts.find((p: any) => p.type === "reasoning-progress" && p.id === event.id && p.partIndex === event.partIndex);
						if (progress) progress.complete = true;
					} else if (event.state === "done") {
						reasoningParts = reasoningParts.filter((p: any) => !(p.type === "reasoning-progress" && p.id === event.id));
						reasoningParts.push({
							type: "reasoning",
							id: event.id,
							state: "done",
							summaryText: event.summaryText,
							encryptedText: event.encryptedText,
							sourceUpstreamId: event.sourceUpstreamId,
							sourceModelId: event.sourceModelId,
							redacted: event.redacted,
						});
						if (!reasoning) {
							if (Array.isArray(event.summaryText)) reasoning = event.summaryText.filter((part: unknown) => typeof part === "string").join("");
							else if (typeof event.summaryText === "string") reasoning = event.summaryText;
						}
					}
				}
				if (event?.role === "assistant" && typeof event.message === "string") output += event.message;
				if (event?.role === "tool-invocation" && event.toolName === "GenerateImage" && typeof event.toolArguments === "string") {
					try {
						const args = JSON.parse(event.toolArguments);
						if (typeof args?.imageGenPrompt === "string" && args.imageGenPrompt) imageGenPrompt = args.imageGenPrompt;
					} catch {}
				}
				if (event?.role === "tool-invocation" && event.state === "result" && event.data && typeof event.data === "object") {
					const items = [...(Array.isArray(event.data.citations) ? event.data.citations : []), ...(Array.isArray(event.data.webSearch) ? event.data.webSearch : [])];
					for (const item of items) {
						const url = typeof item?.url === "string" ? item.url : null;
						if (url) {
							if (seenWebSearchUrls.has(url)) continue;
							seenWebSearchUrls.add(url);
						}
						webSearch.push(item);
					}
				}
				if (event?.role === "ui-component" && event.name === "generate-image" && event.state === "data" && event.data && typeof event.data === "object") {
					const data = event.data;
					if (data.type === "image-title" && typeof data.title === "string") {
						imageTitle = data.title;
					} else if (typeof data.b64Image === "string" && data.b64Image) {
						const decodedImage = duckDecodeImage(data.b64Image, data.format);
						if (decodedImage) {
							const width = duckImageDims(data.width);
							const height = duckImageDims(data.height);
							if (data.status === "partial" || data.type === "image-partial") {
								imagePartials.push({ ...decodedImage, width, height });
							} else if (data.status !== "error") {
								imageFinal = {
									...decodedImage,
									width,
									height,
									generationDurationMs: duckImageDims(data.generationDurationMs),
									imageModelDisplayName: typeof data.imageModelDisplayName === "string" ? data.imageModelDisplayName : undefined,
									title: imageTitle || undefined,
								};
							}
						}
					}
				}
				if (event?.role === "continuation" && typeof event.token === "string") {
					continuation = { token: event.token, pendingActions: Array.isArray(event.pendingActions) ? event.pendingActions : [], replayPolicy: event.replayPolicy };
				}
			}
		}
	} finally {
		try {
			await reader.cancel();
		} catch {}
	}

	if (!output && rawCapture) {
		console.error("duckChat sse empty", rawCapture.slice(0, 2000));
	}
	return { response: output, reasoning, continuation, reasoningParts, images: { partial: imagePartials, final: imageFinal }, imageGenPrompt, webSearch };
}
async function duckOnce(model: string, prompt: string, turns: ChatTurn[], reasoningEffort: string): Promise<{ response: string; reasoning: string; image: DuckImageResult | null; partialImages: DuckImagePartial[]; imageGenPrompt: string; webSearch: any[] }> {
	const payloadObj = {
		model,
		messages: duckMessages(turns, prompt),
		canUseTools: false,
		reasoningEffort: reasoningEffort || "none",
	};
	const payload = JSON.stringify(payloadObj);
	const responseId = crypto.randomUUID();
	const journeyId = crypto.randomBytes(16).toString("hex");
	const token = await duckChallenge();
	const res = await fetch(DUCK_ORIGIN + "/duckchat/v1/chat", {
		method: "POST",
		headers: {
			...duckHeaders(),
			...duckChatHeaders(),
			Accept: "text/event-stream",
			"Content-Type": "application/json",
			"X-Vqd-Hash-1": token,
			"x-duckai-response-id": responseId,
			"x-duckai-journey-id": journeyId,
			cookie: await duckSessionCookie(),
		},
		body: payload,
	});

	if (res.status === 429) {
		duckCooldownUntil = Date.now() + DUCK_COOLDOWN_MS;
		console.error("duckChat chat rate limited");
		throw new Error(DUCK_RATE_LIMIT);
	}
	if (res.status === 418) {
		const detail = await res.text().catch(() => "");
		let parsed: any = null;
		try {
			parsed = JSON.parse(detail);
		} catch {}
		const type = typeof parsed?.type === "string" ? parsed.type : "";
		const overrideCode = typeof parsed?.overrideCode === "string" ? parsed.overrideCode : "";
		const hasNext = !!res.headers.get("x-vqd-hash-1");
		console.error("duckChat challenge rejected", {
			status: res.status,
			type: type || "ERR_CHALLENGE",
			overrideCode,
			hasNext,
		});
		duckNext = null;
		duckCookie = "";
		duckCookieExpire = 0;
		DUCK_STACK = "";
		DUCK_FE_VERSION = "";
		duckStackExpire = 0;
		throw new Error("ERR_CHALLENGE");
	}
	if (res.status !== 200 || !res.body) {
		const detail = await res.text().catch(() => "");
		console.error("duckChat request failed", res.status, detail.slice(0, 500));
		throw new Error(DUCK_FAIL);
	}

	const next = res.headers.get("x-vqd-hash-1");
	if (next) duckNext = next;

	let { response, reasoning, continuation, reasoningParts, images, imageGenPrompt, webSearch } = await duckRead(res.body);
	const seenWebSearchUrls = new Set<string>(webSearch.map((item: any) => item?.url).filter(Boolean));
	let imageFinal: DuckImageResult | null = images.final;
	const imagePartials: DuckImagePartial[] = [...images.partial];

	// A stream can end with a continuation token carrying pending tool
	// approvals (e.g. GenerateImage, LocationPrompt) — with or without
	// assistant text so far. Resubmit the same context with consent
	// decisions to resume generation instead of discarding the stream.
	for (let round = 0; continuation?.token && (continuation.pendingActions?.length || 0) > 0 && round < 6; round++) {
		const responses = (continuation.pendingActions || []).map((action: any) => {
			if (action?.kind === "approval") {
				return {
					kind: "approval",
					approvalId: action.approvalId,
					approved: action.purpose === "web-search" || action.purpose === "image-generation",
				};
			}
			if (action?.kind === "client-output") {
				return { kind: "client-output", toolCallId: action.toolCallId, output: null };
			}
			return action;
		});
		const contToken = await duckChallenge();
		const contRes = await fetch(DUCK_ORIGIN + "/duckchat/v1/chat", {
			method: "POST",
			headers: {
				...duckHeaders(),
				...duckChatHeaders(),
				Accept: "text/event-stream",
				"Content-Type": "application/json",
				"X-Vqd-Hash-1": contToken,
				"x-duckai-response-id": responseId,
				"x-duckai-journey-id": journeyId,
				cookie: await duckSessionCookie(),
			},
			body: JSON.stringify({
				...payloadObj,
				canUseTools: true,
				canUseApproxLocation: false,
				canDelegateImageGeneration: (continuation.pendingActions || []).some((a: any) => a.purpose === "image-generation") ? true : null,
				replySuggestionsVersion: 1,
				canShowGreeting: true,
				continuation: { token: continuation.token, responseId, responses },
				currentAssistant: { role: "assistant", content: "", parts: [...reasoningParts, ...(response ? [{ type: "text", text: response }] : [])] },
			}),
		});
		if (contRes.status === 429) {
			duckCooldownUntil = Date.now() + DUCK_COOLDOWN_MS;
			console.error("duckChat continuation rate limited");
			throw new Error(DUCK_RATE_LIMIT);
		}
		if (contRes.status === 418) {
			await contRes.text().catch(() => "");
			console.error("duckChat continuation challenge rejected; clearing challenge cache and retrying continuation");
			duckNext = null;
			duckCookie = "";
			duckCookieExpire = 0;
			DUCK_STACK = "";
			DUCK_FE_VERSION = "";
			duckStackExpire = 0;
			continue;
		}
		if (contRes.status !== 200 || !contRes.body) {
			const detail = await contRes.text().catch(() => "");
			console.error("duckChat continuation failed", contRes.status, detail.slice(0, 500));
			throw new Error(DUCK_FAIL);
		}
		const contNext = contRes.headers.get("x-vqd-hash-1");
		if (contNext) duckNext = contNext;
		const nextRead = await duckRead(contRes.body);
		reasoning += nextRead.reasoning;
		response += nextRead.response;
		continuation = nextRead.continuation;
		reasoningParts.push(...nextRead.reasoningParts);
		if (nextRead.imageGenPrompt) imageGenPrompt = nextRead.imageGenPrompt;
		for (const item of nextRead.webSearch) {
			const url = typeof item?.url === "string" ? item.url : null;
			if (url && seenWebSearchUrls.has(url)) continue;
			if (url) seenWebSearchUrls.add(url);
			webSearch.push(item);
		}
		imagePartials.push(...nextRead.images.partial);
		if (nextRead.images.final) imageFinal = nextRead.images.final;
	}

	if (!response && !imageFinal) {
		console.error("duckChat empty response", { hasNext: !!next });
		duckNext = null;
		duckCookie = "";
		duckCookieExpire = 0;
		throw new Error(DUCK_FAIL);
	}
	return { response, reasoning, image: imageFinal, partialImages: imagePartials, imageGenPrompt, webSearch };
}
async function duckWithRetry(model: string, prompt: string, turns: ChatTurn[], reasoningEffort: string): Promise<{ response: string; reasoning: string; image: DuckImageResult | null; partialImages: DuckImagePartial[]; imageGenPrompt: string; webSearch: any[] }> {
	const backoff = [2000, 4000, 6000];
	let last: unknown;
	for (let attempt = 0; attempt < 4; attempt++) {
		try {
			return await duckEnqueue(() => duckOnce(model, prompt, turns, reasoningEffort));
		} catch (error) {
			last = error;
			const message = error instanceof Error ? error.message : DUCK_FAIL;
			if (message === DUCK_RATE_LIMIT || (message.startsWith("ERR_") && message !== "ERR_CHALLENGE")) throw error;
			if (attempt < backoff.length) await sleep(backoff[attempt]);
		}
	}
	const message = last instanceof Error ? last.message : DUCK_FAIL;
	throw new Error(message === "ERR_CHALLENGE" ? "Duck.ai challenge could not be solved" : message);
}
export async function duckChat(model: string, prompt: string, conversationId: string, turns: ChatTurn[], reasoningEffort = "none", imageUrlFor?: (image: DuckImageResult) => string): Promise<DuckResult | { error: string }> {
	const { CHAT_WARNING, saveChatConversation } = await import("./cfPlayground.js");
	if (Date.now() < duckCooldownUntil) return { error: DUCK_RATE_LIMIT };

	try {
		const { response, reasoning, image, imageGenPrompt, webSearch } = await duckWithRetry(model, prompt, turns, reasoningEffort);
		const imageUrl = image ? (imageUrlFor ? imageUrlFor(image) : `data:${image.mime};base64,${image.buffer.toString("base64")}`) : null;
		const finalResponse = imageUrl ? [imageUrl, imageGenPrompt].filter(Boolean).join("\n") + (response.trim() ? `\n\n${response}` : "") : response;
		const savedContent = [imageGenPrompt, response.trim() ? response : ""].filter(Boolean).join("\n\n");
		const completed: ChatTurn[] = [...turns, { role: "user", content: prompt }, { role: "assistant", content: savedContent }];
		const saved = saveChatConversation(conversationId, completed);
		if ("error" in saved) return { error: `Failed to save conversation: ${saved.error}` };

		return {
			_warning: CHAT_WARNING,
			model,
			conversation: conversationId,
			response: finalResponse,
			reasoning,
			data: { webSearch },
		};
	} catch (error) {
		return { error: error instanceof Error ? error.message : DUCK_FAIL };
	}
}
function duckImageDims(value: unknown): number | undefined {
	const n = Number(value);
	return Number.isFinite(n) && n > 0 ? Math.round(n) : undefined;
}
function duckImageFormat(formatHint: unknown, buffer: Buffer): { format: string; mime: string } {
	let format =
		typeof formatHint === "string"
			? formatHint
					.toLowerCase()
					.trim()
					.replace(/^image\//, "")
			: "";
	if (format === "jpg") format = "jpeg";
	if (format !== "jpeg" && format !== "png" && format !== "webp" && format !== "gif") {
		if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8) format = "jpeg";
		else if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) format = "png";
		else if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") format = "webp";
		else if (buffer.length >= 6 && buffer.toString("ascii", 0, 3) === "GIF") format = "gif";
		else format = "jpeg";
	}
	return { format, mime: format === "jpeg" ? "image/jpeg" : `image/${format}` };
}
function duckDecodeImage(value: string, formatHint?: unknown): { buffer: Buffer; format: string; mime: string } | null {
	let raw = value.trim();
	let hint = formatHint;
	const dataUrl = /^data:([^;]+);base64,([\s\S]*)$/.exec(raw);
	if (dataUrl) {
		hint = dataUrl[1];
		raw = dataUrl[2];
	}
	if (!raw) return null;
	const buffer = Buffer.from(raw.replace(/\s+/g, ""), "base64");
	if (!buffer.length) return null;
	return { buffer, ...duckImageFormat(hint, buffer) };
}
async function duckReadImage(body: ReadableStream<Uint8Array>, onPartial?: (partial: DuckImagePartial) => void | Promise<void>): Promise<DuckImageResult> {
	const reader = body.getReader();
	const decoder = new TextDecoder();
	const deadline = Date.now() + DUCK_IMAGE_MAX_MS;
	let buffer = "";
	let rawCapture = "";
	let assistantText = "";
	let title = "";
	let final: DuckImageResult | null = null;
	let done = false;

	try {
		while (!done && Date.now() < deadline) {
			const wait = Math.min(DUCK_IMAGE_IDLE_MS, deadline - Date.now());
			const chunk = await Promise.race([reader.read(), sleep(wait).then(() => null)]);
			if (!chunk || chunk.done) break;

			const decoded = decoder.decode(chunk.value, { stream: true });
			buffer += decoded;
			if (rawCapture.length < 4000) rawCapture += decoded;
			for (;;) {
				const newline = buffer.indexOf("\n");
				if (newline < 0) break;
				const line = buffer.slice(0, newline).trim();
				buffer = buffer.slice(newline + 1);
				if (!line.startsWith("data:")) continue;

				const payload = line.slice(5).trim();
				if (!payload) continue;
				if (payload === "[DONE]") {
					done = true;
					break;
				}
				if (payload.startsWith("[")) continue;

				let event: any;
				try {
					event = JSON.parse(payload);
				} catch {
					continue;
				}
				if (event?.action === "error") {
					const type = typeof event.type === "string" ? event.type : DUCK_FAIL;
					if (type === "ERR_RATE_LIMIT") {
						duckCooldownUntil = Date.now() + DUCK_COOLDOWN_MS;
						throw new Error(DUCK_RATE_LIMIT);
					}
					throw new Error(type);
				}
				if (event?.role === "assistant" && typeof event.message === "string") assistantText += event.message;
				if (event?.role !== "ui-component" || event.name !== "generate-image" || event.state !== "data" || !event.data || typeof event.data !== "object") continue;

				const data = event.data;
				if (data.type === "image-title" && typeof data.title === "string") {
					title = data.title;
					continue;
				}
				if (typeof data.b64Image !== "string" || !data.b64Image) continue;
				const decodedImage = duckDecodeImage(data.b64Image, data.format);
				if (!decodedImage) continue;
				const width = duckImageDims(data.width);
				const height = duckImageDims(data.height);
				if (data.status === "error" || (typeof data.error === "string" && data.error !== "")) {
					throw new Error(typeof data.error === "string" && data.error ? data.error : DUCK_FAIL);
				}
				if (data.status === "partial" || data.type === "image-partial") {
					await onPartial?.({ ...decodedImage, width, height });
					continue;
				}
				final = {
					...decodedImage,
					width,
					height,
					generationDurationMs: duckImageDims(data.generationDurationMs),
					imageModelDisplayName: typeof data.imageModelDisplayName === "string" ? data.imageModelDisplayName : undefined,
					title: title || undefined,
				};
			}
		}
	} finally {
		try {
			await reader.cancel();
		} catch {}
	}

	if (!final) {
		console.error("duckImage empty response", { assistantText: assistantText.slice(0, 300), raw: rawCapture.slice(0, 1000) });
		throw new Error(assistantText.trim() || DUCK_FAIL);
	}
	return final;
}
async function duckImageOnce(prompt: string, onPartial?: (partial: DuckImagePartial) => void | Promise<void>): Promise<DuckImageResult> {
	const token = await duckChallenge();
	const res = await fetch(DUCK_ORIGIN + "/duckchat/v1/chat", {
		method: "POST",
		headers: {
			...duckHeaders(),
			...duckChatHeaders(),
			Accept: "text/event-stream",
			"Content-Type": "application/json",
			"X-Vqd-Hash-1": token,
			cookie: await duckSessionCookie(),
		},
		body: JSON.stringify({
			model: DUCK_MODEL,
			messages: [{ role: "user", content: [{ type: "text", text: prompt }] }],
			canUseTools: true,
			canDelegateImageGeneration: true,
			canUseWebSearch: false,
			canUseApproxLocation: false,
			canUploadFiles: false,
			reasoningEffort: "none",
			metadata: { toolChoice: { GenerateImage: true } },
		}),
	});

	if (res.status === 429) {
		duckCooldownUntil = Date.now() + DUCK_COOLDOWN_MS;
		console.error("duckImage chat rate limited");
		throw new Error(DUCK_RATE_LIMIT);
	}
	if (res.status === 418) {
		const detail = await res.text().catch(() => "");
		let parsed: any = null;
		try {
			parsed = JSON.parse(detail);
		} catch {}
		const type = typeof parsed?.type === "string" ? parsed.type : "";
		const overrideCode = typeof parsed?.overrideCode === "string" ? parsed.overrideCode : "";
		const hasNext = !!res.headers.get("x-vqd-hash-1");
		console.error("duckImage challenge rejected", { status: res.status, type: type || "ERR_CHALLENGE", overrideCode, hasNext });
		duckNext = null;
		duckCookie = "";
		duckCookieExpire = 0;
		DUCK_STACK = "";
		DUCK_FE_VERSION = "";
		duckStackExpire = 0;
		throw new Error("ERR_CHALLENGE");
	}
	if (res.status !== 200 || !res.body) {
		const detail = await res.text().catch(() => "");
		console.error("duckImage request failed", res.status, detail.slice(0, 500));
		throw new Error(DUCK_FAIL);
	}

	const next = res.headers.get("x-vqd-hash-1");
	if (next) duckNext = next;

	return await duckReadImage(res.body, onPartial);
}
export async function duckImage(prompt: string, onPartial?: (partial: DuckImagePartial) => void | Promise<void>): Promise<DuckImageResult | { error: string }> {
	if (Date.now() < duckCooldownUntil) return { error: DUCK_RATE_LIMIT };
	const backoff = [2000, 4000, 6000];
	let last: unknown;

	for (let attempt = 0; attempt < 4; attempt++) {
		try {
			return await duckEnqueue(() => duckImageOnce(prompt, onPartial));
		} catch (error) {
			last = error;
			const message = error instanceof Error ? error.message : DUCK_FAIL;
			if (message === DUCK_RATE_LIMIT || (message.startsWith("ERR_") && message !== "ERR_CHALLENGE")) break;
			if (attempt < backoff.length) await sleep(backoff[attempt]);
		}
	}
	const message = last instanceof Error ? last.message : DUCK_FAIL;
	return { error: message === "ERR_CHALLENGE" ? "Duck.ai challenge could not be solved" : message };
}
const deeprelayKey = (): string => (process.env.DEEPRELAY_KEY || process.env.DEEPSEEK_KEY || "").trim();
const isUnknownDeepseekModel = (err: any): boolean => {
	if (!err || typeof err !== "object") return false;
	if ((err as any).status === 404) return true;
	const msg = String((err as any).message || "").toLowerCase();
	if (msg.includes("model_not_found")) return true;
	return msg.includes("model") && (msg.includes("not found") || msg.includes("does not exist") || msg.includes("unknown model"));
};
const deepseekMessageText = (value: any): string => {
	if (typeof value === "string") return value;
	if (Array.isArray(value)) {
		return value.map((p) => (typeof p === "string" ? p : typeof p?.text === "string" ? p.text : "")).join("");
	}
	return "";
};
const deepseekCleanText = (s: any): string => String(s ?? "").replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "");
async function deepseekOnce(model: string, messages: { role: string; content: string }[], reasoning: string, key: string): Promise<{ content: string; reasoning: string }> {
	const body: Record<string, any> = { model, messages, stream: false };
	body.reasoning_effort = reasoning && reasoning !== "none" ? reasoning : "none";
	let res: Response;
	try {
		res = await fetch(DEEPRELAY_URL, {
			method: "POST",
			headers: {
				Authorization: "Bearer " + key,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(body),
		});
	} catch (e: any) {
		throw new Error("DeepRelay request failed: " + (e?.message || String(e)));
	}
	let parsed: any = null;
	try {
		parsed = JSON.parse(await res.text());
	} catch {
		parsed = null;
	}
	if (!res.ok || !parsed) {
		const upstream = parsed?.error?.message || parsed?.error || parsed?.message || "";
		const err: any = new Error(typeof upstream === "string" && upstream ? upstream : "DeepRelay request failed: " + res.status);
		err.status = res.status;
		throw err;
	}
	const msg = parsed?.choices?.[0]?.message;
	const content = deepseekCleanText(deepseekMessageText(msg?.content));
	const thinking = deepseekCleanText(typeof msg?.reasoning_content === "string" ? msg.reasoning_content : typeof msg?.reasoning === "string" ? msg.reasoning : "");
	if (!content && !thinking) throw new Error("Upstream returned empty response");
	return { content, reasoning: thinking };
}
async function deeprelayChatWithModels(primaryModel: string, aliasModel: string, prompt: string, conversationId: string, turns: ChatTurn[], reasoning?: string): Promise<DeeprelayResult | { error: string }> {
	const { saveChatConversation } = await import("./cfPlayground.js");
	const key = deeprelayKey();
	if (!key) return { error: "DEEPRELAY_KEY is not set in environment" };
	if (prompt.trim() === "") return { error: "Nothing to do" };
	const effort = (reasoning || "").toLowerCase();
	// Reasoning levels are validated per route against each model's supported efforts.

	try {
		const messages: { role: string; content: string }[] = [...turns.map((t) => ({ role: t.role, content: t.content })), { role: "user", content: prompt }];
		let used = primaryModel;
		let out = { content: "", reasoning: "" };
		try {
			out = await deepseekOnce(used, messages, effort, key);
		} catch (error: any) {
			if (isUnknownDeepseekModel(error) && used !== aliasModel) {
				used = aliasModel;
				out = await deepseekOnce(used, messages, effort, key);
			} else {
				throw error;
			}
		}
		const completed: ChatTurn[] = [...turns, { role: "user", content: prompt }, { role: "assistant", content: out.content }];
		const saved = saveChatConversation(conversationId, completed);
		if ("error" in saved) return { error: "Failed to save conversation: " + saved.error };

		return {
			_message: "This endpoint using Paid models. Enjoy",
			model: used,
			conversation: conversationId,
			response: out.content,
			reasoning: out.reasoning,
		};
	} catch (error) {
		return {
			error: error instanceof Error ? error.message : "DeepRelay request failed",
		};
	}
}
export async function deepseekChat(prompt: string, conversationId: string, turns: ChatTurn[], reasoning?: string): Promise<DeeprelayResult | { error: string }> {
	return deeprelayChatWithModels(DEEPSEEK_MODEL, DEEPSEEK_MODEL_ALIAS, prompt, conversationId, turns, reasoning);
}
export async function glmChat(prompt: string, conversationId: string, turns: ChatTurn[], reasoning?: string): Promise<DeeprelayResult | { error: string }> {
	// GLM has no aliases: primary doubles as its own alias so unknown-model errors are never retried.
	return deeprelayChatWithModels(GLM_MODEL, GLM_MODEL, prompt, conversationId, turns, reasoning);
}
const redditSessionFresh = (): boolean => !!redditSession && redditSession.expires > Date.now() && (redditSession.quotaRemaining ?? Infinity) > REDDIT_MIN_QUOTA;
const refreshRedditSession = async (): Promise<RedditSession> => {
	if (redditSessionFresh()) return redditSession as RedditSession;
	if (redditSessionInflight) return redditSessionInflight;

	redditSessionInflight = (async () => {
		// Reddit Answers runs anonymously: never seed the env REDDIT_SESSION cookie here.
		let jar = (await refreshRedditAuth(false)) ?? "";
		if (!jar) throw new Error("Failed to get Reddit session");

		const csrf = /(?:^|; )csrf_token=([^;]*)/.exec(jar)?.[1] ?? "";
		if (!csrf) throw new Error("Reddit csrf token missing");

		const res = await fetch(REDDIT_TOKEN_URL, {
			method: "POST",
			headers: {
				...commonHeaders,
				Accept: "application/json",
				"Content-Type": "application/json",
				Cookie: jar,
				Origin: "https://www.reddit.com",
				Referer: "https://www.reddit.com/answers/",
				"Sec-Fetch-Site": "same-origin",
				"Sec-Fetch-Mode": "cors",
				"Sec-Fetch-Dest": "empty",
			},
			body: JSON.stringify({ csrf_token: csrf }),
		});
		if (res.status !== 200) throw new Error(`Reddit token failed (${res.status})`);

		const data = await res.json();
		const token = typeof data?.token === "string" ? data.token : "";
		if (!token) throw new Error("Reddit token missing");

		jar = syncRedditCookies(res, jar);

		let expires = Date.now() + 30 * 60 * 1000;
		try {
			const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"));
			if (typeof payload?.exp === "number") expires = Math.min(expires, payload.exp * 1000 - 60_000);
		} catch {}

		redditSession = { jar, token, expires };
		return redditSession;
	})();

	try {
		return await redditSessionInflight;
	} finally {
		redditSessionInflight = null;
	}
};
const parseRedditSse = (text: string): { quota: any; value: any } => {
	let quota: any = null;
	let value: any = null;

	for (const block of text.split("\n\n")) {
		if (!block.trim()) continue;
		let event = "";
		let data = "";
		for (const line of block.split("\n")) {
			if (line.startsWith("event: ")) event = line.slice(7).trim();
			else if (line.startsWith("data: ")) data += (data ? "\n" : "") + line.slice(6);
		}
		if (!data) continue;

		if (event === "userQuota") {
			try {
				quota = JSON.parse(data);
			} catch {}
			continue;
		}
		if (event !== "patch") continue;

		try {
			const operations = JSON.parse(data);
			for (const operation of Array.isArray(operations) ? operations : [operations]) {
				if (operation?.value && typeof operation.value === "object") value = { ...(value ?? {}), ...operation.value };
			}
		} catch {}
	}

	return { quota, value };
};
const redditText = (node: any): string => {
	if (!node || typeof node !== "object") return "";
	if (typeof node.t === "string") return node.t;
	if (typeof node.raw === "string") return node.raw;
	if (node.raw && typeof node.raw.t === "string") return node.raw.t;

	const type = String(node.e ?? "");
	if (type === "ra:thinking_step" || type === "ra:imagecard" || type.startsWith("ra:post_source") || type.startsWith("ra:subreddit_source")) return "";

	const parts = (Array.isArray(node.c) ? node.c : []).map(redditText).filter(Boolean);
	if (type === "li") return "- " + parts.join(" ");
	return parts.join(type === "par" || type === "h" ? " " : "\n");
};
const redditDocumentText = (document: any): string => {
	if (!Array.isArray(document)) return "";
	return document.map(redditText).filter(Boolean).join("\n\n");
};
const redditPermalink = (id: string): string => `https://www.reddit.com/comments/${id.replace(/^t[13]_/, "")}`;
const resolveRedditComment = async (id: string, jar: string): Promise<string | null> => {
	const cached = redditCommentCache.get(id);
	if (cached) return cached;

	try {
		const res = await fetch(`https://www.reddit.com/svc/shreddit/comment/${id}?depth=1`, {
			headers: {
				...commonHeaders,
				Accept: "text/html",
				Cookie: jar,
				Referer: "https://www.reddit.com/",
			},
		});
		if (res.status !== 200) return null;

		const text = await res.text();
		const target = id.replace(/^t1_/, "");
		const links = [...text.matchAll(/permalink="([^"]+)"/g)].map((match) => match[1]);
		const permalink = links.find((link) => link.includes(`/comment/${target}/`)) ?? links[0];
		if (!permalink) return null;

		const url = `https://www.reddit.com${permalink}`;
		redditCommentCache.set(id, url);
		return url;
	} catch {
		return null;
	}
};
const resolveRedditComments = async (ids: string[], jar: string): Promise<(string | null)[]> => {
	const results: (string | null)[] = new Array(ids.length).fill(null);
	let index = 0;
	const worker = async (): Promise<void> => {
		while (index < ids.length) {
			const current = index++;
			results[current] = await resolveRedditComment(ids[current], jar);
		}
	};
	await Promise.all(Array.from({ length: Math.min(3, ids.length) }, worker));
	return results;
};
const collectSubredditNames = (document: any): Map<string, string> => {
	const names = new Map<string, string>();
	const walk = (node: any): void => {
		if (!node || typeof node !== "object") return;
		if (node.e === "ra:subreddit_source_bar") {
			const infos = Array.isArray(node.subreddit_info) ? node.subreddit_info : [];
			const ids: string[] = [];
			const collect = (child: any): void => {
				if (!child || typeof child !== "object") return;
				if (child.e === "ra:subreddit_source" && typeof child.id === "string") ids.push(child.id);
				for (const nested of child.c ?? []) collect(nested);
			};
			for (const child of node.c ?? []) collect(child);
			ids.forEach((id, index) => {
				const name = infos[index]?.name;
				if (typeof name === "string" && name) names.set(id, name);
			});
		}
		for (const child of node.c ?? []) walk(child);
	};
	for (const node of Array.isArray(document) ? document : []) walk(node);
	return names;
};
export const redditAsk = async (prompt: string): Promise<any> => {
	try {
		let session = await refreshRedditSession();
		let refreshed = false;
		let lastError = "Reddit returned an empty answer";

		const ask = async (current: RedditSession): Promise<Response> => {
			const uuid = crypto.randomUUID();
			const correlationId = `${uuid}__${new Date().toISOString()}`;
			return await fetch(`${REDDIT_ANSWERS_URL}/${uuid}`, {
				method: "POST",
				headers: {
					...commonHeaders,
					Accept: "*/*",
					"Content-Type": "application/json",
					Authorization: `Bearer ${current.token}`,
					Cookie: current.jar,
					Origin: "https://www.reddit.com",
					Referer: "https://www.reddit.com/",
					"Sec-Fetch-Site": "same-site",
					"Sec-Fetch-Mode": "cors",
					"Sec-Fetch-Dest": "empty",
					"x-reddit-app-name": "web3x",
				},
				body: JSON.stringify({
					format: "RTJSON",
					query: prompt,
					source: REDDIT_SOURCE,
					correlationId,
					supportedFeatures: REDDIT_FEATURES,
				}),
			});
		};

		for (let attempt = 0; attempt < 3; attempt++) {
			if (attempt > 0) await sleep(300 * attempt);
			const res = await ask(session);

			if (res.status === 401 || res.status === 403) {
				if (!refreshed) {
					refreshed = true;
					redditSession = null;
					session = await refreshRedditSession();
					continue;
				}
				lastError = `Reddit answers failed (${res.status})`;
				continue;
			}
			if (res.status === 429) {
				session.quotaRemaining = 0;
				return { error: "Reddit rate limit reached, try again later" };
			}
			if (res.status !== 200) {
				lastError = `Reddit answers failed (${res.status})`;
				continue;
			}

			const text = await res.text();
			const { quota, value } = parseRedditSse(text);
			if (typeof quota?.queriesRemaining === "number") session.quotaRemaining = quota.queriesRemaining;
			const response = redditDocumentText(value?.richtext?.document);
			if (!response) {
				lastError = "Reddit returned an empty answer";
				continue;
			}

			const followUps: string[] = (Array.isArray(value?.followUps) ? value.followUps : []).map((item: any) => item?.query).filter((item: any): item is string => typeof item === "string" && !!item);
			const posts: string[] = (Array.isArray(value?.posts) ? value.posts : []).map((item: any) => item?.ID).filter((item: any): item is string => typeof item === "string" && !!item);
			const comments: string[] = (Array.isArray(value?.comments) ? value.comments : []).map((item: any) => item?.ID).filter((item: any): item is string => typeof item === "string" && !!item);
			const subreddits: string[] = (Array.isArray(value?.subreddits) ? value.subreddits : []).map((item: any) => item?.ID ?? item?.name).filter((item: any): item is string => typeof item === "string" && !!item);
			const subredditNames = collectSubredditNames(value?.richtext?.document);
			const uniqueComments = [...new Set(comments)];
			const resolvedComments = await resolveRedditComments(uniqueComments, session.jar);
			const commentUrlMap = new Map(uniqueComments.map((id, index) => [id, resolvedComments[index]]));
			const urls = {
				posts: posts.map(redditPermalink),
				comments: comments.map((id: string) => commentUrlMap.get(id) ?? null),
				subreddits: subreddits.map((id: string) => {
					if (id.startsWith("r/")) return `https://www.reddit.com/${id}`;
					const name = subredditNames.get(id);
					return name ? `https://www.reddit.com/${name}` : null;
				}),
			};

			return {
				isFallback: false,
				response,
				data: {
					followUps,
					posts,
					comments,
					subreddits,
					quota,
					urls,
				},
			};
		}

		return { error: lastError };
	} catch (error) {
		return {
			error: error instanceof Error ? error.message : "Reddit answers failed",
		};
	}
};
function webLookupExtractPmcObject(html: string): Record<string, unknown> | null {
	const pmc = html.indexOf("google.pmc=");
	if (pmc === -1) return null;
	const startMarker = html.indexOf("var m=", pmc);
	if (startMarker === -1) return null;
	const start = html.indexOf("{", startMarker);
	if (start === -1) return null;

	let depth = 0;
	let inString = false;
	let escaped = false;
	for (let i = start; i < html.length; i++) {
		const ch = html[i];
		if (inString) {
			if (escaped) escaped = false;
			else if (ch === "\\") escaped = true;
			else if (ch === '"') inString = false;
			continue;
		}
		if (ch === '"') inString = true;
		else if (ch === "{") depth++;
		else if (ch === "}") {
			depth--;
			if (depth === 0) {
				try {
					return JSON.parse(html.slice(start, i + 1)) as Record<string, unknown>;
				} catch {
					return null;
				}
			}
		}
	}
	return null;
}
function webLookupVarint(value: number): number[] {
	const bytes: number[] = [];
	let n = value;
	while (n > 127) {
		bytes.push((n & 127) | 128);
		n >>>= 7;
	}
	bytes.push(n);
	return bytes;
}
// Google's searchviewer svid is a deterministic protobuf built from the canonical URL.
function webLookupResponseId(url: string): string {
	const name = "atritem-" + url;
	const nameBytes = Buffer.from(name, "utf8");
	const urlBytes = Buffer.from(url, "utf8");
	const inner = Buffer.from([0x12, ...webLookupVarint(nameBytes.length), ...nameBytes, 0x22, ...webLookupVarint(urlBytes.length), ...urlBytes]);
	return Buffer.from([0x08, 0x10, 0x12, ...webLookupVarint(inner.length), ...inner, 0x18, 0x2f]).toString("base64url");
}
function webLookupParse(html: string, target: string, sourceUrl: string): WebLookupResult | null {
	const pmc = webLookupExtractPmcObject(html);
	if (!pmc) return null;

	let record: any = null;
	for (const [key, value] of Object.entries(pmc)) {
		if (!/1$/.test(key) || !Array.isArray(value) || !Array.isArray(value[2])) continue;
		const info = value[2];
		if (typeof info[0] !== "string") continue;
		if (info[0] === target) {
			record = info;
			break;
		}
		if (!record) record = info;
	}
	if (!record) return null;

	const url = typeof record[0] === "string" ? record[0] : target;
	const title = typeof record[1] === "string" ? record[1] : "";
	const description = typeof record[2] === "string" ? record[2] : "";
	const source = typeof record[9] === "string" ? record[9] : "";
	const favicon = "https://encrypted-tbn1.gstatic.com/faviconV2?url=" + encodeURIComponent(url) + "&client=ABOUT_THIS_RESULT&size=32&type=FAVICON&fallback_opts=TYPE,SIZE,URL";

	return {
		responseId: webLookupResponseId(sourceUrl),
		url,
		title,
		description,
		source,
		language: {
			code: typeof record[4] === "string" ? record[4] : "",
			name: typeof record[5] === "string" ? record[5] : "",
		},
		favicon,
	};
}
export async function webLookup(raw: string): Promise<WebLookupResult | { error: string }> {
	const target = raw;
	try {
		const response = await fetch(GOOGLE_SEARCH + "?q=About+" + encodeURIComponent(target) + "&tbm=ilp&hl=en", {
			headers: {
				...commonHeaders,
				Accept: "text/html",
			},
		});
		if (!response.ok) return { error: "Google returned " + response.status };

		const html = await response.text();
		return (
			webLookupParse(html, target, raw.trim()) || {
				error: "No information found",
			}
		);
	} catch (error) {
		return {
			error: error instanceof Error ? error.message : "Web lookup failed",
		};
	}
}
