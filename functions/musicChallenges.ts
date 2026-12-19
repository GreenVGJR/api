import crypto from "crypto";

function getMdKey(): string {
	const key = process.env.MD_KEY;
	if (!key) throw new Error("Missing required environment variable: MD_KEY");
	return key;
}

const CHALLENGE_MAGIC = Buffer.from([0xf3, 0xc2, 0xd0, 0xd9]);
const CHALLENGE_EXPIRY = 1 * 60 * 60 * 1000;
const DEFAULT_DIFFICULTY = 12;

export function ipToNumber(ip: string): number | string {
	if (ip.includes(":")) return ip;
	const octets = ip.split(".");
	if (octets.length !== 4) return ip;
	return octets.reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0;
}

function hashInput(input: string): string {
	return new Bun.CryptoHasher("sha256").update(input).digest("base64url");
}

function md5(input: string): string {
	return new Bun.CryptoHasher("md5").update(input).digest("hex");
}

function formatChallengeHash(hash: string): string {
	let numbers = "";
	let letters = "";
	for (const char of hash.toLowerCase()) {
		if (char >= "0" && char <= "9") numbers += char;
		else if (char >= "a" && char <= "f") letters += char;
	}
	return numbers + letters;
}

export function verifyChallengeHash(solution: string | undefined | null, challengeHash: string | undefined | null): boolean {
	if (!solution || !challengeHash) return false;

	const normalizedHash = challengeHash.trim().toLowerCase();
	if (!/^[a-f0-9]{32}$/.test(normalizedHash)) return false;

	const expectedHash = formatChallengeHash(md5(solution));
	return crypto.timingSafeEqual(Buffer.from(expectedHash), Buffer.from(normalizedHash));
}

// X-Mc-Token is base64url (no padding, 22 chars) of last 16 gzip bytes (RFC 1952) of x-challenge-codes.
// Compressed bytes differ across gzip implementations (e.g. browser zlib vs Bun 1.5's Rust encoder),
// so verify the deterministic 8-byte gzip trailer (CRC32 + ISIZE) instead of recompressing.
function gzipTrailerForCodes(codes: string): Buffer {
	const bytes = Buffer.from(codes, "utf8");
	const trailer = Buffer.allocUnsafe(8);
	trailer.writeUInt32LE(Bun.hash.crc32(bytes) >>> 0, 0);
	trailer.writeUInt32LE(bytes.length >>> 0, 4);
	return trailer;
}

export function mcTokenForCodes(codes: string | undefined | null): string | null {
	if (!codes) return null;
	try {
		const gz = Bun.gzipSync(Buffer.from(codes, "utf8"));
		if (gz.length < 16) return null;
		return Buffer.from(gz.subarray(gz.length - 16)).toString("base64url");
	} catch {
		return null;
	}
}

export function verifyMcToken(codes: string | undefined | null, mcToken: string | undefined | null): boolean {
	if (!codes || !mcToken) return false;
	// NOTE: base64url is case-sensitive — never lowercase the candidate.
	const got = mcToken.trim();
	if (!/^[A-Za-z0-9_-]{22}$/.test(got)) return false;
	let decoded: Buffer;
	try {
		decoded = Buffer.from(got, "base64url");
	} catch {
		return false;
	}
	if (decoded.length !== 16) return false;
	return crypto.timingSafeEqual(decoded.subarray(8), gzipTrailerForCodes(codes));
}

function encryptPayload(data: object, key: string): string {
	const cipherKey = new Bun.CryptoHasher("sha256").update(key).digest();
	const iv = crypto.randomBytes(12);
	const cipher = crypto.createCipheriv("aes-256-gcm", cipherKey, iv);
	const encrypted = Buffer.concat([cipher.update(JSON.stringify(data), "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return Buffer.concat([iv, encrypted, tag]).toString("base64url");
}

function decryptPayload(payload: string, key: string): object | null {
	try {
		const cipherKey = new Bun.CryptoHasher("sha256").update(key).digest();
		const raw = Buffer.from(payload, "base64url");
		if (raw.length < 28) return null;
		const iv = raw.subarray(0, 12);
		const tag = raw.subarray(raw.length - 16);
		const encrypted = raw.subarray(12, raw.length - 16);
		const decipher = crypto.createDecipheriv("aes-256-gcm", cipherKey, iv);
		decipher.setAuthTag(tag);
		const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
		return JSON.parse(decrypted.toString("utf8"));
	} catch {
		return null;
	}
}

export function generateChallenge(ip: string | number): {
	challenge: string;
	difficulty: number;
} {
	const formattedIp = String(typeof ip === "number" ? ip : ipToNumber(ip));
	const ipHash = hashInput(formattedIp);
	const timestamp = Date.now();
	const salt = crypto.randomBytes(8);

	const challengePayload = Buffer.concat([CHALLENGE_MAGIC, salt, Buffer.from(timestamp.toString(16).padStart(16, "0"), "hex")]);

	const encrypted = encryptPayload(
		{
			ip: ipHash,
			time: timestamp,
		},
		getMdKey(),
	);

	return {
		challenge: challengePayload.toString("base64url") + "." + encrypted,
		difficulty: DEFAULT_DIFFICULTY,
	};
}

// Generic AES-256-GCM helpers using the same key as the music challenge.
export function zzqfSeal(data: object): string {
	return encryptPayload(data, getMdKey());
}

export function zzqfUnseal(payload: string): object | null {
	return decryptPayload(payload, getMdKey());
}

export function verifyChallenge(solution: string | undefined | null, ip: string | number): boolean {
	if (!solution) return false;

	const formattedIp = String(typeof ip === "number" ? ip : ipToNumber(ip));
	const ipHash = hashInput(formattedIp);

	let payload: any;
	let solutionStr: string;
	try {
		let base64 = solution.replace(/-/g, "+").replace(/_/g, "/");
		while (base64.length % 4) base64 += "=";
		solutionStr = atob(base64);
	} catch {
		return false;
	}

	try {
		const parts = solutionStr.split(".");
		if (parts.length !== 3) return false;

		const [challengeB64, encrypted, nonceStr] = parts;
		const nonce = parseInt(nonceStr, 10);
		if (isNaN(nonce) || nonce < 0) return false;

		const challengeBytes = Buffer.from(challengeB64, "base64url");
		if (challengeBytes.length < 20) return false;

		const magic = challengeBytes.subarray(0, 4);
		if (!magic.equals(CHALLENGE_MAGIC)) return false;

		const hashInputStr = challengeB64 + nonceStr;
		const hash = new Bun.CryptoHasher("sha512").update(hashInputStr).digest();

		let zeroBits = 0;
		for (const byte of hash) {
			if (byte === 0) {
				zeroBits += 8;
			} else {
				let b = byte;
				while ((b & 0x80) === 0) {
					zeroBits++;
					b <<= 1;
				}
				break;
			}
		}
		if (zeroBits < DEFAULT_DIFFICULTY) return false;

		payload = decryptPayload(encrypted, getMdKey());
		if (!payload) return false;
	} catch {
		return false;
	}

	if (payload.ip !== ipHash) return false;

	const timeNum = payload.time;
	if (typeof timeNum !== "number" || isNaN(timeNum)) return false;
	if (Date.now() - timeNum > CHALLENGE_EXPIRY) return false;

	return true;
}
