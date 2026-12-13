> [!NOTE]
> Most of codes are helped with AI

<details close>

<summary>

### List Models Contribute

</summary>

### Front-End

- Muse Spark 1.2 Contributor
- Muse Spark 1.3 Contributor
- Deepseek V4 Flash
- Deepseek V4.1 Flash
- GPT-5.6 Luna
- GPT-6 Luna
- Claude Haiku 4.5
- Claude Sonnet 4.5
- Claude Sonnet 5
- GPT-5
- GPT-5.3
- GPT-5.4

### Back-End & Reverse Enginnering

- Hy3 Flash
- Hy3
- Hy4 Preview
- Hy4
- Hy4 Flash
- MiMo-V2.6 Flash
- Muse Spark 1.2 Contributor
- Muse Spark 1.3 Contributor
- Muse Ember 1.1
- Iceman Contributor
- Beam
- SubQ Savant 1.4
- Big Pickle
- Flint 40B
- GLM-5.2
- GLM-5.3 Flash
- GLM-5.3
- GPT-OSS 120B
- GPT-4o Mini
- GPT-5.5
- GPT-5.5 Pro
- Llama 3.1 70B Instruct
- Llama 4 Scout
- Deepseek V4 Flash
- Deepseek V4.1 Flash
- DeepSeek V4 Pro
- Gemini 4 Hydrogen
- Gemma 4 31B
- Gemini 3 Flash
- Gemini 3.1 Pro
- Gemini 3.1 Flash Lite
- Gemini 3.5 Flash Lite
- Gemini 3.6 Flash
- Gemini 3.7 Flash
- Gemini 3.8 Flash
- Step 5 Preview

</details>

---

## Setup

> [!NOTE]
> You need a VPS instance to run this.<br>
> Require at least 256MB of RAM, or 1GB with browser scraping installed

---

#### Requirements

> [!WARNING]
> AVOID using Bun v1.4.3 as it's causing runtime errors

- Git - clone the repo and `git pull` updates
- Bun - install deps, generate routes, run the server
- Node.js + npm - provides PM2 (`pm2-check` auto-installs it)
- Rust (rustup + cargo) - Build the WASM challenge VM
- Python3 + venv - only for browser scraping

```bash
# 1. Clone (in empty folder)
bun run git-clone

# 2. Install deps
bun install

# 3. Build the wasm challenge VM (needs Rust - see Requirements; may prompt to install the wasm32 target)
bun run build-wasm

# 4. Start the server (pm2)
bun run start
```

#### Update

```bash
bun run gen-update  # update to latest then restart
bun run soft-update # update to latest then hot-reload
```

#### Additional Setup

Optional, only for browser-rendered scraping endpoints.

```bash
# Linux
bun run browser-install

# Windows
bun run win-browser-install
```

Installs a local `.venv` with `scrapling[ai]` + Playwright chromium.

---

If you want use `translateImage` endpoints, you must install `chrome-lens`

```bash
# Linux
bun run lens-install

# Windows
bun run win-lens-install
```

## Reference

- [AMC](https://github.com/GreenVGJR/amc)
- [Yt-dlp](https://github.com/yt-dlp/yt-dlp)
- [Morphe Patches](https://github.com/MorpheApp/morphe-patches)
- [Downr](https://downr.org)
- [Chocomilk API](https://choco.amira.us.kg)
- [Popcat API](https://popcat.xyz/api)

## Thanks to

- Tev, for assisting with api / giving ideas
- [Aditya](https://github.com/Clyders), contribute for front-end

License: [Unlicense](LICENSE)
