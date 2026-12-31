import crypto from "crypto";
import config from "../config.json" with { type: "json" };
import fs from "fs";
import path from "path";
const WASM_B64: string = (() => {
	try {
		return fs.readFileSync(path.join(import.meta.dir, "..", "wasm", "challenge-vm.wasm")).toString("base64");
	} catch {
		return "";
	}
})();

// WASM music verification (default mode: enforce, see config.musicWasmChallenge).
// The browser runs a per-session bytecode program inside the Rust WASM VM
// (wasm/challenge-vm) over inputs (sid, nonce, ip, ua, canvasHash) and returns a
// one-time HMAC proof. This module generates those programs, mirrors the VM in
// TypeScript, and verifies proofs. The Rust/TS execution must stay byte-exact:
// same seed, same ops, same preimage ("sid|nonce|ip|ua|canvas|stateHex|counter").

export type MusicWasmMode = "off" | "shadow" | "enforce";

const cfg: any = (config as any).musicWasmChallenge ?? {};
const SESSION_TTL: number = cfg.ttlMs ?? 60_000;
const SESSION_MAX = 1000;
const DEFAULT_DIFFICULTY = 10;
const INSTR_COUNT = 48;
const MAX_COUNTER = 20_000_000;

export function getMusicWasmMode(): MusicWasmMode {
	const envMode = (process.env.MUSIC_WASM_MODE || "").toLowerCase();
	const raw = envMode || String(cfg.mode ?? "enforce").toLowerCase();
	if (raw === "off" || raw === "enforce") return raw;
	return "shadow";
}

function d7(): number {
	const d = Number(cfg.difficulty ?? DEFAULT_DIFFICULTY);
	if (!Number.isFinite(d)) return DEFAULT_DIFFICULTY;
	return Math.min(24, Math.max(4, Math.floor(d)));
}

type WasmSession = {
	sid: string;
	nonce: string;
	ip: string;
	ua: string;
	key: Buffer;
	program: Buffer;
	difficulty: number;
	spec: SolverSpec;
	exp: number;
};

const sessions = new Map<string, WasmSession>();

export const musicWasmStats = { attempts: 0, pass: 0, fail: 0 };

function p9(): void {
	const now = Date.now();
	for (const [id, entry] of sessions) if (entry.exp <= now) sessions.delete(id);
}

// ---- program encoding (mirror of wasm/challenge-vm/src/lib.rs) ----

const SEM = {
	NOP: 0,
	SET: 1,
	XOR: 2,
	ADD: 3,
	MUL: 4,
	ROTL: 5,
	XORI: 6,
	ADDI: 7,
	SWAP: 8,
} as const;

function r4(): number {
	return crypto.randomBytes(4).readUInt32LE(0);
}

type ProgramTemplate = { opcodeMap: number[]; wireForSem: number[]; instrs: Array<{ sem: number; r1: number; r2: number; imm: number }> };

function g9(): ProgramTemplate {
	const wireForSem = new Array<number>(16);
	const shuffled = Array.from({ length: 16 }, (_, i) => i);
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = crypto.randomInt(0, i + 1);
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	for (let sem = 0; sem < 16; sem++) wireForSem[sem] = shuffled[sem];
	const opcodeMap = new Array<number>(16);
	for (let sem = 0; sem < 16; sem++) opcodeMap[wireForSem[sem]] = sem;

	const choices = [SEM.SET, SEM.SET, SEM.XORI, SEM.ADDI, SEM.XOR, SEM.ADD, SEM.MUL, SEM.ROTL, SEM.SWAP, SEM.XOR];
	const instrs: ProgramTemplate["instrs"] = [];
	for (let i = 0; i < INSTR_COUNT; i++) {
		const sem = choices[crypto.randomInt(0, choices.length)];
		let imm: number;
		if (sem === SEM.ROTL) imm = crypto.randomInt(1, 32);
		else if (sem === SEM.SET) imm = r4();
		else imm = crypto.randomInt(0, 2) === 0 ? crypto.randomInt(0, 256) : r4();
		instrs.push({ sem, r1: crypto.randomInt(0, 8), r2: crypto.randomInt(0, 8), imm });
	}
	return { opcodeMap, wireForSem, instrs };
}

function b3(sid: string, key: Buffer, difficulty: number, t: ProgramTemplate): Buffer {
	const sidBytes = Buffer.from(sid, "utf8");
	const maskedKey = Buffer.alloc(32);
	for (let i = 0; i < 32; i++) maskedKey[i] = key[i] ^ sidBytes[i % sidBytes.length] ^ ((i * 31) & 0xff);

	const instr = Buffer.alloc(INSTR_COUNT * 8);
	for (let i = 0; i < INSTR_COUNT; i++) {
		const it = t.instrs[i];
		const off = i * 8;
		instr[off] = t.wireForSem[it.sem];
		instr[off + 1] = it.r1;
		instr[off + 2] = it.r2;
		instr[off + 3] = 0;
		instr.writeUInt32LE(it.imm >>> 0, off + 4);
	}

	const header = Buffer.alloc(56);
	header.write("WVM1", 0, "utf8");
	header[4] = 1;
	header[5] = difficulty;
	Buffer.from(t.opcodeMap).copy(header, 6);
	maskedKey.copy(header, 22);
	header.writeUInt16LE(INSTR_COUNT, 54);
	return Buffer.concat([header, instr]);
}

export function encodeWasmInputs(fields: string[]): Buffer {
	const parts: Buffer[] = [];
	for (const f of fields) {
		const b = Buffer.from(f, "utf8");
		const len = Buffer.alloc(2);
		len.writeUInt16LE(b.length, 0);
		parts.push(len, b);
	}
	return Buffer.concat(parts);
}

function p4(inputs: Buffer): string[] {
	const fields: string[] = [];
	let off = 0;
	for (let i = 0; i < 5; i++) {
		const len = inputs.readUInt16LE(off);
		off += 2;
		fields.push(inputs.subarray(off, off + len).toString("utf8"));
		off += len;
	}
	return fields;
}

function s5(inputs: Buffer): number[] {
	let s = 0x811c9dc5;
	for (const b of inputs) {
		s ^= b;
		s = Math.imul(s, 0x01000193);
	}
	s >>>= 0;
	if (s === 0) s = 0x9e3779b9;
	const regs = new Array<number>(8);
	for (let i = 0; i < 8; i++) {
		s ^= s << 13;
		s >>>= 0;
		s ^= s >>> 17;
		s ^= s << 5;
		s >>>= 0;
		regs[i] = s >>> 0;
	}
	return regs;
}

function s9(program: Buffer, inputs: Buffer): { state: Buffer; key: Buffer; difficulty: number } {
	const difficulty = program[5];
	const opcodeMap = program.subarray(6, 22);
	const maskedKey = program.subarray(22, 54);
	const count = program.readUInt16LE(54);
	const sid = Buffer.from(p4(inputs)[0], "utf8");
	const key = Buffer.alloc(32);
	for (let i = 0; i < 32; i++) key[i] = maskedKey[i] ^ sid[i % sid.length] ^ ((i * 31) & 0xff);

	const regs = s5(inputs);
	for (let idx = 0; idx < count; idx++) {
		const off = 56 + idx * 8;
		const sem = opcodeMap[program[off]];
		const a = program[off + 1] & 7;
		const b = program[off + 2] & 7;
		const imm = program.readUInt32LE(off + 4);
		switch (sem) {
			case SEM.SET:
				regs[a] = imm >>> 0;
				break;
			case SEM.XOR:
				regs[a] = (regs[a] ^ regs[b]) >>> 0;
				break;
			case SEM.ADD:
				regs[a] = (regs[a] + regs[b]) >>> 0;
				break;
			case SEM.MUL:
				regs[a] = Math.imul(regs[a], regs[b]) >>> 0;
				break;
			case SEM.ROTL: {
				const n = imm & 31;
				if (n !== 0) regs[a] = ((regs[a] << n) | (regs[a] >>> (32 - n))) >>> 0;
				break;
			}
			case SEM.XORI:
				regs[a] = (regs[a] ^ imm) >>> 0;
				break;
			case SEM.ADDI:
				regs[a] = (regs[a] + imm) >>> 0;
				break;
			case SEM.SWAP: {
				const t = regs[a];
				regs[a] = regs[b];
				regs[b] = t;
				break;
			}
			default:
				break;
		}
	}
	const state = Buffer.alloc(32);
	regs.forEach((r, i) => state.writeUInt32LE(r >>> 0, i * 4));
	return { state, key, difficulty };
}

function c8(digest: Buffer): number {
	let bits = 0;
	for (const byte of digest) {
		if (byte === 0) bits += 8;
		else {
			bits += Math.clz32(byte) - 24;
			break;
		}
	}
	return bits;
}

// ---- patterned solver chain (per-session generated JS functions + TS mirror) ----

export type SolverStep = {
	op: number;
	c: number;
	r: number;
	s: number;
	a: number;
	b: number;
};
export type SolverSpec = { init: number; steps: SolverStep[] };

function f6(s: string): number {
	const b = Buffer.from(s, "utf8");
	let h = 0x811c9dc5;
	for (const byte of b) {
		h ^= byte;
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

function s3(src: string, start: number, lenRaw: number): number {
	if (!src) return f6("");
	const st = start % Math.max(1, src.length);
	const ln = 1 + (lenRaw % Math.max(1, src.length - st));
	return f6(src.slice(st, st + ln));
}

function r9(x: number, r: number): number {
	const n = r & 31;
	return n === 0 ? x >>> 0 : ((x << n) | (x >>> (32 - n))) >>> 0;
}

export function computeSolverAgg(spec: SolverSpec, sources: string[]): string {
	let x = spec.init >>> 0;
	for (const st of spec.steps) {
		const slice = s3(sources[st.s] || "", st.a, st.b);
		switch (st.op) {
			case 0:
				x = (x ^ st.c) >>> 0;
				break;
			case 1:
				x = (x + st.c) >>> 0;
				break;
			case 2:
				x = Math.imul(x, st.c) >>> 0;
				break;
			case 3:
				x = (x ^ slice) >>> 0;
				break;
			case 4:
				x = (x + r9(slice, st.r)) >>> 0;
				break;
			case 5:
				x = (r9(x, st.r) ^ st.c) >>> 0;
				break;
			case 6:
				x = (x ^ (x >>> st.r)) >>> 0;
				x = Math.imul(x, st.c) >>> 0;
				break;
			default:
				x = (x - slice) >>> 0;
				break;
		}
	}
	return (x >>> 0).toString(16).padStart(8, "0");
}

function m5(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return (t ^ (t >>> 14)) >>> 0;
	};
}

function g5(seedHex: string, sid: string): SolverSpec {
	const rand = m5(f6(seedHex + ":" + sid));
	const steps: SolverStep[] = [];
	for (let i = 0; i < 10; i++) {
		const op = rand() % 8;
		let c = rand() >>> 0;
		if (op === 2 || op === 6) c |= 1;
		steps.push({
			op,
			c,
			r: 1 + (rand() % 31),
			s: rand() % 5,
			a: rand() % 64,
			b: rand() % 64,
		});
	}
	return { init: rand() >>> 0, steps };
}

export function emitSolverPrelude(spec: SolverSpec): {
	prelude: string;
	chain: string;
} {
	const rand = m5(f6("emit:" + spec.init + ":" + spec.steps.map((s) => s.op + "." + s.c + "." + s.r + "." + s.s + "." + s.a + "." + s.b).join(",")));
	const used = new Set<string>();
	const freshName = (): string => {
		let n = "";
		do {
			n =
				"_" +
				Math.floor(rand() * 0xffffff)
					.toString(16)
					.padStart(6, "0");
		} while (used.has(n));
		used.add(n);
		return n;
	};
	const fmtC = (c: number): string => {
		const v = rand() % 3;
		if (v === 0) return "0x" + (c >>> 0).toString(16);
		if (v === 1) return String(c >>> 0);
		const c1 = rand() % 0x10000;
		const c2 = (c - c1) >>> 0;
		return "(0x" + c1.toString(16) + "+0x" + c2.toString(16) + ")";
	};
	const rotExpr = (expr: string, r: number): string => "((" + expr + "<<" + r + ")|(" + expr + ">>>" + (32 - r) + "))";
	const fnvName = freshName();
	const sliceName = freshName();
	const defs: string[] = [];
	defs.push("function " + fnvName + '(s){const b=new TextEncoder().encode(s||"");let h=2166136261;for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,16777619);}return h>>>0;}');
	defs.push("function " + sliceName + "(s,a,b){if(!s)return " + fnvName + '("");const st=a%Math.max(1,s.length);const ln=1+(b%Math.max(1,s.length-st));return ' + fnvName + "(s.slice(st,st+ln));}");
	const fnNames: string[] = [];
	for (const st of spec.steps) {
		const fn = freshName();
		fnNames.push(fn);
		const p = freshName();
		const sliceCall = sliceName + "(__src[" + st.s + "]," + st.a + "," + st.b + ")";
		let body = "";
		switch (st.op) {
			case 0:
				body = p + "^=" + fmtC(st.c) + ";";
				break;
			case 1:
				body = p + "=(" + p + "+" + fmtC(st.c) + ")>>>0;";
				break;
			case 2:
				body = p + "=Math.imul(" + p + "," + fmtC(st.c) + ")>>>0;";
				break;
			case 3:
				body = p + "^=" + sliceCall + ";";
				break;
			case 4:
				body = p + "=(" + p + "+" + rotExpr(sliceCall, st.r) + ")>>>0;";
				break;
			case 5:
				body = p + "=(" + rotExpr(p, st.r) + ")^" + fmtC(st.c) + ";";
				break;
			case 6:
				body = p + "^=" + p + ">>>" + st.r + ";" + p + "=Math.imul(" + p + "," + fmtC(st.c) + ")>>>0;";
				break;
			default:
				body = p + "=(" + p + "-" + sliceCall + ")>>>0;";
				break;
		}
		defs.push("function " + fn + "(" + p + "){" + body + "return " + p + ">>>0;}");
	}
	for (let i = 0; i < 3; i++) {
		const fn = freshName();
		const p1 = freshName();
		const p2 = freshName();
		const v = freshName();
		defs.push("function " + fn + "(" + p1 + "," + p2 + "){let " + v + "=" + p1 + "^" + p2 + ";" + v + "=Math.imul(" + v + "," + fmtC(rand() >>> 0) + ");return (" + v + ">>>" + (1 + (rand() % 31)) + ").toString(16);}");
	}
	for (let i = defs.length - 1; i > 0; i--) {
		const j = rand() % (i + 1);
		[defs[i], defs[j]] = [defs[j], defs[i]];
	}
	let chain = "let __aggState=" + (spec.init >>> 0) + ";";
	for (const fn of fnNames) chain += "__aggState=" + fn + "(__aggState);";
	chain += '__agg=(__aggState>>>0).toString(16).padStart(8,"0");';
	return { prelude: defs.join("\n"), chain };
}

// ---- session lifecycle (keyed by the same id/sid as musicVsChallenge) ----

type PowWindow = { idx: number; key: Buffer; spec: SolverSpec; template: ProgramTemplate; difficulty: number };
let powWindow: PowWindow | null = null;

function w7(): PowWindow {
	const idx = Math.floor(Date.now() / 300_000);
	if (!powWindow || powWindow.idx !== idx) {
		powWindow = {
			idx,
			key: crypto.randomBytes(32),
			spec: g5(crypto.randomBytes(16).toString("hex"), ""),
			template: g9(),
			difficulty: d7(),
		};
	}
	return powWindow;
}

export function createMusicWasmSession(id: string, sid: string, ip: string, ua: string): void {
	p9();
	if (sessions.size >= SESSION_MAX) {
		const oldest = sessions.keys().next().value;
		if (oldest !== undefined) sessions.delete(oldest);
	}
	const win = w7();
	sessions.set(id, {
		sid,
		nonce: crypto.randomBytes(16).toString("base64url"),
		ip,
		ua,
		key: win.key,
		program: b3(sid, win.key, win.difficulty, win.template),
		difficulty: win.difficulty,
		spec: win.spec,
		exp: Date.now() + SESSION_TTL,
	});
}

export function getMusicWasmLaunch(
	id: string,
	sid: string,
): {
	programB64: string;
	nonce: string;
	ip: string;
	difficulty: number;
	spec: SolverSpec;
} | null {
	p9();
	const entry = sessions.get(id);
	if (!entry || entry.sid !== sid || entry.exp <= Date.now()) return null;
	return {
		programB64: entry.program.toString("base64url"),
		nonce: entry.nonce,
		ip: entry.ip,
		difficulty: entry.difficulty,
		spec: entry.spec,
	};
}

// One attempt per session: the entry is consumed before any check.
export function verifyMusicWasmProof(args: { id: string | undefined; sid: string | undefined; ua: string; ip: string; canvas: string | undefined; proof: string | undefined; counter: string | undefined; agg: string | undefined }): boolean {
	musicWasmStats.attempts++;
	const fail = (): boolean => {
		musicWasmStats.fail++;
		return false;
	};
	const { id, sid, ua, ip, canvas, proof, counter, agg } = args;
	if (!id || !sid || !canvas || !proof || counter === undefined) return fail();
	p9();
	const entry = sessions.get(id);
	if (!entry) return fail();
	sessions.delete(id);
	if (entry.sid !== sid || entry.exp <= Date.now()) return fail();
	if (entry.ua !== ua || entry.ip !== ip) return fail();
	if (!/^[a-f0-9]{64}$/.test(canvas) || !/^[a-f0-9]{64}$/.test(proof)) return fail();
	if (!agg || !/^[0-9a-f]{8}$/.test(agg)) return fail();
	const expectedAgg = computeSolverAgg(entry.spec, [id, entry.sid, entry.ip, entry.nonce, canvas]);
	if (!crypto.timingSafeEqual(Buffer.from(expectedAgg), Buffer.from(agg))) return fail();
	if (!/^\d{1,10}$/.test(counter)) return fail();
	const counterNum = Number(counter);
	if (!Number.isSafeInteger(counterNum) || counterNum < 0 || counterNum >= MAX_COUNTER) return fail();

	const inputs = encodeWasmInputs([sid, entry.nonce, entry.ip, entry.ua, canvas]);
	const sim = s9(entry.program, inputs);
	const counterBytes = Buffer.alloc(4);
	counterBytes.writeUInt32LE(counterNum, 0);
	const digest = crypto.createHash("sha256").update(sim.state).update(counterBytes).digest();
	if (c8(digest) < sim.difficulty) return fail();

	const preimage = [sid, entry.nonce, entry.ip, entry.ua, canvas, sim.state.toString("hex"), String(counterNum)].join("|");
	const expected = crypto.createHmac("sha256", entry.key).update(preimage, "utf8").digest();
	const got = Buffer.from(proof, "hex");
	if (got.length !== expected.length || !crypto.timingSafeEqual(got, expected)) return fail();
	musicWasmStats.pass++;
	return true;
}

// Generic aliases reused by the endpoint (WAF) wait-page challenge in httpRequest/app.
export const createWasmChallengeSession = createMusicWasmSession;
export const getWasmChallengeLaunch = getMusicWasmLaunch;
export const verifyWasmProof = verifyMusicWasmProof;
export const wasmChallengeStats = musicWasmStats;

// Raw browser client/worker sources. buildInlineWasmClientScript embeds the
// per-session config, inlines the worker via Blob URL, and obfuscates the
// whole script for inlining into the (blank) challenge pages.
const WASM_WORKER_RAW = ['function b64urlToBytes(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out;}', "function encodeInputs(fields){const enc=new TextEncoder();let total=0;const parts=fields.map(function(f){const b=enc.encode(f);total+=2+b.length;return b;});const out=new Uint8Array(total);let off=0;for(const b of parts){out[off]=b.length&255;out[off+1]=(b.length>>8)&255;off+=2;out.set(b,off);off+=b.length;}return out;}", 'self.onmessage=async function(e){try{const d=e.data;const prog=b64urlToBytes(d.p);const inputs=encodeInputs([d.s,d.n,d.i,d.u,d.c]);const inst=await WebAssembly.instantiate(d.w,{});const exp=inst.instance.exports;function allocCopy(bytes){const ptr=exp.alloc(bytes.length);new Uint8Array(exp.memory.buffer,ptr,bytes.length).set(bytes);return ptr;}const progPtr=allocCopy(prog);const inPtr=allocCopy(inputs);const outPtr=exp.alloc(68);const written=exp.solve(progPtr,prog.length,inPtr,inputs.length,outPtr,68);if(written!==68)throw new Error("wasm solve failed "+written);const out=new Uint8Array(exp.memory.buffer,outPtr,68).slice();const proof=new TextDecoder().decode(out.subarray(0,64));const counter=new DataView(out.buffer,out.byteOffset,68).getUint32(64,true);self.postMessage({proof:proof,counter:String(counter)});}catch(err){self.postMessage({error:String(err&&err.message||err)});}};'].join("\n");
const WASM_CLIENT_RAW = ["window.opener=null;", 'let __cfg=(typeof __embeddedCfg!=="undefined"?__embeddedCfg:null);let __src=[];let __agg="";', 'async function musicCanvasHash(){try{const el=document.querySelector(".fluted");if(el){const cs=getComputedStyle(el);const src=[cs.backgroundImage,cs.backgroundColor,cs.backgroundSize,cs.backgroundPosition,el.clientWidth+"x"+el.clientHeight].join("|");const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(src));return Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,"0");}).join("");}const c=document.createElement("canvas");c.width=240;c.height=120;const x=c.getContext("2d");if(!x)return "";const g=x.createLinearGradient(0,0,240,120);g.addColorStop(0,"#12ab34");g.addColorStop(1,"#0b3d91");x.fillStyle=g;x.fillRect(0,0,240,120);x.fillStyle="#ffffff";x.font="20px sans-serif";x.fillText("VGJR-WASM-12345",12,60);x.beginPath();x.arc(200,30,18,0,6.29);x.fill();const url=c.toDataURL("image/png");const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(url));return Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,"0");}).join("");}catch(e){return "";}}', "function __wasmBytes(){const bin=atob(__wasmB64);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out.buffer;}", 'function solveWasm(cfg,canvas){return new Promise(function(resolve,reject){const worker=new Worker(URL.createObjectURL(new Blob([__WORKER_CODE_JSON__],{type:"text/javascript"})));const timer=setTimeout(function(){worker.terminate();reject(new Error("wasm timeout"));},10000);worker.onmessage=function(e){clearTimeout(timer);worker.terminate();if(e.data&&e.data.error)reject(new Error(e.data.error));else resolve({proof:e.data.proof,counter:e.data.counter});};worker.onerror=function(){clearTimeout(timer);worker.terminate();reject(new Error("wasm worker error"));};const __wb=__wasmBytes();worker.postMessage({p:cfg.p,s:cfg.s,n:cfg.n,i:cfg.ip,u:navigator.userAgent,c:canvas,w:__wb},[__wb]);});}', 'function fail(){if(__cfg&&__cfg.a==="reload")setTimeout(function(){location.reload();},2500);}', 'async function go(){try{if(!__cfg)throw new Error("Verification failed");let __canvas="";let __w=null;try{if(__cfg.p){__canvas=await musicCanvasHash();__src=[__cfg.i,__cfg.s,__cfg.ip,__cfg.n,__canvas];__SOLVER_CHAIN__const w=await solveWasm(__cfg,__canvas);__w=w;}}catch(e){if(__cfg.m==="enforce")throw e;}if(__cfg.a==="reload"){document.cookie="xwp="+[__cfg.i,__cfg.s,__w.proof,__w.counter,__agg,__canvas].join(".")+"; Path=/; SameSite=Lax; Max-Age=120";location.reload();return;}const res=await fetch(__cfg.u,{method:"POST",credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json","Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({id:__cfg.i,sid:__cfg.s,wasmProof:__w?__w.proof:"",canvas:__canvas,counter:__w?__w.counter:"",agg:__agg})});const data=await res.json();if(!res.ok||!data.token)throw new Error(data.error||"Verification failed");const ch=new BroadcastChannel("vgjr-music-verify");ch.postMessage({type:"music-vs-verified",token:data.token});window.close();}catch(e){fail();}}', 'if(document.readyState==="complete")void go();else window.addEventListener("load",function(){void go();});'].join("\n");

export function buildInlineWasmClientScript(cfg: Record<string, unknown> | null, spec?: SolverSpec | null): string {
	const emitted = spec ? emitSolverPrelude(spec) : null;
	const chain = emitted ? emitted.chain : "";
	const prelude = emitted ? emitted.prelude + "\n" : "";
	const cfgInit = "const __embeddedCfg=JSON.parse(String.fromCharCode(" + [...Buffer.from(JSON.stringify(cfg))].join(",") + "));\n";
	const wasmInit = WASM_B64 ? 'const __wasmB64="' + WASM_B64 + '";\n' : "";
	const workerInit = "String.fromCharCode(" + [...Buffer.from(WASM_WORKER_RAW)].join(",") + ")";
	let code = cfgInit + wasmInit + prelude + WASM_CLIENT_RAW.split("__WORKER_CODE_JSON__").join(workerInit).split("__SOLVER_CHAIN__").join(chain);
	code = code.split("__wasmB64").join("__c9").split("__wasmBytes").join("__f9").split("__canvas").join("__c5").split("__wb").join("__c6").split("__embeddedCfg").join("__c0").split("__aggState").join("__c3").split("__cfg").join("__c1").split("__src").join("__c2").split("__agg").join("__c4").split("musicCanvasHash").join("__f1").split("solveWasm").join("__f2").split('"vgjr-music-verify"').join('"vgjr-mus"+"ic-verify"').split('"&wasmProof="').join('"&wasm"+"Proof="').split('"VGJR-WASM-12345"').join('"VGJR-WASM-"+"12345"');
	return code;
}
