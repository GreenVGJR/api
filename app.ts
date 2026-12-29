import { fileURLToPath } from "url";
import { Hono, Context, Next } from "hono";
import { HonoRequest } from "hono/request";
import { cors } from "hono/cors";
import { stream } from "hono/streaming";
import { getCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import config from "./config.json" with { type: "json" };
import os from "os";
import { getLastRequestedLogs } from "./functions/telemetry.js";
import { getProxyImage, getIpHash } from "./functions/imageProxy.js";
import { applyVsChallenge, blobDispatch } from "./functions/httpRequest.js";
import { commonHeaders } from "./functions/types/headers.js";
import { BACK_CHALLENGE_COOKIE, getBackChallengeValue, cookieChallengeIsValid } from "./functions/backChallenge.js";
import { VS_COOKIE, VS_COOKIE_MAX_AGE, getVsTlsFingerprint, signVsCookie } from "./functions/vsChallenge.js";
import { ipToNumber } from "./functions/musicChallenges.js";

const originalHonoQuery = HonoRequest.prototype.query as (...args: any[]) => any;
HonoRequest.prototype.query = function (this: HonoRequest, key?: string) {
	if (key === undefined) return originalHonoQuery.call(this);
	const exact = originalHonoQuery.call(this, key);
	if (exact !== undefined) return exact;
	const lower = key.toLowerCase();
	try {
		for (const [name, value] of new URL(this.url, "http://localhost").searchParams) {
			if (name.toLowerCase() === lower) return value;
		}
	} catch {}
	return undefined;
} as typeof HonoRequest.prototype.query;

const originalHonoQueries = HonoRequest.prototype.queries as (...args: any[]) => any;
HonoRequest.prototype.queries = function (this: HonoRequest, key?: string) {
	if (key === undefined) return originalHonoQueries.call(this);
	const exact = originalHonoQueries.call(this, key);
	if (exact !== undefined) return exact;
	const lower = key.toLowerCase();
	const values: string[] = [];
	try {
		for (const [name, value] of new URL(this.url, "http://localhost").searchParams) {
			if (name.toLowerCase() === lower) values.push(value);
		}
	} catch {}
	return values.length > 0 ? values : undefined;
} as typeof HonoRequest.prototype.queries;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const _g = globalThis as any;
export const autoGenBuild: any = _g.__vgjr_autoGenBuild || (_g.__vgjr_autoGenBuild = crypto.randomBytes(6).toString("base64url"));
export const autoGenBuildPara: any = _g.__vgjr_autoGenBuildPara || (_g.__vgjr_autoGenBuildPara = crypto.randomBytes(6).toString("base64url"));

const skipRouteLoad = (config as any)?.maintenance?.enabled === true;

const domainLoaders = {
	search: () => import("./routes/search/index.js"),
	lyrics: () => import("./routes/lyrics/index.js"),
	tools: () => import("./routes/tools/index.js"),
	info: () => import("./routes/info/index.js"),
	profile: () => import("./routes/profile/index.js"),
	download: () => import("./routes/download/index.js"),
	music: () => import("./routes/music/index.js"),
	suggest: () => import("./routes/suggest/index.js"),
} as const;

type DomainName = keyof typeof domainLoaders;

const domainApps = new Map<DomainName, Hono>();
const domainPending = new Map<DomainName, Promise<Hono>>();
const warmState = globalThis as any;
warmState.__vgjr_used_domains ??= new Set<string>();

async function loadDomain(name: DomainName): Promise<Hono> {
	const existing = domainApps.get(name);
	if (existing) return existing;
	const pending = domainPending.get(name);
	if (pending) return pending;
	const promise = domainLoaders[name]().then(
		(mod) => {
			const sub = new Hono({ strict: false });
			for (const route of mod.default) sub.route(`${routeBase}/${name}`, route);
			sub.use("*", async (c: Context) => {
				c.header("Cache-Control", "public, max-age=3600, stale-while-revalidate=3600");
				return c.body(null, 404);
			});
			domainApps.set(name, sub);
			domainPending.delete(name);
			const count = mod.default.reduce((acc: number, entry: any) => acc + (entry?.routes?.length || 0), 0);
			console.log(`📦 Loaded ${count} ${name} endpoints (lazy)`);
			return sub;
		},
		(error) => {
			domainPending.delete(name);
			throw error;
		},
	);
	domainPending.set(name, promise);
	return promise;
}

export async function warmRoutes(): Promise<void> {
	if (skipRouteLoad) return;
	for (const name of Object.keys(domainLoaders) as DomainName[]) {
		await loadDomain(name).catch(() => {});
	}
}

const API_ROUTES = {
	suggestion: [
		["/suggest/youtube?q=", "string"],
		["/suggest/tenor?q=", "string"],
		["/suggest/giphy?q=", "string"],
		["/suggest/klipy?q=", "string"],
		["/suggest/google?q=", "string"],
		["/suggest/duckduckgo?q=", "string"],
	],
	search: [["/search/duckduckgo?q=&limit=", "string", "number"], ["/search/duckduckgo/image?q=&limit=", "string", "number"], ["/search/duckduckgo/video?q=&limit=", "string", "number"], ["/search/google?q=&limit=", "string", "number"], ["/search/google/web?q=&limit=", "string", "number"], ["/search/googleImage?q=&sort=&limit=&safe=", "string", "enum:relevance,latest", "number", "enum:active,off"], ["/search/googleImage/cse?q=&limit=", "string", "number"], ["/search/googleImage/web?q=&limit=&size=&color=&imgtype=&time=", "string", "number", "enum:large,medium,small", "enum:color,gray,transparent,clipart", "enum:photo,face,clipart,lineart,animated", "enum:day,week,month,year"], ["/search/bingImage?q=&limit=", "string", "number"], ["/search/braveImage?q=&limit=", "string", "number"], ["/search/startpage?q=&limit=", "string", "number"], ["/search/startpage/image?q=&limit=", "string", "number"], ["/search/yahoo?q=&limit=", "string", "number"], ["/search/yahooImage?q=&limit=", "string", "number"], ["/search/youtube/video?q=&mix=&limit=&sort=&type=&verified=", "string", "boolean", "number", "enum:relevance,views", "enum:video,shorts", "boolean"], ["/search/youtube/music?q=&mix=&limit=", "string", "boolean", "number"], ["/search/youtube/channel?q=&limit=", "string", "number"], ["/search/youtube/playlist?q=&limit=", "string", "number"], ["/search/soundcloud?q=&limit=&type=", "string", "number", "enum:track,user,playlist,album"], ["/search/spotify?q=&limit=&type=", "string", "number", "enum:track,artist,album,playlist,user,podcast,episode,audiobook,genre,featured"], ["/search/spotify/mix?q=", "string"], ["/search/applemusic?q=&limit=&type=", "string", "number", "enum:song,album,artist,musicVideo,podcast,audiobook,tvShow"], ["/search/deezer?q=&limit=&type=", "string", "number", "enum:track,album,artist,playlist"], ["/search/deezer/web?q=&limit=", "string", "number"], ["/search/tidal?q=&limit=&type=", "string", "number", "enum:tracks,albums,artists,playlists,videos"], ["/search/tidal/v2?q=&limit=&type=", "string", "number", "enum:track,album,artist,playlist,video"], ["/search/genius?q=&limit=&type=", "string", "number", "enum:song,artist,album,lyric"], ["/search/appstore?q=&type=", "string", "enum:iphone,ipad,mac,vision,watch,tv"], ["/search/playstore?q=", "string"], ["/search/radio?q=&limit=&tag=&codec=&bitrate_min=", "string", "number", "string", "string", "number"], ["/search/jiosaavn?q=&limit=", "string", "number"], ["/search/audiomack?q=&type=", "string", "enum:songs,albums,playlists,artists"], ["/search/bandcamp?q=&limit=&type=", "string", "number", "enum:track,album,artist,fan,all"], ["/search/crunchyroll?q=&limit=", "string", "number"], ["/search/imdb?q=&limit=", "string", "number"], ["/search/pinterest?q=&type=&ratio=&limit=", "string", "enum:all,image,video,gif", "enum:all,portrait,landscape,square", "number"], ["/search/pinterest/explore?q=&ratio=&limit=", "string", "enum:all,portrait,landscape,square", "number"], ["/search/deviantart?q=&limit=", "string", "number"], ["/search/safebooru?q=&limit=&page=", "string", "number", "number"], ["/search/rule34?q=&limit=&page=", "string", "number", "number"], ["/search/danbooru?q=&limit=&page=&sort=", "string", "number", "number", "enum:date,score,favcount"], ["/search/konachan?q=&limit=&page=&sort=", "string", "number", "number", "enum:date,score,favcount"], ["/search/pixiv?q=&limit=&sort=&mode=", "string", "number", "enum:date,popular", "enum:all,safe,r18"], ["/search/bilibili?q=&limit=", "string", "number"], ["/search/bilibili/global?q=&limit=&type=&order=", "string", "number", "enum:video,user,bangumi,movie,tv,variety", "enum:totalrank,pubdate,click,stow"], ["/search/tumblr?q=&limit=&sort=", "string", "number", "enum:latest,top"], ["/search/imgur/posts?q=&limit=", "string", "number"], ["/search/flickr?q=&limit=&sort=&safe=", "string", "number", "string", "number"], ["/search/istockphoto?q=&limit=", "string", "number"], ["/search/stockcake?q=&limit=", "string", "number"], ["/search/pixabay?q=&limit=&orientation=&sort=", "string", "number", "enum:horizontal,vertical", "enum:latest,trending"], ["/search/unsplash?q=&limit=&orientation=", "string", "number", "enum:landscape,portrait,square"], ["/search/pexels?q=&limit=&orientation=&size=&color=", "string", "number", "enum:landscape,portrait,square", "enum:large,medium,small", "string"], ["/search/magnific?q=&limit=", "string", "number"], ["/search/canva/templates?q=&limit=", "string", "number"], ["/search/canva/graphics?q=&limit=", "string", "number"], ["/search/twitch?q=&limit=&type=", "string", "number", "enum:channel,game,stream"], ["/search/kick?q=&withStream=&limit=", "string", "boolean", "number"], ["/search/discord/discovery/apps?q=&limit=", "string", "number"], ["/search/discord/discovery/servers?q=&limit=", "string", "number"], ["/search/capcut/templates?q=&limit=", "string", "number"], ["/search/tiktok/feed"], ["/search/tiktok/video?q=&limit=&sort_type=", "string", "number", "enum:relevance,likes"], ["/search/tiktok/live?q=&limit=&cursor=", "string", "number", "number"], ["/search/tiktok/music?q=&limit=", "string", "number"], ["/search/tiktok/users?q=&limit=&sort=", "string", "number", "enum:relevance,followers"], ["/search/reddit/media?q=&limit=&sort=", "string", "number", "enum:relevance,score,comments,date"], ["/search/roblox/games?q=&limit=&sort=", "string", "number", "enum:relevance,players,visits,favorites"], ["/search/roblox/audio?q=&limit=", "string", "number"], ["/search/roblox/users?q=&limit=", "string", "number"], ["/search/tenor?q=&type=", "string", "enum:all,sticker,meme"], ["/search/giphy?q=&type=", "string", "enum:gif,sticker,clip"], ["/search/klipy?q=&type=", "string", "enum:gif,sticker,clip,emoji,ai_gif"], ["/search/patreon?q=&limit=", "string", "number"], ["/search/trakteer?q=&limit=", "string", "number"], ["/search/threads/users?q=&limit=", "string", "number"], ["/search/snapchat?q=&limit=", "string", "number"]],
	profile: [
		["/profile/guns?q=", "string"],
		["/profile/drift?q=", "string"],
		["/profile/haunt?q=", "string"],
		["/profile/rage?q=", "string"],
		["/profile/kick?q=", "string"],
		["/profile/twitch?q=", "string"],
		["/profile/snapchat?q=", "string"],
		["/profile/lastfm?q=", "string"],
		["/profile/twitter?q=", "string"],
		["/profile/tiktok?q=", "string"],
		["/profile/instagram?q=", "string"],
		["/profile/threads?q=", "string"],
		["/profile/saweria?q=", "string"],
		["/profile/trakteer?q=", "string"],
		["/profile/sociabuzz?q=", "string"],
		["/profile/patreon?q=", "string"],
	],
	lyrics: [
		["/lyrics/youtube?q=", "string"],
		["/lyrics/spotify?q=", "string"],
		["/lyrics/kugou?q=", "string"],
		["/lyrics/qq?q=", "string"],
		["/lyrics/shazam?q=", "string"],
		["/lyrics/tidal?q=", "string"],
		["/lyrics/deezer?q=", "string"],
	],
	tools: {
		misc: [
			["/tools/screenshot?url=&width=&height=&scale=&dark=&fullPage=&format=&quality=&selector=&waitUntil=&waitSelector=", "url", "number", "number", "number", "boolean", "boolean", "enum:png,jpeg", "number", "string", "enum:settled,settled-virtual,load,domcontentloaded,networkidle,networkidle0,networkidle2", "string"],
			["/tools/weblookup?url=", "string"],
			["/tools/translate?q=&from=&to=", "string", "string", "string"],
			["/tools/emoji?q=&limit=", "string", "number"],
			["/tools/emoji/kitchen?q1=&q2=&imageOnly=", "string", "string", "boolean"],
			["/tools/tts?q=&lang=", "string", "string"],
			["/tools/tts/edge?q=&voice=", "string", "enum:af-ZA-AdriNeural,af-ZA-WillemNeural,sq-AL-AnilaNeural,sq-AL-IlirNeural,am-ET-AmehaNeural,am-ET-MekdesNeural,ar-DZ-AminaNeural,ar-DZ-IsmaelNeural,ar-BH-AliNeural,ar-BH-LailaNeural,ar-EG-SalmaNeural,ar-EG-ShakirNeural,ar-IQ-BasselNeural,ar-IQ-RanaNeural,ar-JO-SanaNeural,ar-JO-TaimNeural,ar-KW-FahedNeural,ar-KW-NouraNeural,ar-LB-LaylaNeural,ar-LB-RamiNeural,ar-LY-ImanNeural,ar-LY-OmarNeural,ar-MA-JamalNeural,ar-MA-MounaNeural,ar-OM-AbdullahNeural,ar-OM-AyshaNeural,ar-QA-AmalNeural,ar-QA-MoazNeural,ar-SA-HamedNeural,ar-SA-ZariyahNeural,ar-SY-AmanyNeural,ar-SY-LaithNeural,ar-TN-HediNeural,ar-TN-ReemNeural,ar-AE-FatimaNeural,ar-AE-HamdanNeural,ar-YE-MaryamNeural,ar-YE-SalehNeural,az-AZ-BabekNeural,az-AZ-BanuNeural,bn-BD-NabanitaNeural,bn-BD-PradeepNeural,bn-IN-BashkarNeural,bn-IN-TanishaaNeural,bs-BA-VesnaNeural,bs-BA-GoranNeural,bg-BG-BorislavNeural,bg-BG-KalinaNeural,my-MM-NilarNeural,my-MM-ThihaNeural,ca-ES-EnricNeural,ca-ES-JoanaNeural,zh-HK-HiuGaaiNeural,zh-HK-HiuMaanNeural,zh-HK-WanLungNeural,zh-CN-XiaoxiaoNeural,zh-CN-XiaoyiNeural,zh-CN-YunjianNeural,zh-CN-YunxiNeural,zh-CN-YunxiaNeural,zh-CN-YunyangNeural,zh-CN-liaoning-XiaobeiNeural,zh-TW-HsiaoChenNeural,zh-TW-YunJheNeural,zh-TW-HsiaoYuNeural,zh-CN-shaanxi-XiaoniNeural,hr-HR-GabrijelaNeural,hr-HR-SreckoNeural,cs-CZ-AntoninNeural,cs-CZ-VlastaNeural,da-DK-ChristelNeural,da-DK-JeppeNeural,nl-BE-ArnaudNeural,nl-BE-DenaNeural,nl-NL-ColetteNeural,nl-NL-FennaNeural,nl-NL-MaartenNeural,en-AU-WilliamMultilingualNeural,en-AU-NatashaNeural,en-CA-ClaraNeural,en-CA-LiamNeural,en-HK-YanNeural,en-HK-SamNeural,en-IN-NeerjaExpressiveNeural,en-IN-NeerjaNeural,en-IN-PrabhatNeural,en-IE-ConnorNeural,en-IE-EmilyNeural,en-US-AvaNeural,en-US-AndrewNeural,en-US-EmmaNeural,en-US-BrianNeural,en-KE-AsiliaNeural,en-KE-ChilembaNeural,en-NZ-MitchellNeural,en-NZ-MollyNeural,en-NG-AbeoNeural,en-NG-EzinneNeural,en-PH-JamesNeural,en-PH-RosaNeural,en-SG-LunaNeural,en-SG-WayneNeural,en-ZA-LeahNeural,en-ZA-LukeNeural,en-TZ-ElimuNeural,en-TZ-ImaniNeural,en-GB-HollieNeural,en-GB-OliverNeural,en-US-AnaNeural,en-US-AndrewMultilingualNeural,en-US-AriaNeural,en-US-AvaMultilingualNeural,en-US-BrianMultilingualNeural,en-US-ChristopherNeural,en-US-EmmaMultilingualNeural,en-US-EricNeural,en-US-GuyNeural,en-US-JennyNeural,en-US-MichelleNeural,en-US-RogerNeural,en-US-SteffanNeural,et-EE-AnuNeural,et-EE-KertNeural,fil-PH-AngeloNeural,fil-PH-BlessicaNeural,fi-FI-HarriNeural,fi-FI-NooraNeural,fr-BE-CharlineNeural,fr-BE-GerardNeural,fr-CA-ThierryNeural,fr-CA-AntoineNeural,fr-CA-JeanNeural,fr-CA-SylvieNeural,fr-FR-YvetteNeural,fr-FR-YvesNeural,fr-CH-ArianeNeural,fr-CH-FabriceNeural,gl-ES-RoiNeural,gl-ES-SabelaNeural,ka-GE-EkaNeural,ka-GE-GiorgiNeural,de-AT-IngridNeural,de-AT-JonasNeural,de-DE-TanjaNeural,de-DE-ChristophNeural,de-CH-JanNeural,de-CH-LeniNeural,el-GR-AthinaNeural,el-GR-NestorasNeural,gu-IN-DhwaniNeural,gu-IN-NiranjanNeural,he-IL-AvriNeural,he-IL-HilaNeural,hi-IN-MadhurNeural,hi-IN-SwaraNeural,hu-HU-NoemiNeural,hu-HU-TamasNeural,is-IS-GudrunNeural,is-IS-GunnarNeural,id-ID-ArdiNeural,id-ID-GadisNeural,iu-Latn-CA-SiqiniqNeural,iu-Latn-CA-TaqqiqNeural,iu-Cans-CA-SiqiniqNeural,iu-Cans-CA-TaqqiqNeural,ga-IE-ColmNeural,ga-IE-OrlaNeural,it-IT-DiegoNeural,it-IT-IsabellaNeural,ja-JP-KeitaNeural,ja-JP-NanamiNeural,jv-ID-DimasNeural,jv-ID-SitiNeural,kn-IN-GaganNeural,kn-IN-SapnaNeural,kk-KZ-AigulNeural,kk-KZ-DauletNeural,km-KH-PisethNeural,km-KH-SreymomNeural,ko-KR-HyunsuMultilingualNeural,ko-KR-InJoonNeural,ko-KR-SunHiNeural,lo-LA-ChanthavongNeural,lo-LA-KeomanyNeural,lv-LV-EveritaNeural,lv-LV-NilsNeural,lt-LT-LeonasNeural,lt-LT-OnaNeural,mk-MK-AleksandarNeural,mk-MK-MarijaNeural,ms-MY-OsmanNeural,ms-MY-YasminNeural,ml-IN-MidhunNeural,ml-IN-SobhanaNeural,mt-MT-GraceNeural,mt-MT-JosephNeural,mr-IN-AarohiNeural,mr-IN-ManoharNeural,mn-MN-BataaNeural,mn-MN-YesuiNeural,ne-NP-HemkalaNeural,ne-NP-SagarNeural,nb-NO-FinnNeural,nb-NO-PernilleNeural,ps-AF-GulNawazNeural,ps-AF-LatifaNeural,fa-IR-DilaraNeural,fa-IR-FaridNeural,pl-PL-MarekNeural,pl-PL-ZofiaNeural,pt-BR-FranciscaNeural,pt-BR-AntonioNeural,pt-PT-DuarteNeural,pt-PT-RaquelNeural,ro-RO-AlinaNeural,ro-RO-EmilNeural,ru-RU-DmitryNeural,ru-RU-SvetlanaNeural,sr-RS-NicholasNeural,sr-RS-SophieNeural,si-LK-SameeraNeural,si-LK-ThiliniNeural,sk-SK-LukasNeural,sk-SK-ViktoriaNeural,sl-SI-PetraNeural,sl-SI-RokNeural,so-SO-MuuseNeural,so-SO-UbaxNeural,es-AR-ElenaNeural,es-AR-TomasNeural,es-BO-MarceloNeural,es-BO-SofiaNeural,es-CL-CatalinaNeural,es-CL-LorenzoNeural,es-CO-GonzaloNeural,es-ES-XimenaNeural,es-CO-SalomeNeural,es-CR-JuanNeural,es-CR-MariaNeural,es-CU-BelkysNeural,es-CU-ManuelNeural,es-DO-EmilioNeural,es-DO-RamonaNeural,es-EC-AndreaNeural,es-EC-LuisNeural,es-SV-LorenaNeural,es-SV-RodrigoNeural,es-GQ-JavierNeural,es-GQ-TeresaNeural,es-GT-AndresNeural,es-GT-MartaNeural,es-HN-CarlosNeural,es-HN-KarlaNeural,es-MX-DaliaNeural,es-MX-JorgeNeural,es-NI-FedericoNeural,es-NI-YolandaNeural,es-PA-MargaritaNeural,es-PA-RobertoNeural,es-PY-MarioNeural,es-PY-TaniaNeural,es-PE-AlexNeural,es-PE-CamilaNeural,es-PR-KarinaNeural,es-PR-VictorNeural,es-ES-AlvaroNeural,es-ES-ElviraNeural,es-US-AlonsoNeural,es-US-PalomaNeural,es-UY-MateoNeural,es-UY-ValentinaNeural,es-VE-PaolaNeural,es-VE-SebastianNeural,su-ID-JajangNeural,su-ID-TutiNeural,sw-KE-RafikiNeural,sw-KE-ZuriNeural,sw-TZ-DaudiNeural,sw-TZ-RehemaNeural,sv-SE-MattiasNeural,sv-SE-SofieNeural,ta-IN-PallaviNeural,ta-IN-ValluvarNeural,ta-MY-KaniNeural,ta-MY-SuryaNeural,ta-SG-AnbuNeural,ta-SG-VenbaNeural,ta-LK-KumarNeural,ta-LK-SaranyaNeural,te-IN-MohanNeural,te-IN-ShrutiNeural,th-TH-NiwatNeural,th-TH-PremwadeeNeural,tr-TR-EmelNeural,tr-TR-AhmetNeural,uk-UA-OstapNeural,uk-UA-PolinaNeural,ur-IN-GulNeural,ur-IN-SalmanNeural,ur-PK-AsadNeural,ur-PK-UzmaNeural,uz-UZ-MadinaNeural,uz-UZ-SardorNeural,vi-VN-HoaiMyNeural,vi-VN-NamMinhNeural,cy-GB-AledNeural,cy-GB-NiaNeural,zu-ZA-ThandoNeural,zu-ZA-ThembaNeural"],
			["/tools/cloud-tts?q=&lang=", "string", "string"],
			["/tools/timezone?q=", "string"],
			["/tools/md5?q=", "string"],
			["/tools/mealRecipe?q=", "string"],
			["/tools/holidays?q=&year=", "string", "number"],
		],
		network: [["/tools/dnslookup?url=", "string"]],
		ai: {
			chat: [
				["/tools/chat/history?conversation=&delete=", "string", "enum:true,false"],
				["/tools/chat/deepseek?prompt=&conversation=&reasoning=", "string", "string", "enum:none,minimal,low,medium,high,xhigh,max"],
				["/tools/chat/glm?prompt=&conversation=&reasoning=", "string", "string", "enum:none,minimal,low,medium,high,xhigh"],
				["/tools/chat/zai?prompt=&conversation=", "string", "string"],
				["/tools/chat/haiku?prompt=&conversation=&reasoning=", "string", "string", "enum:none,low"],
				["/tools/chat/gpt?prompt=&conversation=", "string", "string"],
				["/tools/chat/gpt20b?prompt=&conversation=", "string", "string"],
				["/tools/chat/gpt/luna?prompt=&conversation=&reasoning=", "string", "string", "enum:none,low"],
				["/tools/chat/gpt/mini?prompt=&conversation=&reasoning=", "string", "string", "enum:none,low"],
				["/tools/chat/mistral?prompt=&conversation=", "string", "string"],
				["/tools/chat/gemma?prompt=&conversation=", "string", "string"],
				["/tools/chat/granite?prompt=&conversation=", "string", "string"],
				["/tools/chat/inkling?prompt=&conversation=", "string", "string"],
				["/tools/chat/qwen?prompt=&conversation=", "string", "string"],
				["/tools/chat/reddit/ask?prompt=", "string"],
			],
			image_generation: [
				["/tools/ai-image/flux_schnell?prompt=", "string"],
				["/tools/ai-image/flux_klein?prompt=", "string"],
				["/tools/ai-image/flux_dev?prompt=", "string"],
				["/tools/ai-image/lucid_origin?prompt=", "string"],
				["/tools/ai-image/phoenix?prompt=", "string"],
				["/tools/ai-image/gpt?prompt=", "string"],
				["/tools/translateImage?url=&from=&to=", "string", "string", "string"],
				["/tools/translateImage/img?url=&from=&to=", "string", "string", "string"],
			],
		},

		db: [
			["/tools/db/get?q=&hash=", "string", "string"],
			["/tools/db/getAll?q=&hash=", "string", "string"],
			["/tools/db/delete?q=&hash=", "string", "string"],
			["/tools/db/set?name=&value=&hash=", "string", "string", "string"],
		],
	},
	discord_tools: {
		stream: [["/tools/discord/stream?token=&channelId=&messageId=&url=&name=&clone=&onEmbed=&fallbackEmbed=", "string", "number", "number", "url", "string", "boolean", "boolean", "boolean"]],
		tts: [["/tools/discord/tts?token=&channelId=&quality=&q=&file_name=&messageId=&clone=&lang=", "string", "number", "enum:low,high", "string", "string", "number", "boolean", "string"]],
		tiktok: [["/tools/discord/tiktokFeed?token=&channelId=&messageId=", "string", "number", "number"]],
		server: [
			["/tools/discord/modifyServer?token=&guildId=&reason=&guildName=&guildDescription=&guildVerifyLevel=&guildIcon=&guildSplash=&guildBanner=", "string", "number", "string", "string", "string", "number", "url", "url", "url"],
			["/tools/discord/infoServer?token=&guildId=", "string", "number"],
			["/tools/discord/infoApp?token=&botId=", "string", "number"],
			["/tools/discord/infoAutomod?token=&guildId=&ruleId=", "string", "number", "number"],
			["/tools/discord/setAutomod?token=&guildId=&ruleId=&name=&eventType=&triggerType=&enabled=&keywordFilter=&regexPatterns=&presets=&allowList=&mentionTotalLimit=&mentionRaidProtection=&actions=&actionType=&alertChannelId=&timeoutSeconds=&customMessage=&exemptRoles=&exemptChannels=&reason=&payload=", "string", "number", "number", "string", "enum:MESSAGE_SEND,GUILD_MEMBER_JOIN_OR_UPDATE", "enum:KEYWORD,SPAM,KEYWORD_PRESET,MENTION_SPAM,MEMBER_PROFILE", "boolean", "json", "json", "enum_multi:PROFANITY,SEXUAL_CONTENT,SLURS", "string", "number", "boolean", "json", "enum_multi:BLOCK_MESSAGE,SEND_ALERT_MESSAGE,TIMEOUT,BLOCK_MEMBER_INTERACTION", "number", "number", "string", "string", "string", "string", "json"],
			["/tools/discord/deleteAutomod?token=&guildId=&ruleId=&reason=", "string", "number", "number", "string"],
		],
		client: [["/tools/discord/infoClient?token=", "string"]],
		member: [
			["/tools/discord/modifyMemberServer?token=&guildId=&effectStyle=&fontStyle=&colorsStyle=&nickname=&avatar=&banner=&bio=&reason=&reset=", "string", "number", "enum:none,solid,gradient,neon,toon,pop,prism,gummy,glow", "enum:default,bangers,bio_rhyme,cherry_bomb,chicle,compagnon,museo_moderno,neo_castel,pixelify,ribes,sinistre,zilla_slab", "json", "string", "url", "url", "string", "string", "boolean"],
			["/tools/discord/infoMember?token=&userId=&guildId=", "string", "number", "number"],
			["/tools/discord/infoMember/presence?token=&userId=&guildId=", "string", "number", "number"],
			["/tools/discord/listMember?token=&guildId=&limit=&type=&permission=", "string", "number", "number", "enum_multi:user,bot,all,oldest,newest,no_role,has_role,banned", "string"],
			["/tools/discord/listMember/role?token=&guildId=&roleId=&type=&permission=", "string", "number", "number", "enum_multi:user,bot,all,oldest,newest,oldest_position,newest_position", "string"],
			["/tools/discord/listMember/tags?token=&guildId=&type=&limit=&self=", "string", "number", "enum_multi:all,oldest,newest,oldest_guild,newest_guild", "number", "boolean"],
		],
		channel: [
			["/tools/discord/listChannel?token=&guildId=&limit=&type=", "string", "number", "number", "enum_multi:text,voice,category,announcement,announcement_thread,public_thread,private_thread,stage,directory,forum,media,threads,all"],
			["/tools/discord/infoChannel?token=&channelId=&guildId=", "string", "number", "number"],
			["/tools/discord/modifyChannel?token=&channelId=&reason=&name=&type=&position=&topic=&nsfw=&rateLimitPerUser=&bitrate=&userLimit=&parentId=&rtcRegion=&videoQualityMode=&defaultAutoArchiveDuration=&defaultThreadRateLimitPerUser=&defaultSortOrder=&defaultForumLayout=&description=&flags=&spoiler=&icon=&permissionOverwrites=&defaultReactionEmoji=&availableTags=", "string", "number", "string", "string", "enum:text,announcement", "number", "string", "boolean", "number", "number", "number", "string", "string", "number", "number", "number", "number", "number", "string", "number", "boolean", "url", "json", "json", "json"],
			["/tools/discord/modifyAllChannels?token=&guildId=&permission=&mode=&type=&processId=&async=", "string", "number", "string", "enum:deny,allow,reset", "enum:all,text,voice", "string", "boolean"],
		],
		role: [
			["/tools/discord/listRoles?token=&guildId=&limit=&type=&permission=", "string", "number", "number", "enum:all,oldest,newest", "string"],
			["/tools/discord/infoRole?token=&roleId=&guildId=", "string", "number", "number"],
			["/tools/discord/modifyRole?token=&guildId=&roleId=&reason=&name=&color=&permissions=&position=&hoist=&mentionable=&unicodeEmoji=&roleIcon=", "string", "number", "number", "string", "string", "string", "number", "number", "boolean", "boolean", "url", "url"],
			["/tools/discord/createRole?token=&guildId=&reason=&name=&color=&permissions=&hoist=&mentionable=&unicodeEmoji=&roleIcon=", "string", "number", "string", "string", "string", "number", "boolean", "boolean", "url", "url"],
			["/tools/discord/modifyAllRoles?token=&guildId=&roleId=&mode=&type=&processId=&async=", "string", "number", "string", "enum:add,remove", "enum:all,user,bot", "string", "boolean"],
		],
		invite: [
			["/tools/discord/infoInvite?q=&token=&guildId=", "string", "string", "number"],
			["/tools/discord/listInvite?token=&guildId=&limit=&type=&authorId=", "string", "number", "number", "enum_multi:user,bot,all,oldest,newest,temporary,permanent,has_expire", "number"],
		],
		sticker: [
			["/tools/discord/infoSticker?token=&q=", "string", "string"],
			["/tools/discord/deleteSticker?token=&guildId=&stickerId=", "string", "number", "number"],
			["/tools/discord/sticker/create?token=&guildId=&url=&name=&description=&tags=&reason=", "string", "number", "url", "string", "string", "string", "string"],
		],
		webhook: [
			{
				create: [["/tools/discord/webhook/create?token=&channelId=&name=&avatar=", "string", "number", "string", "url"]],
			},
			{
				info: [["/tools/discord/webhook/info?token=&webhookId=&webhookToken=&webhookUrl=", "string", "number", "string", "url"]],
			},
			{
				delete: [["/tools/discord/webhook/delete?token=&webhookId=&webhookToken=&webhookUrl=", "string", "number", "string", "url"]],
			},
			{
				send: [["/tools/discord/webhook/send?webhookId=&webhookToken=&webhookUrl=&content=&username=&avatar=", "number", "string", "url", "string", "string", "url"]],
			},
			{
				list: [["/tools/discord/webhook/list?token=&channelId=", "string", "number"]],
			},
			{
				listGuild: [["/tools/discord/listWebhooks?token=&guildId=&type=", "string", "number", "enum:all,oldest,newest"]],
			},
		],
		message: [
			["/tools/discord/infoMessage?token=&channelId=&messageId=", "string", "number", "number"],
			["/tools/discord/infoMessages?token=&channelId=&sort=&limit=", "string", "number", "enum:asc,desc", "number"],
		],
		voice: [
			["/tools/discord/voice/deafen?token=&guildId=&userId=", "string", "number", "number"],
			["/tools/discord/voice/undeafen?token=&guildId=&userId=", "string", "number", "number"],
			["/tools/discord/voice/mute?token=&guildId=&userId=", "string", "number", "number"],
			["/tools/discord/voice/unmute?token=&guildId=&userId=", "string", "number", "number"],
			["/tools/discord/voice/kick?token=&guildId=&userId=", "string", "number", "number"],
			["/tools/discord/voice/move?token=&guildId=&userId=&toChannelId=", "string", "number", "number", "number"],
			["/tools/discord/voice/muteall?token=&guildId=&channelId=&authorId=", "string", "number", "number", "number"],
			["/tools/discord/voice/unmuteall?token=&guildId=&channelId=&authorId=", "string", "number", "number", "number"],
			["/tools/discord/voice/deafall?token=&guildId=&channelId=&authorId=", "string", "number", "number", "number"],
			["/tools/discord/voice/undeafall?token=&guildId=&channelId=&authorId=", "string", "number", "number", "number"],
			["/tools/discord/voice/kickall?token=&guildId=&channelId=&authorId=", "string", "number", "number", "number"],
			["/tools/discord/voice/moveall?token=&guildId=&channelId=&toChannelId=&authorId=", "string", "number", "number", "number", "number"],
			["/tools/discord/voice/list?token=&guildId=&channelId=", "string", "number", "number"],
			["/tools/discord/voice/setStatus?token=&channelId=&content=", "string", "number", "string"],
		],
	},
	info: [
		["/info/weather?q=", "string"],
		["/info/youtube/video?url=", "url"],
		["/info/youtube/channel?url=&feed=", "url", "boolean"],
		["/info/soundcloud?url=", "url"],
		["/info/spotify?url=", "url"],
		["/info/applemusic?url=", "url"],
		["/info/twitter/tweet?url=", "url"],
		["/info/reddit/subreddit?q=", "string"],
		["/info/reddit/post?url=", "url"],
		["/info/tiktok/video?q=", "string"],
		["/info/tiktok/music?q=", "string"],
		["/info/tenor?url=", "url"],
		["/info/giphy?url=", "url"],
		["/info/klipy?url=", "url"],
		["/info/pinterest?url=", "url"],
		["/info/googleImage/reverse?url=", "url"],
		["/info/googleLens/reverse?url=", "url"],
	],
	download: [
		["/download/tiktok/video?url=&json=", "url", "boolean"],
		["/download/tiktok/photo?url=", "url"],
		["/download/tiktok/music?url=&json=", "url", "boolean"],
		["/download/reddit/video?url=&json=", "url", "boolean"],
		["/download/reddit/photo?url=", "url"],
		["/download/instagram/video?url=&json=", "url", "boolean"],
		["/download/instagram/photo?url=", "url"],
		["/download/threads/video?url=&json=", "url", "boolean"],
		["/download/threads/photo?url=", "url"],
		["/download/twitter/video?url=&json=", "url", "boolean"],
		["/download/twitter/photo?url=", "url"],
		["/download/facebook/video?url=&json=", "url", "boolean"],
		["/download/facebook/photo?url=", "url"],
	],
	music: [
		["/music/connect?token=&voiceId=&guildId=&authorId=&isDeaf=&247=&force=", "string", "number", "number", "number", "boolean", "boolean", "boolean"],
		["/music/disconnect?token=&guildId=", "string", "number"],
		["/music/destroy?token=", "string"],
		["/music/play?token=&q=&platform=&voiceId=&guildId=&authorId=&isDeaf=&247=&fallback=&list=&index=", "string", "string", "enum:youtube,youtubemusic,soundcloud,spotify,applemusic,deezer,tidal", "number", "number", "number", "boolean", "boolean", "boolean", "string", "number"],
		["/music/radio?token=&stationId=&voiceId=&guildId=&authorId=&isDeaf=&247=", "string", "string", "number", "number", "number", "boolean", "boolean"],
		["/music/pause?token=&guildId=", "string", "number"],
		["/music/resume?token=&guildId=", "string", "number"],
		["/music/skip?token=&guildId=&index=", "string", "number", "number"],
		["/music/stop?token=&guildId=", "string", "number"],
		["/music/seek?token=&guildId=&time=", "string", "number", "string"],
		["/music/volume?token=&guildId=&value=", "string", "number", "number"],
		["/music/loop?token=&guildId=&mode=", "string", "number", "enum:off,track,queue,autoplay,toggle,0,1,2,3"],
		["/music/shuffle?token=&guildId=", "string", "number"],
		["/music/remove?token=&guildId=&index=", "string", "number", "number"],
		["/music/clear?token=&guildId=", "string", "number"],
		["/music/jump?token=&guildId=&index=", "string", "number", "number"],
		["/music/move?token=&guildId=&from=&to=", "string", "number", "number", "number"],
		["/music/back?token=&guildId=", "string", "number"],
		["/music/247?token=&guildId=&value=", "string", "number", "boolean"],
		["/music/where?token=&guildId=&authorId=", "string", "number", "number"],
		["/music/nowplaying?token=&guildId=", "string", "number"],
		["/music/nowplaying/lyrics?token=&guildId=", "string", "number"],
		["/music/queue?token=&guildId=&limit=&offset=", "string", "number", "number", "number"],
		["/music/playlists?token=&hash=", "string", "string"],
		["/music/playlist?token=&name=&hash=", "string", "string", "string"],
		["/music/playlist/create?token=&name=&hash=", "string", "string", "string"],
		["/music/playlist/add?token=&name=&q=&platform=&authorId=&hash=", "string", "string", "string", "enum:youtube,youtubemusic,soundcloud,spotify,applemusic,deezer,tidal", "number", "string"],
		["/music/playlist/remove?token=&name=&index=&hash=", "string", "string", "number", "string"],
		["/music/playlist/delete?token=&name=&hash=", "string", "string", "string"],
		["/music/playlist/play?token=&name=&voiceId=&guildId=&authorId=&isDeaf=&replace=&hash=", "string", "string", "number", "number", "number", "boolean", "boolean", "string"],
		["/music/voteSkip?token=&guildId=&userId=", "string", "number", "number"],
		["/music/voteSkip/status?token=&guildId=", "string", "number"],
		["/music/stats?token=", "string"],
		["/music/filter?token=&guildId=&filter=", "string", "number", "enum:nightcore,vaporwave,speed,slow,chipmunk,deep,bassboost,bassboostlow,bassboosthigh,soft,trebleboost,rock,pop,electronic,classical,vocal,vocalonly,fullsound,gaming,8d,karaoke,tremolo,pulse,vibrato,wobble,lowpass,muffled,rotation,spin,distortion,channelmix,mono,wide,surround,left,right,reset"],
		["/music/voiceStatus?token=&guildId=&type=&status=&content=", "string", "number", "enum:trackStart,queueEnd", "boolean", "string"],
		["/music/messageStatus?token=&guildId=&channelId=&type=&status=&content=&send=", "string", "number", "number", "enum:trackStart,queueEnd", "boolean", "json", "boolean"],
	],
};

const { buildId: buildIdConfig, restrictLocal, endpointChallenge, targetDomain, turnstile: turnstileConfig, maintenance: maintenanceConfig } = config;

const turnstileLocalKeys = {
	siteKey: turnstileConfig.localSiteKeyForTest,
	secretKey: turnstileConfig.localSecKeyForTest,
};

function getTurnstileKeys(host: string | undefined): {
	siteKey: string;
	secretKey: string;
} {
	const isLocal = isLocalRequest(host);
	if (isLocal) return turnstileLocalKeys;
	return {
		siteKey: turnstileConfig?.siteKey || "",
		secretKey: process.env.TURNSTILE_SECRET_KEY || "",
	};
}

const app = new Hono({ strict: false });

// Maintenance mode: browsers 302 to /maintenance, API clients get 503 JSON.
if (maintenanceConfig?.enabled) {
	app.use("*", async (c: Context, next: Next) => {
		const pathname = new URL(c.req.url).pathname;
		if (pathname === "/maintenance" || pathname === "/favicon.ico" || pathname === "/robots.txt" || pathname === "/amc/terms" || pathname === "/amc/privacy") {
			await next();
			return;
		}
		if (c.req.header("user-agent")?.startsWith("Mozilla/5.0")) {
			return c.redirect("/maintenance", 302);
		}
		return c.json({ error: maintenanceConfig.apiMessage }, 503);
	});
}

app.use("*", async (c: Context, next: Next) => {
	if (restrictLocal) {
		const host = c.req.header("host");
		const isLocal = isLocalRequest(host);
		const isAllowed = host === targetDomain;

		if (!isAllowed && !isLocal) {
			const isMozilla = c.req.header("user-agent")?.startsWith("Mozilla/5.0");
			if (!isMozilla || c.req.header("Accept") === "application/json") return c.text("Forbidden", 403);
			const url = new URL(c.req.url);
			url.host = targetDomain;
			url.protocol = "https:";
			if (url.pathname === "/") url.pathname = "/playground";

			c.header("Refresh", `0; url=${url.toString()}`);
			return c.body("", 200, { "Content-Type": "application/json" });
		}
	}

	const currentUrl = new URL(c.req.url);
	const currentHost = currentUrl.host;
	const currentHostname = currentUrl.hostname;
	const queries = c.req.query();
	for (const key in queries) {
		const val = queries[key];
		if (val && (val.startsWith("http://") || val.startsWith("https://"))) {
			try {
				const parsed = new URL(val);
				if (parsed.host === currentHost || parsed.hostname === currentHostname || parsed.hostname === targetDomain || parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1" || parsed.hostname === "[::1]") {
					return c.json({ error: "Query not allowed" }, 400);
				}
			} catch {}
		}
	}

	await next();
	if (!c.res.headers.has("Cache-Control")) {
		c.header("Cache-Control", "public, max-age=5, must-revalidate");
	}
});

const starttime = (globalThis as any).__vgjr_starttime || Date.now();

const readText = (rel: string): string => fs.readFileSync(path.join(__dirname, rel), "utf-8");
const honoPackageJson = (() => {
	try {
		return readText("node_modules/hono/package.json");
	} catch {
		return "";
	}
})();
const robots = readText("public/robots.txt");
const favicon = fs.readFileSync(path.join(__dirname, "public/favicon.ico"));
const wfWebp = fs.readFileSync(path.join(__dirname, "public/wf.webp"));
const playgroundTemplateSource = readText("html/playground.html");
const mainJs = readText("html/main.min.js");
const eagleWasmB64 = (() => {
	try {
		return fs.readFileSync(path.join(__dirname, "wasm/challenge-vm.wasm")).toString("base64");
	} catch {
		return "";
	}
})();
const eagleSignBootstrap = `window.__eagleSign=(()=>{let inst=null;return async function(key,msg){try{if(!inst){const bin=atob("${eagleWasmB64}");const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);inst=(await WebAssembly.instantiate(bytes,{})).instance;}const enc=new TextEncoder();const kb=enc.encode(key);const mb=enc.encode(msg);const exp=inst.exports;const kp=exp.alloc(kb.length);new Uint8Array(exp.memory.buffer,kp,kb.length).set(kb);const mp2=exp.alloc(mb.length);new Uint8Array(exp.memory.buffer,mp2,mb.length).set(mb);const op=exp.alloc(64);const w=exp.hsig(kp,kb.length,mp2,mb.length,op,64);if(w!==64)return null;return new TextDecoder().decode(new Uint8Array(exp.memory.buffer,op,64).slice());}catch(e){return null;}}})();`;
const cfJs = eagleSignBootstrap + "\n" + readText("html/cf.js");
const backChallengeTemplateSource = readText("html/backChallenge.html");
const tailwindCss = readText("html/tailwind.generated.css");
const rawCss = readText("html/main.css");
const amcTemplateSource = readText("amc/index.html");
const honoVersion = (() => {
	try {
		return JSON.parse(honoPackageJson).version;
	} catch {
		return "?";
	}
})();

const mainCss = rawCss
	.replace(/\/\*[\s\S]*?\*\//g, "")
	.replace(/\s+/g, " ")
	.replace(/\s*([{}:;,])\s*/g, "$1")
	.trim();

// Generated Tailwind utilities first, then the hand-written playground styles.
const inlineCss = `${tailwindCss}\n${mainCss}`;

const amcTemplate = amcTemplateSource
	.replace(/<!--[\s\S]*?-->/g, "")
	.replace(/\s+/g, " ")
	.replace(/>\s+</g, "><")
	.trim();

const playgroundTemplateBase = playgroundTemplateSource
	.replace(/<!--[\s\S]*?-->/g, "")
	.replace(/\s+/g, " ")
	.replace(/>\s+</g, "><")
	.trim();

const BUILD_ID = buildIdConfig === true ? crypto.randomBytes(7).toString("base64url") : typeof buildIdConfig === "string" ? buildIdConfig : null;
const backChallengeHtml = backChallengeTemplateSource.trim();

function getBackChallengeJwtKey(): string {
	const key = process.env.MD_KEY;
	if (!key) throw new Error("Missing required environment variable: MD_KEY");
	return key;
}

const BACK_CHALLENGE_PREFIXES = ["/logs"];
// const BACK_CHALLENGE_PREFIXES = ["/search", "/profile", "/lyrics", "/tools", "/info", "/download", "/music"];

function generateCanvasParams(): string {
	const text = crypto.randomBytes(4).toString("hex");
	const bg = "#" + crypto.randomBytes(3).toString("hex");
	const fg = "#" + crypto.randomBytes(3).toString("hex");
	const fontSize = 18 + crypto.randomInt(15);
	const json = JSON.stringify([200, 50, text, fontSize, "sans-serif", bg, fg]);
	return Buffer.from(json).toString("base64url");
}

async function createBackChallengeJwt(maxAge: number): Promise<string> {
	const now = Math.floor(Date.now() / 1000);
	return sign(
		{
			sub: "back-challenge",
			iat: now,
			exp: now + maxAge,
			n: crypto.randomBytes(8).toString("base64url"),
		},
		getBackChallengeJwtKey(),
	);
}

const VF_COOKIE = "vf";
const VF_MAX_AGE = 30;
// Consumed vf nonces (`n` claim) with expiry; single-use, replays rejected (406).
const usedVfNonces = new Map<string, number>();
// Interval cleanup for used vf nonces (verifyVfHeader also prunes lazily).
setInterval(() => {
	const nowSec = Math.floor(Date.now() / 1000);
	for (const [seen, exp] of usedVfNonces) {
		if (exp <= nowSec) usedVfNonces.delete(seen);
	}
}, 60_000);

function isVfEligible(c: Context): boolean {
	if (c.req.header("sec-fetch-site") !== "same-origin") return false;
	if (!c.req.header("user-agent")?.startsWith("Mozilla/5.0")) return false;
	// Origin enforced only when present; same-origin GETs often omit it (else legit 406).
	const origin = c.req.header("origin");
	if (origin) {
		const host = (c.req.header("host") || "").toLowerCase();
		const fwdProto = (c.req.header("x-forwarded-proto") || "").split(",")[0].trim().toLowerCase();
		let scheme = fwdProto === "https" || fwdProto === "http" ? fwdProto : "";
		if (!scheme) {
			try {
				scheme = new URL(c.req.url).protocol.replace(":", "").toLowerCase();
			} catch {
				return false;
			}
		}
		if (!host || !scheme) return false;
		if (origin.toLowerCase() !== `${scheme}://${host}`) return false;
	}
	return true;
}

async function createVfTokenResponse(c: Context) {
	const now = Math.floor(Date.now() / 1000);
	const token = await sign(
		{
			sub: "vf",
			iat: now,
			exp: now + VF_MAX_AGE,
			n: crypto.randomBytes(8).toString("base64url"),
		},
		getBackChallengeJwtKey(),
	);
	c.header("Set-Cookie", `${VF_COOKIE}=${token}; Path=/; Max-Age=${VF_MAX_AGE}; SameSite=Lax`);
	c.header("Cache-Control", "no-store, no-transform");
	return c.json({ ok: true });
}

async function verifyVfHeader(c: Context): Promise<boolean> {
	try {
		const token = c.req.header("x-sf-e");
		if (!token) return false;
		const payload: any = await verify(token, getBackChallengeJwtKey(), "HS256");
		if (payload?.sub !== "vf") return false;
		// Single-use vf guard: replays (same `n`) rejected, mint a fresh token.
		const n = payload?.n;
		if (typeof n !== "string" || !n) return false;
		const nowSec = Math.floor(Date.now() / 1000);
		for (const [seen, exp] of usedVfNonces) {
			if (exp <= nowSec) usedVfNonces.delete(seen);
		}
		if (usedVfNonces.has(n)) return false;
		usedVfNonces.set(n, Number(payload?.exp) || nowSec + VF_MAX_AGE);
		return true;
	} catch {
		return false;
	}
}

function encodeBackChallengePayload(payload: Uint8Array, userAgent: string, jwtToken: string): string {
	const userAgentKey = new Bun.CryptoHasher("sha512").update(userAgent).digest();
	const jwtKey = new Bun.CryptoHasher("sha512").update(jwtToken).digest();
	const result = Buffer.alloc(payload.length);
	for (let i = 0; i < payload.length; i++) {
		result[i] = payload[i] ^ userAgentKey[i % userAgentKey.length] ^ jwtKey[i % jwtKey.length];
	}
	return result.toString("base64");
}

function stringToNumeric(str: string): string {
	const bytes = Buffer.from(str, "utf8");
	let big = 0n;
	for (const byte of bytes) {
		big = (big << 8n) + BigInt(byte);
	}
	return big.toString();
}

async function getBackChallengeHtml(challengeValue: string, url: URL, userAgent: string): Promise<Buffer> {
	const randomMaxAge = Math.floor(Math.random() * (30 - 10 + 1)) + 10;
	const randomDifficulty = Math.floor(Math.random() * (12 - 10 + 1)) + 10;

	const valueArray = (challengeValue.match(/.{2}/g) || []).map((chunk) => btoa("\u0000" + chunk));
	const numericStr = stringToNumeric(JSON.stringify(valueArray));
	const gzipBuffer = Bun.gzipSync(Buffer.from(numericStr));
	const jwtToken = await createBackChallengeJwt(randomMaxAge);
	const encodedPayload = encodeBackChallengePayload(gzipBuffer, userAgent, jwtToken);
	const canvasParams = generateCanvasParams();

	const usedFn = new Set<string>();
	const reservedFn = new Set(["do", "if", "in", "as", "ca", "ch", "e", "l", "f", "a", "k", "q", "r", "v", "u", "y", "w", "z", "g", "h", "o", "n", "m", "c", "x", "d", "j", "p", "s"]);
	const randFn = () => {
		const cs = "abcdefghijklmnopqrstuvwxyz";
		let n: string;
		do {
			n = cs[crypto.randomInt(26)] + cs[crypto.randomInt(26)];
		} while (usedFn.has(n) || reservedFn.has(n));
		usedFn.add(n);
		return n;
	};
	const pairs = [
		{ k: "m", f: randFn(), v: String(randomMaxAge) },
		{ k: "c", f: randFn(), v: JSON.stringify(BACK_CHALLENGE_COOKIE) },
		{ k: "x", f: randFn(), v: JSON.stringify(stringToNumeric(canvasParams)) },
		{ k: "d", f: randFn(), v: String(randomDifficulty) },
		{ k: "j", f: randFn(), v: JSON.stringify(jwtToken) },
		{ k: "p", f: randFn(), v: JSON.stringify(encodedPayload) },
		{ k: "s", f: randFn(), v: url.protocol === "https:" ? "true" : "false" },
	];
	for (let i = pairs.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[pairs[i], pairs[j]] = [pairs[j], pairs[i]];
	}

	const destructuringString = pairs.map(({ f, v }) => `function ${f}(){return ${v}}`).join("") + `const[${pairs.map(({ k }) => k).join(",")}]=[${pairs.map(({ f }) => `${f}()`).join(",")}]`;
	const template = backChallengeHtml.replace("{{BACK_CHALLENGE_DESTRUCTURING}}", destructuringString);
	return Buffer.from(template);
}

function isBackChallengePath(pathname: string): boolean {
	let pathToCheck = pathname;
	if (BUILD_ID && pathToCheck.startsWith(`/${BUILD_ID}/`)) {
		pathToCheck = pathToCheck.slice(BUILD_ID.length + 1);
	}

	return BACK_CHALLENGE_PREFIXES.some((prefix) => pathToCheck === prefix || pathToCheck === prefix + "/");
}

function isBrowserBackChallengeRequest(c: Context): boolean {
	const userAgent = c.req.header("user-agent") || "";
	const fetchMode = c.req.header("sec-fetch-mode");

	return c.req.method === "GET" && userAgent.startsWith("Mozilla/5.0") && !userAgent.includes("Discordbot") && fetchMode !== "same-origin" && fetchMode === "navigate";
}

function hostHeaderName(host: string | undefined): string {
	if (!host) return "";
	try {
		host = decodeURIComponent(host);
	} catch {}
	if (host.startsWith("[")) {
		const end = host.indexOf("]");
		if (end !== -1) return host.slice(0, end + 1).toLowerCase();
	}
	return host.split(":")[0].toLowerCase();
}

export function isLocalRequest(host: string | undefined): boolean {
	const h = hostHeaderName(host);
	return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h.startsWith("192.168.") || h.startsWith("10.") || h.startsWith("172.");
}

// `wafChallenge` is either a boolean (legacy) or { enabled, restrictLocal }.
// When restrictLocal is true, localhost/private hosts skip the WAF challenge entirely.
export function isWafChallengeActive(host: string | undefined): boolean {
	const cfg: any = config.wafChallenge;
	const enabled = typeof cfg === "boolean" ? cfg : !!cfg?.enabled;
	if (!enabled) return false;
	if (cfg?.restrictLocal && isLocalRequest(host)) return false;
	return true;
}

app.use("*", async (c: Context, next: Next) => {
	if (c.req.path.startsWith("/amc")) {
		await next();
		return;
	}
	return cors({
		origin: (origin) => origin,
		exposeHeaders: ["X-Route"],
		allowMethods: ["GET", "OPTIONS"],
		allowHeaders: ["*"],
	})(c, next);
});

if (BUILD_ID) {
	const apiPrefixes = ["search", "lyrics", "tools", "info", "music"];
	const excludedPaths = ["favicon.ico", "robots.txt", "playground", "terms", "privacy"];

	app.use("*", async (c: Context, next: Next) => {
		const url = new URL(c.req.url);
		const pathname = url.pathname;
		const pathParts = pathname.split("/").filter(Boolean);

		if (pathParts.length >= 1) {
			const firstSegment = pathParts[0];

			if (excludedPaths.includes(firstSegment)) {
				await next();
				return;
			}

			if (apiPrefixes.includes(firstSegment)) {
				await next();
				return;
			}

			if (firstSegment !== BUILD_ID) {
				return c.json({ error: "Signature mismatch" }, 403);
			}
		}

		await next();
	});
}

app.use("*", async (c: Context, next: Next) => {
	const url = new URL(c.req.url);

	if (!isBackChallengePath(url.pathname) || !endpointChallenge) {
		await next();
		return;
	}

	const challengeValue = getBackChallengeValue(c);
	const cookieValue = getCookie(c, BACK_CHALLENGE_COOKIE);
	const isValid = cookieChallengeIsValid(c, cookieValue);
	if (isValid || !isBrowserBackChallengeRequest(c)) {
		await next();
		return;
	}

	const htmlBuffer = await getBackChallengeHtml(challengeValue, url, c.req.header("user-agent") || "");

	c.header("Content-Type", "text/html");
	c.header("Cache-Control", "public, no-store, max-age=0, no-transform");
	c.header("X-Message", "Verifying your browser first before processing");
	c.status(307);
	return c.body(new Uint8Array(htmlBuffer));
});

app.get("/favicon.ico", (c: Context) => {
	c.header("Cache-Control", "public, max-age=3600, stale-while-revalidate=3600");
	c.header("Content-Type", "image/x-icon");
	return c.body(favicon);
});

app.get("/robots.txt", (c: Context) => {
	c.header("Cache-Control", "public, max-age=3600, stale-while-revalidate=3600");
	return c.text(robots, 200);
});

app.get("/wf.webp", (c: Context) => {
	c.header("Cache-Control", "public, max-age=86400, stale-while-revalidate=3600");
	c.header("Content-Type", "image/webp");
	return c.body(wfWebp);
});

function escapeMaintenanceHtml(s: string): string {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

if (maintenanceConfig?.enabled) {
	app.get("/maintenance", (c: Context) => {
		if (!c.req.header("user-agent")?.startsWith("Mozilla/5.0")) {
			return c.json({ error: maintenanceConfig.apiMessage }, 503);
		}
		c.header("Content-Type", "text/html");
		c.header("Cache-Control", "public, no-store, max-age=0, no-transform");
		const pageMessage = escapeMaintenanceHtml(maintenanceConfig.pageMessage ?? "");
		return c.body(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#111;color:#eee"><p style="max-width:520px;text-align:center;line-height:1.6">${pageMessage}</p></body></html>`);
	});
}

app.get("/logs", async (c: Context) => {
	c.header("Cache-Control", "public, max-age=0, no-transform, must-revalidate");
	c.header("Content-Type", "text/plain");
	c.header("Refresh", "3");

	return stream(c, async (s) => {
		await s.write(""); // Initial flush

		const timezone = c.req.header("cf-timezone") || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
		let resolvedTimezone = timezone;
		try {
			new Intl.DateTimeFormat("en-US", { timeZone: resolvedTimezone }).format(new Date());
		} catch {
			resolvedTimezone = "UTC";
		}

		const requested = getLastRequestedLogs().map((entry) => [
			new Date(entry[0] * 1000).toLocaleString("en-US", {
				timeZone: resolvedTimezone,
			}),
			...entry.slice(1),
		]);

		const ipHash = crypto
			.createHash("md5")
			.update(c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || "")
			.digest("hex")
			.slice(0, 8);

		await s.write(JSON.stringify([[resolvedTimezone, ipHash], 3000, 100, requested], null, 1));
	});
});

function setPlaygroundAssetCache(c: Context) {
	c.header("Cache-Control", "no-transform, no-cache, must-revalidate");
}

const CHALLENGE_ROUTES = ["/playground", "/terms", "/privacy"];

app.on(["GET"], CHALLENGE_ROUTES, async (c: Context) => {
	const vsRes = await applyVsChallenge(c);
	if (vsRes) return vsRes;
	c.header("Content-Type", "text/html");
	c.header("Content-Encoding", "gzip");
	c.header("Content-Security-Policy", "frame-ancestors 'self'");
	setPlaygroundAssetCache(c);
	const host = (c.req.header("host") || "").toLowerCase();
	const fwdProto = (c.req.header("x-forwarded-proto") || "").split(",")[0].trim();
	const pageProto = fwdProto || (c.req.url.startsWith("https:") ? "https" : "http");
	const apiBaseUrl = pageProto === "https" ? `https://${host}` : `http://${host}`;
	const tsKeys = getTurnstileKeys(host);
	const stateJs = `window.API_BASE_URL = "${apiBaseUrl}";\nwindow.TURNSTILE_SITE_KEY = ${JSON.stringify(tsKeys.siteKey)}`;
	const finalJs = mainJs.replace("{{SSR_STATE}}", stateJs);
	const rendered = playgroundTemplateBase.replace("{{INLINE_CSS}}", inlineCss).replace("{{INLINE_CF}}", cfJs).replace("{{INLINE_JS}}", finalJs).replace(/\r?\n/g, " ");

	return stream(c, async (s) => {
		await s.write("");
		await s.write(Bun.gzipSync(rendered));
	});
});

["/amc/terms", "/amc/privacy"].forEach((route) => {
	app.get(route, (c: Context) => {
		c.header("Content-Type", "text/html");
		c.header("Content-Encoding", "gzip");
		c.header("Cache-Control", "public, max-age=86400, must-revalidate");

		return stream(c, async (s) => {
			await s.write(""); // Initial flush

			await s.write(Bun.gzipSync(amcTemplate));
		});
	});
});

app.get("/", async (c: Context) => {
	c.header("Cache-Control", "public, no-store, no-transform");
	// Private hosts skip the vf gate (no sec-fetch-site would 406 ?vf/?json); public hosts checked.
	const isPrivateHost = isLocalRequest(c.req.header("host"));
	if (c.req.query("vf") !== undefined) {
		if (!isPrivateHost && !isVfEligible(c)) {
			return c.body(null, 406);
		}
		return createVfTokenResponse(c);
	}
	if (c.req.query("vs") !== undefined) {
		if (!isWafChallengeActive(c.req.header("host"))) return c.json({ ok: true });
		try {
			const payload: any = await verify(c.req.query("vs") ?? "", getBackChallengeJwtKey(), "HS256");
			const ua = c.req.header("user-agent") ?? "";
			if (payload?.sub !== "vs-challenge" || payload?.ua !== ua) return c.body(null, 403);
			const cookie = await signVsCookie(ua, getVsTlsFingerprint(c));
			c.header("Set-Cookie", `${VS_COOKIE}=${cookie}; Path=/; SameSite=Lax; Max-Age=${VS_COOKIE_MAX_AGE}`);
			c.header("Cache-Control", "no-store, no-transform");
			return c.json({ ok: true });
		} catch {
			return c.body(null, 403);
		}
	}
	if (c.req.query("json") !== undefined) {
		if (!isPrivateHost && !(await verifyVfHeader(c))) {
			return c.body(null, 406);
		}
		c.header("Content-Type", "application/json");

		const uptime = String(Math.floor(starttime / 1000));
		const os_uptime = String(Math.floor(Date.now() / 1000) - Math.floor(os.uptime()));

		const cpuUsage = os.loadavg()[0] / os.cpus().length;
		const cpu = `${(cpuUsage * 100).toFixed(1)}%`;
		const usedRam = Math.round((os.totalmem() - os.freemem()) / (1024 * 1024));
		const totalRam = Math.round(os.totalmem() / (1024 * 1024));
		const ram = `${usedRam.toLocaleString()}MB / ${totalRam.toLocaleString()}MB`;

		const listapi = [
			{
				stats: {
					cpu: cpu,
					ram: ram,
					restart_count: String((globalThis as any).__vgjr_refresh_count || 0),
					last_restart: String((globalThis as any).__vgjr_last_reload || 0),
				},
				uptime: uptime,
				os_uptime: os_uptime,
				service: `Hono v${honoVersion}`,
				runtime: "Bun v" + (Bun as any).version,
			},
			{
				_build: [autoGenBuildPara, autoGenBuild],
			},
			{ routes: API_ROUTES },
		];

		return c.body(JSON.stringify(listapi));
	}

	c.status(302);
	c.header("Location", "/playground");
	return c.body(null);
});

const routeBase = BUILD_ID ? `/${BUILD_ID}` : "";
const apiPrefixesRoute = ["/search", "/lyrics", "/tools", "/info", "/profile", "/music", "/suggest"];

// Radio proxy: fetch streams for Lavalink to handle non-compliant responses.
import { radioStreamUrls } from "./functions/radioProxy.js";

app.get("/a/g/:ipHash/img/:file", async (c) => {
	const file = c.req.param("file");
	const match = /^([a-f0-9]{16})\.(png|webp|jpe?g)$/i.exec(file || "");
	if (!match) return c.body(null, 404);

	const ip = c.req.header("cf-connecting-ip") || c.req.header("x-real-ip") || c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "";
	if (c.req.param("ipHash") !== getIpHash(ip)) return c.body(null, 404);

	const entry = getProxyImage(match[1]);
	if (!entry || !entry.image || entry.image.length === 0) {
		return c.body(null, 404);
	}

	return await blobDispatch(c, entry.image, { "content-type": entry.mime }, { verifySfL: false, logPath: entry.sourcePath });
});

app.get("/radio-proxy/:guildId", async (c) => {
	// Only allow localhost (Lavalink runs on the same machine)
	const host = c.req.header("host");
	if (!isLocalRequest(host)) {
		return c.json({ error: "Forbidden" }, 403);
	}

	const guildId = c.req.param("guildId");
	const key = guildId;
	const targetUrl = radioStreamUrls.get(key);

	if (!targetUrl) {
		return c.json({ error: "No active radio stream for this guild" }, 404);
	}

	const abort = new AbortController();

	c.req.raw.signal?.addEventListener("abort", () => abort.abort());

	let res: Response;
	try {
		res = await fetch(targetUrl, {
			headers: commonHeaders,
			signal: abort.signal,
		});
	} catch (err: any) {
		if (abort.signal.aborted) return new Response(null, { status: 499 });
		return c.json({ error: `Failed to fetch stream: ${err?.message}` }, 502);
	}

	if (!res.ok || !res.body) {
		try {
			await res.body?.cancel();
		} catch {}
		return c.json({ error: `Upstream returned ${res.status}` }, 502);
	}

	const contentType = res.headers.get("content-type") || "audio/mpeg";

	return new Response(res.body, {
		status: res.status,
		headers: {
			"Content-Type": contentType,
			"Cache-Control": "no-cache, no-store",
			"Transfer-Encoding": "chunked",
		},
	});
});

if (!skipRouteLoad) {
	for (const name of Object.keys(domainLoaders) as DomainName[]) {
		app.all(`${routeBase}/${name}/*`, async (c: Context) => {
			warmState.__vgjr_used_domains.add(name);
			const sub = await loadDomain(name);
			return sub.fetch(c.req.raw);
		});
	}

	if (!warmState.__vgjr_skip_warmup) {
		const usedDomains = warmState.__vgjr_used_domains as Set<string>;
		if (usedDomains.size === 0) {
			usedDomains.add("tools");
			usedDomains.add("search");
		}
		const warmGeneration = (warmState.__vgjr_warm_generation = (warmState.__vgjr_warm_generation || 0) + 1);
		setTimeout(async () => {
			for (const name of usedDomains) {
				if (warmState.__vgjr_warm_generation !== warmGeneration) return;
				if (!(name in domainLoaders)) continue;
				await loadDomain(name as DomainName).catch(() => {});
			}
		}, 0);
	}
}

if (BUILD_ID) {
	app.use("*", async (c: Context, next: Next) => {
		const url = new URL(c.req.url);
		const pathname = url.pathname;

		if (apiPrefixesRoute.some((prefix) => pathname.startsWith(prefix))) {
			const redirectUrl = new URL(c.req.url);
			redirectUrl.pathname = `/${BUILD_ID}${pathname}`;
			return c.redirect(redirectUrl.toString(), 302);
		}

		await next();
	});
}

app.use("*", async (c: Context) => {
	c.header("Cache-Control", "public, max-age=3600, stale-while-revalidate=3600");
	return c.body(null, 404);
});

export default app;
