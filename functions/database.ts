import { Database } from "bun:sqlite";
import path from "path";
import fs from "fs";
import crypto from "crypto";

const dbPath = path.join(process.cwd(), "database", "database.sqlite");

const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) {
	fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
const DB_KEY = process.env.DB_KEY;
const CHAT_CONVERSATION_TTL_MS = 7 * 24 * 3600 * 1000;

function checkKey(): boolean {
	return !!DB_KEY && DB_KEY.length > 0;
}

function encryptStrict(text: string): string {
	const key = crypto
		.createHash("sha256")
		.update(DB_KEY as string)
		.digest();
	const iv = crypto.randomBytes(12);
	const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
	const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
	const tag = cipher.getAuthTag();
	return Buffer.concat([iv, encrypted, tag]).toString("base64url");
}

function encrypt(text: string): string {
	try {
		return encryptStrict(text);
	} catch {
		return text;
	}
}

function decryptStrict(payload: string): string {
	const data = Buffer.from(payload, "base64url");
	if (data.length < 28) throw new Error("Invalid encrypted payload");
	const key = crypto
		.createHash("sha256")
		.update(DB_KEY as string)
		.digest();
	const iv = data.subarray(0, 12);
	const tag = data.subarray(data.length - 16);
	const encrypted = data.subarray(12, data.length - 16);
	const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
	decipher.setAuthTag(tag);
	return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

function decrypt(payload: string): string {
	try {
		return decryptStrict(payload);
	} catch {
		return payload;
	}
}

db.run(`
    CREATE TABLE IF NOT EXISTS apidataobjects (
        name TEXT,
        value TEXT,
        hash TEXT,
        PRIMARY KEY (name, hash)
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS chat_conversations (
        id TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
    )
`);

db.run(`
    CREATE TABLE IF NOT EXISTS music_playlists (
        token TEXT NOT NULL,
        hash TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL,
        tracks TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (token, hash, name)
    )
`);

// Migrate pre-hash tables: recreate with hash in the PK, legacy rows land in the '' bucket.
const musicPlaylistCols = db.query("PRAGMA table_info(music_playlists)").all() as Array<{ name: string }>;
if (!musicPlaylistCols.some((c) => c.name === "hash")) {
	db.run(`
        CREATE TABLE IF NOT EXISTS music_playlists_new (
            token TEXT NOT NULL,
            hash TEXT NOT NULL DEFAULT '',
            name TEXT NOT NULL,
            tracks TEXT NOT NULL,
            updated_at INTEGER NOT NULL,
            PRIMARY KEY (token, hash, name)
        )
    `);
	db.run("INSERT OR IGNORE INTO music_playlists_new (token, hash, name, tracks, updated_at) SELECT token, '', name, tracks, updated_at FROM music_playlists");
	db.run("DROP TABLE music_playlists");
	db.run("ALTER TABLE music_playlists_new RENAME TO music_playlists");
}

db.prepare("DELETE FROM chat_conversations WHERE updated_at < ?").run(Date.now() - CHAT_CONVERSATION_TTL_MS);

let chatConversationWrites = 0;

type ChatConversationRow = { value: string; updatedAt: number };
type DatabaseError = { error: string };

export const chatConversations = {
	ready(): boolean {
		return checkKey();
	},
	get(id: string): ChatConversationRow | DatabaseError | { expired: true } | null {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		const row = db.prepare("SELECT value, updated_at FROM chat_conversations WHERE id = ?").get(id) as {
			value: string;
			updated_at: number;
		} | null;
		if (!row) return null;
		if (row.updated_at < Date.now() - CHAT_CONVERSATION_TTL_MS) {
			// Keep the row so callers can tell expired apart from never-issued; sweeps purge it later.
			return { expired: true };
		}
		try {
			return { value: decryptStrict(row.value), updatedAt: row.updated_at };
		} catch {
			return { error: "Failed to decrypt conversation" };
		}
	},
	set(id: string, value: string): { success: true; updatedAt: number } | DatabaseError {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		if (value.length > 65536) {
			return { error: "Value exceeds limit of 64k characters" };
		}
		let encryptedValue: string;
		try {
			encryptedValue = encryptStrict(value);
		} catch {
			return { error: "Failed to encrypt conversation" };
		}
		const now = Date.now();
		db.prepare("INSERT OR REPLACE INTO chat_conversations (id, value, updated_at) VALUES (?, ?, ?)").run(id, encryptedValue, now);
		chatConversationWrites++;
		if (chatConversationWrites % 200 === 0) {
			db.prepare("DELETE FROM chat_conversations WHERE updated_at < ?").run(Date.now() - CHAT_CONVERSATION_TTL_MS);
		}
		return { success: true, updatedAt: now };
	},
	delete(id: string): { success: boolean } | DatabaseError {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		const info = db.prepare("DELETE FROM chat_conversations WHERE id = ?").run(id);
		return { success: info.changes > 0 };
	},
};

export interface MusicPlaylistEntry {
	query: string;
	platform?: string;
	url: string;
	title?: string;
	author?: string;
	durationMs?: number;
	thumbnail?: string;
}

type MusicPlaylistRow = { hash: string; name: string; tracks: string; updated_at: number };

const parsePlaylistTracks = (raw: string): MusicPlaylistEntry[] => {
	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
};

const playlistInfo = (row: MusicPlaylistRow) => {
	const tracks = parsePlaylistTracks(row.tracks);
	return {
		name: row.name,
		hash: row.hash,
		trackCount: tracks.length,
		totalDurationMs: tracks.reduce((acc, t) => acc + (Number(t.durationMs) || 0), 0),
		updatedAt: row.updated_at,
	};
};

export const musicPlaylists = {
	list(token: string, hash: string = "") {
		const rows = db.prepare("SELECT hash, name, tracks, updated_at FROM music_playlists WHERE token = ? AND hash = ? ORDER BY updated_at DESC").all(token, hash) as MusicPlaylistRow[];
		return rows.map(playlistInfo);
	},
	get(token: string, hash: string, name: string): { name: string; hash: string; tracks: MusicPlaylistEntry[]; updatedAt: number } | null {
		const row = db.prepare("SELECT hash, name, tracks, updated_at FROM music_playlists WHERE token = ? AND hash = ? AND name = ?").get(token, hash, name) as MusicPlaylistRow | null;
		if (!row) return null;
		return { name: row.name, hash: row.hash, tracks: parsePlaylistTracks(row.tracks), updatedAt: row.updated_at };
	},
	create(token: string, hash: string, name: string): boolean {
		const now = Date.now();
		const info = db.prepare("INSERT OR IGNORE INTO music_playlists (token, hash, name, tracks, updated_at) VALUES (?, ?, ?, ?, ?)").run(token, hash, name, "[]", now);
		return info.changes > 0;
	},
	add(token: string, hash: string, name: string, entries: MusicPlaylistEntry[]): number {
		const existing = musicPlaylists.get(token, hash, name);
		const tracks = [...(existing?.tracks ?? []), ...entries];
		const now = Date.now();
		db.prepare("INSERT OR REPLACE INTO music_playlists (token, hash, name, tracks, updated_at) VALUES (?, ?, ?, ?, ?)").run(token, hash, name, JSON.stringify(tracks), now);
		return tracks.length;
	},
	removeAt(token: string, hash: string, name: string, index: number): MusicPlaylistEntry | null {
		const existing = musicPlaylists.get(token, hash, name);
		if (!existing || index < 0 || index >= existing.tracks.length) return null;
		const [removed] = existing.tracks.splice(index, 1);
		db.prepare("UPDATE music_playlists SET tracks = ?, updated_at = ? WHERE token = ? AND hash = ? AND name = ?").run(JSON.stringify(existing.tracks), Date.now(), token, hash, name);
		return removed ?? null;
	},
	delete(token: string, hash: string, name: string): boolean {
		const info = db.prepare("DELETE FROM music_playlists WHERE token = ? AND hash = ? AND name = ?").run(token, hash, name);
		return info.changes > 0;
	},
};

export default {
	get(name: string, hash: string) {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		const stmt = db.prepare("SELECT value FROM apidataobjects WHERE name = ? AND hash = ?");
		const result = stmt.get(name, hash) as { value: string } | null;
		if (result) {
			result.value = decrypt(result.value);
		}
		return result;
	},
	getAll(query: string = "", hash?: string) {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		if (!hash) return { error: "Missing hash parameter for access separation" };

		let results: { name: string; value: string; hash: string }[] = [];
		if (!query) {
			const stmt = db.prepare("SELECT name, value, hash FROM apidataobjects WHERE hash = ?");
			results = stmt.all(hash) as {
				name: string;
				value: string;
				hash: string;
			}[];
		} else {
			const stmt = db.prepare("SELECT name, value, hash FROM apidataobjects WHERE name LIKE ? AND hash = ?");
			results = stmt.all(`%${query}%`, hash) as {
				name: string;
				value: string;
				hash: string;
			}[];
		}

		return results.map((r) => ({ ...r, value: decrypt(r.value) }));
	},
	set(name: string, value: string, existingHash?: string) {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		if (name.length > 1024) {
			return { error: "Name exceeds limit of 1024 characters" };
		}
		if (value.length > 65536) {
			return { error: "Value exceeds limit of 64k characters" };
		}

		const encryptedValue = encrypt(value);
		if (existingHash) {
			const updateStmt = db.prepare("UPDATE apidataobjects SET value = ? WHERE name = ? AND hash = ?");
			const info = updateStmt.run(encryptedValue, name, existingHash);

			if (info.changes > 0) {
				return { success: true, type: "update", hash: existingHash };
			}

			const checkHashStmt = db.prepare("SELECT 1 FROM apidataobjects WHERE hash = ? LIMIT 1");
			const hashExists = checkHashStmt.get(existingHash);

			if (hashExists) {
				const insertStmt = db.prepare("INSERT INTO apidataobjects (name, value, hash) VALUES (?, ?, ?)");
				insertStmt.run(name, encryptedValue, existingHash);
				return { success: true, type: "new", hash: existingHash };
			} else {
				return { error: "Invalid hash or record not found" };
			}
		} else {
			const hash = crypto.randomBytes(8).toString("hex");
			const stmt = db.prepare("INSERT INTO apidataobjects (name, value, hash) VALUES (?, ?, ?)");
			stmt.run(name, encryptedValue, hash);
			return { success: true, type: "new", hash: hash };
		}
	},
	delete(name: string, hash: string) {
		if (!checkKey()) return { error: "Database key (DB_KEY) is not set in environment" };
		const stmt = db.prepare("DELETE FROM apidataobjects WHERE name = ? AND hash = ?");
		const info = stmt.run(name, hash);
		return { success: info.changes > 0 };
	},
};
