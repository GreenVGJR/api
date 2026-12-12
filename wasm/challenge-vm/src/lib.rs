//! Generic bytecode VM used by the music browser verification (Phase 1, shadow mode).
//!
//! The server issues a small per-session program (shuffled opcode map + random
//! constants + an obfuscated ephemeral HMAC key). This module executes it over
//! length-prefixed inputs (sid, nonce, ip, ua, canvasHash), searches for a
//! counter whose SHA-256 meets the program difficulty, and returns
//! HMAC-SHA256(key, sid|nonce|ip|ua|canvasHash|stateHex|counter) as hex.
//! The TypeScript mirror in functions/musicWasmChallenge.ts must stay byte-exact.

#![no_std]

extern crate alloc;

use alloc::boxed::Box;
use alloc::format;
use alloc::vec;
use alloc::vec::Vec;
use core::slice;
use hmac::{Hmac, Mac};
use sha2::{Digest, Sha256};

type HmacSha256 = Hmac<Sha256>;

const MAX_INSTR: usize = 4096;
const MAX_COUNTER: u32 = 20_000_000;
const OUT_LEN: usize = 68; // 64 hex chars + u32 counter LE

#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut boxed: Box<[u8]> = vec![0u8; len].into_boxed_slice();
    let ptr = boxed.as_mut_ptr();
    core::mem::forget(boxed);
    if len == 0 {
        // Never hand back a null pointer for a zero-size request.
        return ptr.wrapping_add(1);
    }
    ptr
}

#[no_mangle]
pub extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    if ptr.is_null() || len == 0 {
        return;
    }
    unsafe {
        let boxed: Box<[u8]> = Box::from_raw(core::ptr::slice_from_raw_parts_mut(ptr, len));
        drop(boxed);
    }
}

fn get_slice<'a>(ptr: *const u8, len: usize) -> Option<&'a [u8]> {
    if len == 0 {
        return Some(&[]);
    }
    if ptr.is_null() {
        return None;
    }
    Some(unsafe { slice::from_raw_parts(ptr, len) })
}

fn fnv1a(bytes: &[u8]) -> u32 {
    let mut hash: u32 = 0x811c_9dc5;
    for &b in bytes {
        hash ^= b as u32;
        hash = hash.wrapping_mul(0x0100_0193);
    }
    hash
}

fn seed_regs(inputs: &[u8]) -> [u32; 8] {
    let mut s = fnv1a(inputs);
    if s == 0 {
        s = 0x9e37_79b9;
    }
    let mut regs = [0u32; 8];
    for reg in regs.iter_mut() {
        s ^= s << 13;
        s ^= s >> 17;
        s ^= s << 5;
        *reg = s;
    }
    regs
}

fn hex_lower(bytes: &[u8]) -> alloc::string::String {
    const HEX: &[u8; 16] = b"0123456789abcdef";
    let mut out = alloc::string::String::with_capacity(bytes.len() * 2);
    for &b in bytes {
        out.push(HEX[(b >> 4) as usize] as char);
        out.push(HEX[(b & 0x0f) as usize] as char);
    }
    out
}

fn zero_bits(digest: &[u8]) -> u32 {
    let mut bits: u32 = 0;
    for &byte in digest {
        if byte == 0 {
            bits += 8;
        } else {
            bits += byte.leading_zeros();
            break;
        }
    }
    bits
}

fn parse_fields(inputs: &[u8]) -> Option<Vec<&[u8]>> {
    let mut fields = Vec::with_capacity(5);
    let mut off: usize = 0;
    for _ in 0..5 {
        if off + 2 > inputs.len() {
            return None;
        }
        let len = u16::from_le_bytes([inputs[off], inputs[off + 1]]) as usize;
        off += 2;
        if len > 8192 || off + len > inputs.len() {
            return None;
        }
        fields.push(&inputs[off..off + len]);
        off += len;
    }
    if off != inputs.len() {
        return None;
    }
    Some(fields)
}

#[no_mangle]
pub extern "C" fn solve(
    prog_ptr: *const u8,
    prog_len: usize,
    in_ptr: *const u8,
    in_len: usize,
    out_ptr: *mut u8,
    out_cap: usize,
) -> i32 {
    let program = match get_slice(prog_ptr, prog_len) {
        Some(v) => v,
        None => return -1,
    };
    let inputs = match get_slice(in_ptr, in_len) {
        Some(v) => v,
        None => return -1,
    };
    if out_ptr.is_null() || out_cap < OUT_LEN {
        return -1;
    }
    // Program header: "WVM1" | version u8 | difficulty u8 | opcode map 16 | masked key 32 | count u16 LE
    if program.len() < 56 || &program[0..4] != b"WVM1" || program[4] != 1 {
        return -1;
    }
    let difficulty = program[5] as u32;
    if difficulty > 64 {
        return -1;
    }
    let opcode_map = &program[6..22];
    let masked_key = &program[22..54];
    let count = u16::from_le_bytes([program[54], program[55]]) as usize;
    if count > MAX_INSTR || program.len() != 56 + count * 8 {
        return -1;
    }
    let fields = match parse_fields(inputs) {
        Some(v) => v,
        None => return -1,
    };
    let sid = fields[0];
    if sid.is_empty() {
        return -1;
    }
    let mut key = [0u8; 32];
    for i in 0..32 {
        key[i] = masked_key[i] ^ sid[i % sid.len()] ^ ((i as u32 * 31) & 0xff) as u8;
    }

    let mut regs = seed_regs(inputs);
    for idx in 0..count {
        let ins = &program[56 + idx * 8..56 + (idx + 1) * 8];
        let sem = opcode_map[ins[0] as usize];
        let a = (ins[1] & 7) as usize;
        let b = (ins[2] & 7) as usize;
        let imm = u32::from_le_bytes([ins[4], ins[5], ins[6], ins[7]]);
        match sem {
            1 => regs[a] = imm,
            2 => regs[a] ^= regs[b],
            3 => regs[a] = regs[a].wrapping_add(regs[b]),
            4 => regs[a] = regs[a].wrapping_mul(regs[b]),
            5 => {
                let n = imm & 31;
                if n != 0 {
                    regs[a] = regs[a].rotate_left(n);
                }
            }
            6 => regs[a] ^= imm,
            7 => regs[a] = regs[a].wrapping_add(imm),
            8 => regs.swap(a, b),
            _ => {}
        }
    }
    let mut state = [0u8; 32];
    for (i, reg) in regs.iter().enumerate() {
        state[i * 4..i * 4 + 4].copy_from_slice(&reg.to_le_bytes());
    }

    let mut found: Option<u32> = None;
    let mut counter: u32 = 0;
    while counter < MAX_COUNTER {
        let mut hasher = Sha256::new();
        hasher.update(state);
        hasher.update(counter.to_le_bytes());
        if zero_bits(&hasher.finalize()) >= difficulty {
            found = Some(counter);
            break;
        }
        counter += 1;
    }
    let counter = match found {
        Some(v) => v,
        None => return -1,
    };

    let state_hex = hex_lower(&state);
    let mut preimage: Vec<u8> = Vec::new();
    for (i, field) in fields.iter().enumerate() {
        if i > 0 {
            preimage.push(b'|');
        }
        preimage.extend_from_slice(field);
    }
    preimage.push(b'|');
    preimage.extend_from_slice(state_hex.as_bytes());
    preimage.push(b'|');
    preimage.extend_from_slice(format!("{}", counter).as_bytes());

    let mut mac = match HmacSha256::new_from_slice(&key) {
        Ok(v) => v,
        Err(_) => return -1,
    };
    mac.update(&preimage);
    let proof_hex = hex_lower(&mac.finalize().into_bytes());
    if proof_hex.len() != 64 {
        return -1;
    }
    let out = unsafe { slice::from_raw_parts_mut(out_ptr, out_cap) };
    out[..64].copy_from_slice(proof_hex.as_bytes());
    out[64..68].copy_from_slice(&counter.to_le_bytes());
    OUT_LEN as i32
}

/// HMAC-SHA256(key, msg) as lowercase hex (64 chars) into out. Used by the
/// playground x-eagle-l attestation signer. Returns 64 on success, -1 on error.
#[no_mangle]
pub extern "C" fn hsig(
    key_ptr: *const u8,
    key_len: usize,
    msg_ptr: *const u8,
    msg_len: usize,
    out_ptr: *mut u8,
    out_cap: usize,
) -> i32 {
    let key = match get_slice(key_ptr, key_len) {
        Some(v) => v,
        None => return -1,
    };
    let msg = match get_slice(msg_ptr, msg_len) {
        Some(v) => v,
        None => return -1,
    };
    if out_ptr.is_null() || out_cap < 64 {
        return -1;
    }
    let mut mac = match HmacSha256::new_from_slice(key) {
        Ok(v) => v,
        Err(_) => return -1,
    };
    mac.update(msg);
    let hex = hex_lower(&mac.finalize().into_bytes());
    if hex.len() != 64 {
        return -1;
    }
    let out = unsafe { slice::from_raw_parts_mut(out_ptr, out_cap) };
    out[..64].copy_from_slice(hex.as_bytes());
    64
}
