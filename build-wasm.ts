// Builds the music verification WASM VM (wasm/challenge-vm) into wasm/challenge-vm.wasm.
import { spawnSync } from "child_process";
import { existsSync, copyFileSync, statSync } from "fs";
import { join } from "path";
import { homedir } from "os";

const root = import.meta.dir;
const crate = join(root, "wasm", "challenge-vm");
const env: Record<string, string> = {
	...(process.env as Record<string, string>),
};
const cargoBin = join(homedir(), ".cargo", "bin");
env.PATH = cargoBin + (process.platform === "win32" ? ";" : ":") + (env.PATH || "");

const cargoCheck = spawnSync("cargo", ["--version"], { env, encoding: "utf8" });
if (cargoCheck.status !== 0) {
	console.error("cargo not found (checked ~/.cargo/bin and PATH). Install Rust:\n  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh\nthen re-run: bun run build-wasm");
	process.exit(1);
}
const rustupCheck = spawnSync("rustup", ["target", "list", "--installed"], {
	env,
	encoding: "utf8",
});
if (rustupCheck.status === 0 && !(rustupCheck.stdout || "").includes("wasm32-unknown-unknown")) {
	console.log("wasm32-unknown-unknown target missing - installing via rustup ...");
	const add = spawnSync("rustup", ["target", "add", "wasm32-unknown-unknown"], {
		env,
		stdio: "inherit",
	});
	if (add.status !== 0) {
		console.error("rustup target add failed - run manually: rustup target add wasm32-unknown-unknown");
		process.exit(add.status ?? 1);
	}
} else if (rustupCheck.status !== 0) {
	console.log("rustup not found; if the build fails with 'can't find crate for core', install the wasm32-unknown-unknown target for your toolchain and re-run");
}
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
