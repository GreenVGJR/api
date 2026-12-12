// Builds the music verification WASM VM (wasm/challenge-vm) into wasm/challenge-vm.wasm.
import { spawnSync } from "child_process";
import { existsSync, copyFileSync, statSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const root = import.meta.dir;
const crate = join(root, "wasm", "challenge-vm");
const env: Record<string, string> = { ...(process.env as Record<string, string>) };
const cargoBin = join(homedir(), ".cargo", "bin");
env.PATH = cargoBin + ";" + (env.PATH || "");

const res = spawnSync("cargo", ["build", "--release", "--target", "wasm32-unknown-unknown", "--manifest-path", join(crate, "Cargo.toml")], { cwd: crate, env, stdio: "inherit" });
if (res.status !== 0) {
	console.error("cargo build failed - install Rust (rustup) and the wasm32 target: rustup target add wasm32-unknown-unknown");
	process.exit(res.status ?? 1);
}

const artifact = join(crate, "target", "wasm32-unknown-unknown", "release", "challenge_vm.wasm");
if (!existsSync(artifact)) {
	console.error("built artifact not found: " + artifact);
	process.exit(1);
}
const dest = join(root, "wasm", "challenge-vm.wasm");
copyFileSync(artifact, dest);
console.log("wasm -> " + dest + " (" + statSync(dest).size + " bytes)");
