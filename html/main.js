{{SSR_STATE}}
if (window.location.pathname === "/") {
  window.location.replace("/playground");
}

const DEFAULT_PHRASES = ["Wanna test something?", "Sweet", "Howdy.", "..."];
function getDefaultResponseHTML() {
  const randomPhrase = DEFAULT_PHRASES[Math.floor(Math.random() * DEFAULT_PHRASES.length)];
  return `<div class="flex flex-col items-center justify-center">
    <div class="text-white-500 text-xs">${randomPhrase}</div>
    <div class="text-dark-500 text-xs mt-3">Made with <a href="https://antigravity.google" target="_blank" class="hover:underline"><span class="bg-gradient-to-r from-[#9EF3A7] via-[#1BA1E3] to-[#1B6EE3] bg-clip-text text-transparent">Antigravity</span></a> and <a href="https://opencode.ai" target="_blank" class="hover:underline"><span class="bg-gradient-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent">Opencode</span></a></div>
    <div class="flex items-center gap-2 mt-2 text-gray-400 text-xs flex-wrap justify-center">
      <a href="https://github.com/GreenVGJR/api" target="_blank" style="display:inline-flex;align-items:center;min-height:24px" class="hover:text-mint-400 transition-colors">Source Code</a><span class="text-gray-400">|</span><a href="https://status.vgjr.top" target="_blank" style="display:inline-flex;align-items:center;min-height:24px" class="hover:text-mint-400 transition-colors">Status Page</a><span class="text-gray-400">|</span><a href="https://ko-fi.com/vgjr" target="_blank" style="display:inline-flex;align-items:center;min-height:24px" class="hover:text-mint-400 transition-colors">Support :D</a>
    </div>
  </div>`;
}
const DEFAULT_RESPONSE_HTML = getDefaultResponseHTML();

const initSPA = () => {
  const fontsLink = document.createElement("link");
  fontsLink.rel = "stylesheet";
  fontsLink.href =
    "https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap";
  document.head.appendChild(fontsLink);

  document.body.className =
    "bg-black text-white font-sans";
  const appRoot = document.getElementById("appRoot");
  appRoot.innerHTML = `
    <main>
    <div class="h-dvh flex flex-col max-w-5xl xl:max-w-[84rem] mx-auto px-4 sm:px-6 py-3 sm:py-6">
        <section id="playgroundView" class="flex flex-col flex-1 min-h-0">
        <div class="flex flex-col xl:grid xl:grid-cols-[150px_minmax(0,64rem)_150px] gap-1.5 xl:gap-4 flex-1 min-h-0">
            <aside class="overflow-x-auto xl:overflow-y-auto flex-shrink-0 xl:h-full min-h-0 border-b border-dark-700 xl:border-b-0 xl:border-r xl:border-dark-700 xl:pr-3 pb-1.5 xl:pb-0 no-scrollbar">
                <nav class="flex xl:flex-col gap-1.5" aria-label="Page navigation">
                    <a href="/playground" data-page-link class="page-link block px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-dark-500 text-gray-300 hover:border-gray-500 hover:text-white whitespace-nowrap transition-colors" data-page="playground">Playground</a>
                    <a href="/terms" data-page-link class="page-link block px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-dark-500 text-gray-300 hover:border-gray-500 hover:text-white whitespace-nowrap transition-colors" data-page="terms">Terms</a>
                    <a href="/privacy" data-page-link class="page-link block px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-dark-500 text-gray-300 hover:border-gray-500 hover:text-white whitespace-nowrap transition-colors" data-page="privacy">Privacy</a>
                    <a href="/logs" target="_blank" rel="noopener" class="page-link block px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-dark-500 text-gray-300 hover:border-gray-500 hover:text-white whitespace-nowrap transition-colors">Logs</a>
                </nav>
            </aside>

            <div class="flex flex-col flex-1 min-h-0 min-w-0">
                <div id="urlBar" class="relative mb-3 sm:mb-2 flex-shrink-0">
                    <div class="flex items-center bg-black/60 rounded-lg sm:rounded-xl border border-dark-500 overflow-hidden focus-within:border-white/20 transition-colors">
                        <textarea id="urlInput" aria-label="API request URL" class="flex-1 bg-transparent py-2 sm:py-3 px-3 sm:px-4 font-mono text-xs sm:text-sm text-white placeholder-gray-600 outline-none resize-none overflow-x-auto whitespace-nowrap focus:whitespace-pre-wrap focus:break-all focus:overflow-x-auto no-scrollbar" spellcheck="false" autocomplete="off" rows="1"></textarea>
                        <button id="copyBtn" class="copy-btn cursor-pointer p-3 text-gray-500 hover:text-mint-400 transition-colors" title="Copy URL">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                    </div>
                </div>

                <aside id="categoryTabsMobile" class="block xl:hidden category-tabs overflow-x-auto flex-shrink-0 min-h-0 border-b border-dark-700 pb-1.5 mb-1.5 no-scrollbar">
                    <nav id="categoryTabsMobileNav" class="flex gap-1" aria-label="Endpoint categories"></nav>
                </aside>

                <div id="workspaceGrid" class="flex flex-col md:grid md:grid-cols-[300px_1fr] gap-1.5 md:gap-4 flex-1 min-h-0">
                    <div id="endpointPane" class="overflow-y-auto pr-1 flex-[3] md:flex-none md:h-full min-h-0 border-b border-dark-700 md:border-b-0 pb-1.5 md:pb-0 no-scrollbar">
                        <div id="endpointSearchWrap">
                            <input id="endpointSearch" type="text" placeholder="Filter endpoints…" spellcheck="false" autocomplete="off" aria-label="Filter endpoints" />
                            <span id="endpointSearchCount" aria-hidden="true" style="--text-faint:#9ca3af"></span>
                            <span id="endpointSearchKbd" aria-hidden="true"><kbd class="kbd">/</kbd></span>
                        </div>
                        <div id="endpointsList" class="space-y-1"></div>
                    </div>

                    <div class="flex flex-col min-h-0 min-w-0 overflow-hidden flex-[7]">
                        <div class="bg-dark-700/30 panel-gradient rounded-lg sm:rounded-xl border border-dark-500 flex-1 flex flex-col min-h-0">
                            <div id="responseHeader" class="rounded-t-lg sm:rounded-t-xl flex items-center justify-between px-3 sm:px-4 py-1 sm:py-1.5 border-b border-dark-500 flex-shrink-0">
                                <span class="text-xs text-gray-500 font-mono inline-flex items-center">
                                    <span id="statusTextWrap" class="relative inline-block overflow-hidden h-[1.2em] whitespace-nowrap">
                                        <span id="responseTitle" class="font-semibold text-gray-400 absolute inset-0 flex items-center"></span>
                                        <span id="responseTitleNext" class="font-semibold text-gray-400 absolute inset-0 flex items-center" style="display:none"></span>
                                        <span id="statusSizer" class="invisible" aria-hidden="true"></span>
                                    </span><span id="uptimeGroup" class="invisible inline-flex items-center"><span class="text-gray-400 mx-1.5">|</span><span class="inline-block overflow-hidden align-middle leading-none"><span id="uptimeDisplay" class="text-gray-500 inline-block"></span></span></span>
                                </span>
                                <div id="responseActions" class="flex items-center gap-2">
                                    <button id="clearResponseBtn" class="cursor-pointer p-1.5 text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1 text-xs font-semibold" title="Clear Response">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                        </svg>
                                        <span>Clear</span>
                                    </button>
                                    <button id="copyResponseBtn" class="cursor-pointer p-1.5 text-gray-400 hover:text-mint-400 transition-colors flex items-center gap-1 text-xs font-semibold" title="Copy Response">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                        </svg>
                                        <span>Copy</span>
                                    </button>
                                </div>
                            </div>
                            <div id="responseAreaWrap" class="relative flex-1 min-h-0">
                                <div id="responseArea" class="response-area rounded-b-lg sm:rounded-b-xl font-mono text-[11px] sm:text-sm text-gray-300 p-2 sm:p-3 md:p-4 absolute inset-0 overflow-auto empty-state">
                                    ${DEFAULT_RESPONSE_HTML}
                                </div>
                                <div id="customScrollTrack" class="custom-scrollbar-track" aria-hidden="true">
                                    <div id="customScrollThumb" class="custom-scrollbar-thumb"></div>
                                </div>
                            </div>
                        </div>

                        <div id="paramsPanel" class="mt-1.5 sm:mt-2 flex-shrink-0 hidden">
                            <div class="bg-dark-700/30 panel-gradient rounded-lg sm:rounded-xl border border-dark-500 overflow-hidden">
                                <button id="paramsToggle" class="w-full cursor-pointer flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 text-xs text-gray-400 hover:text-gray-200 transition-colors">
                                    <span class="flex items-center gap-1.5">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line>
                                        </svg>
                                        <span>Parameters</span>
                                        <span id="paramsCount" class="text-[10px] bg-dark-500 px-1.5 py-0.5 rounded-full font-mono">0</span>
                                    </span>
                                    <svg id="paramsChevron" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="transition-transform duration-200">
                                        <polyline points="6 9 12 15 18 9"></polyline>
                                    </svg>
                                </button>
                                <div id="paramsBody" class="params-body no-scrollbar"><div id="paramsContainer" class="px-2 sm:px-3 pb-2 sm:pb-3 space-y-1.5 sm:space-y-2"></div></div>
                            </div>
                        </div>

                        <div id="sendRow" class="mt-2 sm:mt-3 mb-4 md:mb-0 pb-[env(safe-area-inset-bottom)] flex flex-col md:flex-row items-center gap-2 sm:gap-4 flex-shrink-0">
                            <button id="sendBtn" disabled aria-disabled="true" class="w-full md:flex-1 text-black font-semibold py-2 sm:py-2.5 px-5 sm:px-6 rounded-lg text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer outline-none focus:outline-none active:outline-none opacity-50 cursor-not-allowed">
                                <span class="send-label">Send</span><span class="send-arrow">➜</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <aside id="categoryTabsDesktop" class="hidden xl:block category-tabs overflow-y-auto flex-shrink-0 xl:h-full min-h-0 border-l border-dark-700 xl:pl-3 pb-1.5 no-scrollbar">
                <div class="rail-label text-[10px] font-semibold uppercase tracking-widest text-gray-400 px-1 mb-2">Category</div>
                <nav id="categoryTabsDesktopNav" class="flex flex-col gap-1" aria-label="Endpoint categories"></nav>
            </aside>
        </div>
        <div id="paletteOverlay" class="palette-overlay" hidden>
            <div class="palette-box" role="dialog" aria-modal="true" aria-label="Jump to endpoint">
                <input id="paletteInput" type="text" placeholder="Jump to endpoint… (all categories)" spellcheck="false" autocomplete="off" aria-label="Jump to endpoint" />
                <div id="paletteList" role="listbox" aria-label="Matching endpoints"></div>
                <div class="palette-hint">↑↓ navigate · Enter select · Esc close</div>
            </div>
        </div>
        </section>
    </div>
    </main>`;
};

initSPA();

let endpoints = {
  search: [],
  suggestion: [],
  profile: [],
  lyrics: [],
  tools: [],
  discord_tools: [],
  info: [],
  download: [],
  music: [],
};

let currentCategory = "search";
let uptimeRevealed = false;
let currentEndpoint = null;
let isLoading = false;
let lastRawResponse = "";
let hasMediaResponse = false;
let isCoolingDown = false;

const apiBaseUrl = window.API_BASE_URL;
const endpointCategories = Object.keys(endpoints);

function normalizeEndpointPayload(payload) {
  const root = Array.isArray(payload)
    ? payload.find((item) => item && typeof item === "object" && (item.routes || item.endpoints || item.playgroundRoutes))
    : payload;
  const raw = root?.playgroundRoutes || root?.endpoints || root?.routes || payload?.playgroundRoutes || payload?.endpoints || payload?.routes;
  if (!raw || typeof raw !== "object") return null;

  const normalized = {};
  let found = false;
  for (const category of endpointCategories) {
    const categoryRoutes = raw[category];
    const alreadyFlat = Array.isArray(categoryRoutes) && categoryRoutes.every((ep) => ep && typeof ep.path === "string");
    normalized[category] = categoryRoutes ? (alreadyFlat ? categoryRoutes : flattenRoutes(categoryRoutes)) : [];
    if (normalized[category].length > 0) found = true;
  }
  return found ? normalized : null;
}



const CATEGORIES = [
  ["search", "Search"],
  ["suggestion", "Suggestion"],
  ["profile", "Profile"],
  ["lyrics", "Lyrics"],
  ["tools", "Tools"],
  ["discord_tools", "Discord"],
  ["info", "Info"],
  ["download", "Download"],
  ["music", "Music"],
];

const ALL_TAB = ["all", "All"];

function renderCategoryTabs() {
  const tabs = [ALL_TAB, ...CATEGORIES];
  const mobileNav = document.getElementById("categoryTabsMobileNav");
  const desktopNav = document.getElementById("categoryTabsDesktopNav");
  if (mobileNav) {
    mobileNav.innerHTML = tabs
      .map(
        ([key, label]) =>
          `<button class="tab-btn cursor-pointer px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border border-dark-500 text-gray-300 hover:border-gray-500 whitespace-nowrap" data-category="${key}">${label}</button>`,
      )
      .join("");
  }
  if (desktopNav) {
    desktopNav.innerHTML = tabs
      .map(
        ([key, label]) =>
          `<button class="tab-btn cursor-pointer block w-full text-left px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-dark-500 text-gray-300 hover:border-gray-500 hover:text-white whitespace-nowrap transition-colors" data-category="${key}">${label}</button>`,
      )
      .join("");
  }
}

function humanizeEndpoint(path) {
  const seg = String(path || "").split("/").filter(Boolean).pop() || String(path || "");
  return seg
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}


const DISCORD_RESOURCE_RULES = [
  [/^voice(\/|$)/i, "Voice"],
  [/webhook/i, "Webhook"],
  [/member/i, "Member"],
  [/channel/i, "Channel"],
  [/role/i, "Role"],
  [/invite/i, "Invite"],
  [/sticker/i, "Sticker"],
  [/message/i, "Message"],
];

function endpointGroup(category, path) {
  const segs = String(path || "").split("/").filter(Boolean);
  if (category === "discord_tools") {
    const rest = segs.slice(2).join("/");
    for (const [re, label] of DISCORD_RESOURCE_RULES) {
      if (re.test(rest)) return label;
    }
    return "Server";
  }
  const key = segs[1] || "Other";
  return key.charAt(0).toUpperCase() + key.slice(1);
}

function groupedEndpoints(list, category) {
  const buckets = new Map();
  for (const ep of list) {
    const g = endpointGroup(category, ep.path);
    if (!buckets.has(g)) buckets.set(g, []);
    buckets.get(g).push(ep);
  }
  const out = [];
  const other = [];
  for (const [name, items] of buckets) {
    if (items.length < 2) other.push(...items);
    else out.push({ name, items });
  }
  if (other.length) out.push({ name: "Other", items: other });
  return out;
}

function endpointMatches(ep, q) {
  const query = String(q || "").trim().toLowerCase();
  if (!query) return true;
  const hay = (ep.path + " " + humanizeEndpoint(ep.path)).toLowerCase();
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((tok) => hay.includes(tok));
}

function fuzzyScore(query, text) {
  const q = String(query || "").toLowerCase();
  const t = String(text || "").toLowerCase();
  if (!q) return 1;
  let score = 0;
  let ti = 0;
  let consec = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const idx = t.indexOf(q[qi], ti);
    if (idx === -1) return -1;
    if (idx === ti) {
      consec++;
      score += 2 + consec;
    } else {
      consec = 0;
      score += 1;
      if (idx === 0 || /[\s/_-]/.test(t[idx - 1])) score += 2;
    }
    ti = idx + 1;
  }
  return score;
}

let epSearchText = "";
let epActiveIndex = -1;
let visibleEndpoints = [];
let visibleEpCats = [];
let collapsedGroups = new Set();
let showAllEndpoints = true;

const endpointSearchInput = document.getElementById("endpointSearch");
const endpointSearchCount = document.getElementById("endpointSearchCount");
const paletteOverlay = document.getElementById("paletteOverlay");
const paletteInput = document.getElementById("paletteInput");
const paletteList = document.getElementById("paletteList");

let paletteOpen = false;
let paletteItems = [];
let paletteIndex = 0;

const PG_STATE_KEY = "vgjr-playground";

function persistPlaygroundState() {
  try {
    sessionStorage.setItem(
      PG_STATE_KEY,
      JSON.stringify({
        category: currentCategory,
        path: currentEndpoint?.path || null,
        search: epSearchText,
        showAll: showAllEndpoints,
        collapsed: [...collapsedGroups],
      }),
    );
  } catch {}
}

function loadPlaygroundState() {
  try {
    const raw = sessionStorage.getItem(PG_STATE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || typeof s !== "object") return null;
    return s;
  } catch {
    return null;
  }
}

function restorePlaygroundState() {
  const s = loadPlaygroundState();
  if (!s) return;
  if (typeof s.category === "string" && endpoints[s.category]) currentCategory = s.category;
  if (typeof s.search === "string" && endpointSearchInput) {
    epSearchText = s.search;
    endpointSearchInput.value = s.search;
  }
  if (typeof s.showAll === "boolean") showAllEndpoints = s.showAll;
  if (Array.isArray(s.collapsed)) collapsedGroups = new Set(s.collapsed.filter((x) => typeof x === "string"));
}

function setEndpointSearch(text, opts) {
  epSearchText = String(text ?? "");
  if (endpointSearchInput && endpointSearchInput.value !== epSearchText) endpointSearchInput.value = epSearchText;
  if (!opts || opts.render !== false) renderEndpoints();
  persistPlaygroundState();
}

function selectEndpoint(ep, category) {
  if (!ep || isVerifying()) return false;
  if (currentEndpoint && currentEndpoint.path === ep.path && (!category || category === currentCategory)) return true;
  if (!confirmDiscardParams()) return false;
  if (category && category !== currentCategory) {
    currentCategory = category;
    setActiveCategoryTab();
  }
  currentEndpoint = ep;
  urlInput.value = buildEndpointUrl(ep);
  adjustHeight();
  if (showAllEndpoints) {
    const catLabel = (CATEGORIES.find((c) => c[0] === currentCategory) || [null, currentCategory])[1];
    collapsedGroups.delete("all/" + catLabel);
  } else {
    collapsedGroups.delete(currentCategory + "/" + endpointGroup(currentCategory, ep.path));
  }
  renderEndpoints();
  renderParams();
  persistPlaygroundState();
  return true;
}

function visibleButtons() {
  return [...endpointsList.querySelectorAll(".endpoint-item")];
}

function paintKbActive(scroll) {
  const btns = visibleButtons();
  btns.forEach((b) => b.classList.remove("kb-active"));
  const btn = btns[epActiveIndex];
  if (btn) {
    btn.classList.add("kb-active");
    if (scroll !== false) btn.scrollIntoView({ block: "nearest" });
  }
}

function moveKbActive(delta) {
  const btns = visibleButtons();
  if (!btns.length) return;
  let idx = btns.findIndex((b) => b.classList.contains("kb-active"));
  if (idx === -1) idx = delta > 0 ? 0 : btns.length - 1;
  else idx = Math.max(0, Math.min(btns.length - 1, idx + delta));
  btns.forEach((b) => b.classList.remove("kb-active"));
  btns[idx].classList.add("kb-active");
  btns[idx].scrollIntoView({ block: "nearest" });
  epActiveIndex = parseInt(btns[idx].dataset.index);
}

function activateKbSelection() {
  const ep = visibleEndpoints[epActiveIndex];
  if (ep) selectEndpoint(ep, visibleEpCats[epActiveIndex] || currentCategory);
}

function allEndpointsFlat() {
  const out = [];
  for (const [cat] of CATEGORIES) {
    for (const ep of endpoints[cat] || []) out.push({ ep, category: cat });
  }
  return out;
}

function openPalette() {
  if (paletteOpen || isVerifying() || activePage !== "playground") return;
  paletteOpen = true;
  paletteOverlay.hidden = false;
  paletteInput.value = "";
  renderPalette("");
  setTimeout(() => paletteInput.focus(), 0);
}

function closePalette() {
  if (!paletteOpen) return;
  paletteOpen = false;
  paletteOverlay.hidden = true;
}

function renderPalette(q) {
  const query = String(q || "").trim();
  let scored = allEndpointsFlat().map((item) => ({
    item,
    score: query ? fuzzyScore(query, item.category + " " + item.ep.path + " " + humanizeEndpoint(item.ep.path)) : 1,
  }));
  if (query) scored = scored.filter((s) => s.score >= 0);
  scored.sort((a, b) => b.score - a.score);
  paletteItems = scored.slice(0, 15).map((s) => s.item);
  paletteIndex = 0;
  if (!paletteItems.length) {
    paletteList.innerHTML = `<div class="palette-empty">No matches</div>`;
    return;
  }
  paletteList.innerHTML = paletteItems
    .map(
      (it, i) => `
    <button class="palette-item${i === paletteIndex ? " pal-active" : ""}" data-pi="${i}" role="option" aria-selected="${i === paletteIndex}">
      <span class="pal-cat">${escapeHTML(it.category.replace(/_/g, " "))}</span>
      <span class="pal-label">${escapeHTML(humanizeEndpoint(it.ep.path))}</span>
      <span class="pal-path">${escapeHTML(it.ep.path)}</span>
    </button>`,
    )
    .join("");
  paletteList.querySelectorAll(".palette-item").forEach((btn) => {
    btn.addEventListener("click", () => choosePaletteItem(parseInt(btn.dataset.pi)));
    btn.addEventListener("mousemove", () => {
      const i = parseInt(btn.dataset.pi);
      if (paletteIndex !== i) {
        paletteIndex = i;
        paintPaletteActive();
      }
    });
  });
}

function paintPaletteActive() {
  paletteList.querySelectorAll(".palette-item").forEach((btn) => {
    const on = parseInt(btn.dataset.pi) === paletteIndex;
    btn.classList.toggle("pal-active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
  });
  const active = paletteList.querySelector(".palette-item.pal-active");
  if (active) active.scrollIntoView({ block: "nearest" });
}

function choosePaletteItem(i) {
  const it = paletteItems[i];
  if (!it) return;
  closePalette();
  if (selectEndpoint(it.ep, it.category)) endpointPane.scrollTo({ top: 0 });
}

function isEditableTarget(t) {
  return (
    t instanceof Element &&
    (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.tagName === "BUTTON" || t.tagName === "A" || t.isContentEditable)
  );
}

if (endpointSearchInput) {
  endpointSearchInput.addEventListener("input", () => {
    epSearchText = endpointSearchInput.value;
    renderEndpoints();
    persistPlaygroundState();
  });
  endpointSearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setEndpointSearch("");
      endpointSearchInput.blur();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      moveKbActive(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const first = visibleButtons()[0];
      if (first) {
        epActiveIndex = parseInt(first.dataset.index);
        paintKbActive(false);
        activateKbSelection();
      }
    }
  });
}

if (paletteInput) {
  paletteInput.addEventListener("input", () => renderPalette(paletteInput.value));
  paletteInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      paletteIndex = Math.min(paletteItems.length - 1, paletteIndex + 1);
      paintPaletteActive();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      paletteIndex = Math.max(0, paletteIndex - 1);
      paintPaletteActive();
    } else if (e.key === "Enter") {
      e.preventDefault();
      choosePaletteItem(paletteIndex);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closePalette();
    }
  });
}

if (paletteOverlay) {
  paletteOverlay.addEventListener("mousedown", (e) => {
    if (e.target === paletteOverlay) closePalette();
  });
}

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (paletteOpen) closePalette();
    else openPalette();
    return;
  }
  if (e.key === "Escape") {
    if (paletteOpen) {
      e.preventDefault();
      closePalette();
    } else if (document.activeElement === endpointSearchInput && epSearchText) {
      e.preventDefault();
      setEndpointSearch("");
    }
    return;
  }
  if (paletteOpen || isVerifying() || isEditableTarget(e.target)) return;
  if (e.key === "/") {
    e.preventDefault();
    if (endpointSearchInput) endpointSearchInput.focus();
    return;
  }
  if (e.key === "j" || e.key === "k" || e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!visibleButtons().length) return;
    e.preventDefault();
    moveKbActive(e.key === "j" || e.key === "ArrowDown" ? 1 : -1);
    return;
  }
  if (e.key === "Enter" && epActiveIndex >= 0) {
    e.preventDefault();
    activateKbSelection();
  }
});

renderCategoryTabs();

const urlInput = document.getElementById("urlInput");
const copyBtn = document.getElementById("copyBtn");
const copyResponseBtn = document.getElementById("copyResponseBtn");
const clearResponseBtn = document.getElementById("clearResponseBtn");
const sendBtn = document.getElementById("sendBtn");
const sendBtnLabel = sendBtn.querySelector(".send-label");
sendBtn.disabled = true;
sendBtn.classList.add("opacity-50", "cursor-not-allowed");
sendBtn.classList.remove("opacity-70");
const responseArea = document.getElementById("responseArea");
const statusText = { textContent: "", className: "" };

const workspaceGrid = document.getElementById("workspaceGrid");
const endpointPane = document.getElementById("endpointPane");
const endpointsList = document.getElementById("endpointsList");
const tabBtns = document.querySelectorAll(".tab-btn");
const categoryTabs = document.querySelectorAll(".category-tabs");
const urlBar = document.getElementById("urlBar");
const responseHeader = document.getElementById("responseHeader");
const responseTitle = document.getElementById("responseTitle");
const responseTitleNext = document.getElementById("responseTitleNext");
const responseActions = document.getElementById("responseActions");

let slideAnimTimeout = null;

const STATUS_BASE_CLASS = "absolute inset-0 flex items-center";
const statusTextWrap = document.getElementById("statusTextWrap");
const statusSizer = document.getElementById("statusSizer");

// One rAF pass per frame: all geometry reads first, then all style writes.
const layoutJobs = new Map();
const layoutPending = new Set();
const layoutCtx = {};
let layoutRafId = null;

function defineLayoutJob(name, read, write) {
  layoutJobs.set(name, { read, write });
}

function requestLayout(name) {
  if (!layoutJobs.has(name)) return;
  layoutPending.add(name);
  if (layoutRafId !== null) return;
  layoutRafId = requestAnimationFrame(() => {
    layoutRafId = null;
    const jobs = [];
    layoutPending.forEach((name) => jobs.push(layoutJobs.get(name)));
    layoutPending.clear();
    // READ PHASE - cache all measurements before touching the DOM.
    for (const job of jobs) job.read(layoutCtx);
    // WRITE PHASE - apply all pending style changes from cached values.
    for (const job of jobs) job.write(layoutCtx);
  });
}

function cancelLayout(name) {
  layoutPending.delete(name);
}

defineLayoutJob(
  "statusWidth",
  (ctx) => {
    ctx.statusWidth = statusSizer ? statusSizer.offsetWidth : null;
  },
  (ctx) => {
    if (statusTextWrap && ctx.statusWidth !== null) statusTextWrap.style.width = ctx.statusWidth + "px";
  },
);

function syncStatusWidth() {
  requestLayout("statusWidth");
}

function slideStatusText(text, className) {
  if (slideAnimTimeout) clearTimeout(slideAnimTimeout);
  if (statusSizer) statusSizer.textContent = text;
  syncStatusWidth();
  if (!responseTitleNext) {
    responseTitle.textContent = text;
    responseTitle.className = `${STATUS_BASE_CLASS} ${className}`;
    return;
  }

  responseTitleNext.textContent = text;
  responseTitleNext.className = `${STATUS_BASE_CLASS} ${className}`;
  responseTitleNext.style.display = "";
  responseTitleNext.classList.add("status-slide-in");
  responseTitle.classList.add("status-slide-out");

  slideAnimTimeout = setTimeout(() => {
    responseTitle.textContent = text;
    responseTitle.className = `${STATUS_BASE_CLASS} ${className}`;
    responseTitle.classList.remove("status-slide-out");
    responseTitleNext.style.display = "none";
    responseTitleNext.classList.remove("status-slide-in");
  }, 200);
}

function setStatus(dotColor, text, textClass, shimmer = false) {
  const shimmerClass = shimmer ? " waiting-loading" : "";
  statusText.textContent = text;
  statusText.className = textClass + shimmerClass;
  slideStatusText(text, "font-semibold " + textClass + shimmerClass);
}

function setStatusInstant(dotColor, text, textClass, shimmer = false) {
  if (slideAnimTimeout) clearTimeout(slideAnimTimeout);
  slideAnimTimeout = null;
  if (statusSizer) statusSizer.textContent = text;
  syncStatusWidth();
  const shimmerClass = shimmer ? " waiting-loading" : "";
  statusText.textContent = text;
  statusText.className = textClass + shimmerClass;
  responseTitle.textContent = text;
  responseTitle.className = `${STATUS_BASE_CLASS} font-semibold ${textClass}${shimmerClass}`;
  responseTitle.classList.remove("status-slide-out");
  if (responseTitleNext) {
    responseTitleNext.style.display = "none";
    responseTitleNext.classList.remove("status-slide-in");
  }
}

const sendRow = document.getElementById("sendRow");
const paramsPanel = document.getElementById("paramsPanel");
const paramsToggle = document.getElementById("paramsToggle");
const paramsBody = document.getElementById("paramsBody");
const paramsContainer = document.getElementById("paramsContainer");
const paramsCount = document.getElementById("paramsCount");
const paramsChevron = document.getElementById("paramsChevron");

document.addEventListener("click", () => closeEnumDropdowns());
window.addEventListener("resize", () => closeEnumDropdowns());
const paramsObserver = new ResizeObserver(() => updateParamsBodyHeight());
paramsObserver.observe(paramsContainer);

const legalPages = {
  terms: {
    title: "Terms of Service",
    switchLabel: "Privacy Policy",
    switchPath: "/privacy",
    sections: [
      [
        "Acceptance",
        "By using or accessing VGJR API, the playground, or any endpoint, you agree to these Terms. If you do not agree, do not use the service.",
      ],
      [
        "Allowed Use",
        "Use the service only for personal, development, automation, or integration purposes. Any kind malicious activity and commercial purpose are not allowed.",
      ],
      [
        "Tokens and Credentials",
        "If you submit Discord tokens, webhook URLs, IDs, or other credentials, you are responsible for having permission to use them and for keeping them secure. Rotate any credential that may have been exposed.",
      ],
      [
        "Third-Party Services",
        "Endpoints may call platforms such as search engines, media services, Discord, AI providers, and public APIs. Their own terms and policies may also apply. We're not responsible their content, availability, limits, or policy changes.",
      ],
      [
        "No Warranty",
        "The service is provided as is and as available, without warranties of accuracy, uptime, security, compatibility, or fitness for a specific purpose.",
      ],
      [
        "Limitation of Liability",
        "To the maximum extent permitted by law, We are not liable for losses, damages, account actions, data loss, third-party consequences, or service interruptions caused by your use of the service.",
      ],
      [
        "Suspension or Blocking",
        "Access may be blocked, limited, or suspended if usage appears abusive, unsafe, unlawful, harmful to infrastructure, or harmful to third-party services.",
      ],
      [
        "Changes",
        "These Terms may be updated as the project changes. Continued use of the service after updates means you accept the updated Terms.",
      ],
    ],
  },
  privacy: {
    title: "Privacy Policy",
    switchLabel: "Terms of Service",
    switchPath: "/terms",
    sections: [
      [
        "Data You Provide",
        "Depending on the endpoint, you may provide search queries, URLs, prompts, text to translate, usernames, IDs, media links, Discord tokens, guild IDs, channel IDs, webhook URLs, music queries, database keys, hashes, or stored values.",
      ],
      [
        "Automatically Processed Data",
        "Standard request data may be processed, including IP address, user agent, request path, query string, headers, timestamps, response status, and diagnostic details. This may be used for operation, debugging, security, abuse prevention, and reliability.",
      ],
      [
        "How Data Is Used",
        "Data is used to provide requested API responses, call third-party services, operate Discord or music features requested by you, store values submitted to database endpoints, prevent abuse, troubleshoot issues, and improve reliability.",
      ],
      [
        "How We Handle Your Data",
        "We usually do not store your data. Most requests only act as a relay: your input is processed to complete the request, then the response is returned. Some endpoints, such as database and music features, may store data until an action deletes, clears, overwrites, or destroys it.",
      ],
      [
        "Third-Party Sharing",
        "Some endpoint inputs must be sent to third-party services to complete your request. For example, search terms may be sent to a search or media provider, Discord values may be sent to Discord APIs, and AI prompts may be sent to an AI provider.",
      ],
      [
        "Sensitive Information",
        "Avoid sending private, sensitive, or confidential information unless required for the endpoint and you understand the risk. Query strings may appear in server logs or third-party request logs.",
      ],
      [
        "Changes",
        "This Privacy Policy may be updated as the project changes. Continued use of the service after updates means you accept the updated policy.",
      ],
    ],
  },
};

let activePage = null;

function pageFromPath(pathname) {
  if (pathname === "/terms") return "terms";
  if (pathname === "/privacy") return "privacy";
  return "playground";
}

function setPageLinkState(page) {
  document.querySelectorAll(".page-link").forEach((link) => {
    const active = link.dataset.page === page;
    link.classList.toggle("active", active);
    link.classList.toggle("text-white", active);
    link.classList.toggle("text-gray-300", !active);
    link.classList.toggle("border-mint-400", active);
    link.classList.toggle("border-dark-500", !active);
    link.classList.toggle("bg-white/10", active);
  });
}

function setPlaygroundChromeVisible(visible) {
  urlBar.classList.toggle("hidden", !visible);
  categoryTabs.forEach((el) => el.classList.toggle("tabs-hidden", !visible));
  endpointPane.classList.toggle("hidden", !visible);
  workspaceGrid.style.gridTemplateColumns = visible ? "" : "minmax(0, 1fr)";
  responseHeader.classList.toggle("hidden", !visible);
  responseActions.classList.toggle("hidden", !visible);
  sendRow.classList.toggle("hidden", !visible);
}

function setScrollTrackVisible(visible) {
  const scrollTrack = document.getElementById("customScrollTrack");
  if (scrollTrack) scrollTrack.style.display = visible ? "" : "none";
}

function renderLegalPage(page) {
  const legal = legalPages[page];
  if (!legal) return;

  if (animationTimeout) clearTimeout(animationTimeout);
  endpointsList.classList.remove("is-animating");
  endpointsList.innerHTML = "";

  responseArea.classList.remove("empty-state", "font-mono");
  responseArea.classList.add("font-sans", "no-scrollbar");
  responseArea.innerHTML = `
        <section class="rounded-xl sm:rounded-2xl border border-dark-500 bg-black/30 p-5 sm:p-8 mb-4 sm:mb-5">
            <h1 class="text-3xl sm:text-5xl font-bold tracking-[-0.06em] text-white">${legal.title}</h1>
            ${legal.description ? `<p class="mt-4 text-sm sm:text-base text-gray-400 max-w-3xl">${legal.description}</p>` : ""}
        </section>

        <section class="grid gap-3 sm:gap-4">
            ${legal.sections
              .map(
                ([title, text], index) => `
                <article id="legal-section-${page}-${index}" class="rounded-xl border border-dark-500 bg-black/35 p-4 sm:p-5 scroll-mt-4">
                    <h2 class="text-sm sm:text-base font-semibold text-white mb-2"><span class="text-mint-400 font-mono">${String(index + 1).padStart(2, "0")}.</span> ${title}</h2>
                    <p class="text-sm text-gray-400 leading-6">${text}</p>
                </article>
            `,
              )
              .join("")}
        </section>
    `;

  setPlaygroundChromeVisible(false);
  paramsPanel.classList.add("hidden");
  paramsBody.style.height = null;
  paramsChevron.classList.remove("rotated");
  tabBtns.forEach((btn) => btn.classList.remove("active"));
  responseTitle.textContent = legal.title;
  lastRawResponse = legal.sections
    .map(([title, text]) => `${title}\n${text}`)
    .join("\n\n");
  setScrollTrackVisible(false);
  activePage = page;
}

function renderPlaygroundPage() {
  setPlaygroundChromeVisible(true);
  responseArea.classList.add("font-mono");
  responseArea.classList.remove("font-sans", "no-scrollbar");

  if (activePage && activePage !== "playground") {
    lastRawResponse = "";
    responseArea.classList.add("empty-state");
    responseArea.innerHTML = DEFAULT_RESPONSE_HTML;
    setStatus("gray-500", "Idle", "text-gray-500");
    if (currentEndpoint) {
      urlInput.value = buildEndpointUrl(currentEndpoint);
      adjustHeight();
    }
  }

  renderEndpoints();
  renderParams();
  setActiveCategoryTab();
  activePage = "playground";
  setScrollTrackVisible(true);
}

let lastRenderedPage = null;

function hasLoadedEndpoints() {
  try {
    return Object.values(endpoints).some((list) => Array.isArray(list) && list.length > 0);
  } catch {
    return false;
  }
}

function renderCurrentPage() {
  hideKeyPathPopover();
  const page = pageFromPath(window.location.pathname);
  const isLegalPage = page === "terms" || page === "privacy";
  const prevPage = lastRenderedPage;
  lastRenderedPage = page;

  document.title = isLegalPage
    ? `${legalPages[page].title} | VGJR`
    : "Playground | VGJR";
  setPageLinkState(page);

  if (isLegalPage) {
    renderLegalPage(page);
    responseArea.scrollTop = 0;
  } else {
    renderPlaygroundPage();
    if (prevPage && prevPage !== "playground" && !hasLoadedEndpoints()) refreshEndpointsFromJson();
  }
  updateConnectionUI();
}

function isVerifying() {
  return statusText && statusText.textContent === "Verifying";
}

function isBusy() {
  return isLoading || isCoolingDown || turnstileRendered || !!document.getElementById("turnstileWidget") || isVerifying() || (statusText && statusText.textContent === "Connecting");
}

document.addEventListener("click", (event) => {
  const clickTarget = event.target instanceof Element ? event.target : null;
  const link = clickTarget?.closest("[data-page-link]");
  if (!link) return;

  if (isVerifying()) {
    event.preventDefault();
    return;
  }

  const href = link.getAttribute("href");
  if (!href) return;

  const targetUrl = new URL(href, window.location.origin);
  if (targetUrl.origin !== window.location.origin) return;

  const nextPage = pageFromPath(targetUrl.pathname);
  if (!["playground", "terms", "privacy"].includes(nextPage)) return;

  event.preventDefault();
  const isLeavingPlayground = window.location.pathname !== targetUrl.pathname && pageFromPath(window.location.pathname) === "playground";
  if (isLeavingPlayground && !confirmDiscardParams()) return;
  if (isLeavingPlayground) clearAllInputs();
  if (targetUrl.pathname !== window.location.pathname) {
    history.pushState({}, "", targetUrl.pathname);
  }
  renderCurrentPage();
});

window.addEventListener("popstate", () => {
  if (isVerifying()) {
    history.pushState(null, "", window.location.pathname);
    return;
  }
  renderCurrentPage();
});

let paramsOpen = window.innerWidth >= 768;
let currentParams = [];

urlInput.value = apiBaseUrl + (apiBaseUrl.endsWith("/") ? "" : "/");

defineLayoutJob(
  "urlHeight",
  (ctx) => {
    if (!urlInput) return;
    // Measurement setup: restoring "auto" is required to read the natural
    // content height. This stays in the read phase so the final height/overflow
    // writes happen together with all other pending style changes.
    urlInput.style.height = "auto";
    ctx.urlScrollHeight = urlInput.scrollHeight;
  },
  (ctx) => {
    if (!urlInput || ctx.urlScrollHeight === undefined) return;
    const newHeight = Math.min(ctx.urlScrollHeight, 100);
    urlInput.style.height = newHeight + "px";
    urlInput.style.overflowY = ctx.urlScrollHeight > 100 ? "auto" : "hidden";
  },
);

function adjustHeight() {
  requestLayout("urlHeight");
}

adjustHeight();
urlInput.addEventListener("input", adjustHeight);
urlInput.addEventListener("focus", adjustHeight);
window.addEventListener("resize", adjustHeight);

function updateStatusUI(ok, status, duration) {
  slideStatusText(`${status} • ${duration}ms`, "font-semibold text-gray-400");
  statusText.textContent = ok ? "OK" : "Error";
  statusText.className = ok ? "text-mint-400" : "text-red-400";
}

function routeToEndpoint(route, types = []) {
  const parts = route.split("?");
  return {
    path: parts[0],
    query: parts.length > 1 ? "?" + parts[1] : "",
    types: Array.isArray(types)
      ? types.filter((type) => typeof type === "string")
      : [],
  };
}

function flattenRoutes(obj) {
  let flatResults = [];
  if (Array.isArray(obj)) {
    if (typeof obj[0] === "string") {
      return [routeToEndpoint(obj[0], obj.slice(1))];
    }

    return obj
      .map((item) => {
        if (typeof item === "string") {
          return routeToEndpoint(item);
        } else if (Array.isArray(item) && typeof item[0] === "string") {
          return routeToEndpoint(item[0], item.slice(1));
        } else if (typeof item === "object" && item !== null) {
          return flattenRoutes(item);
        }
        return null;
      })
      .flat()
      .filter(Boolean);
  } else if (typeof obj === "object" && obj !== null) {
    for (const key in obj) {
      const childResults = flattenRoutes(obj[key]);
      flatResults = flatResults.concat(childResults);
    }
  }
  return flatResults;
}

function triggerSendButtonAnimation() {
  sendBtn.classList.remove("send-clicked");
  void sendBtn.offsetWidth;
  sendBtn.classList.add("send-clicked");
  setTimeout(() => sendBtn.classList.remove("send-clicked"), 240);
}

function setSendButtonLabel(text) {
  sendBtnLabel.textContent = text;
}

function restoreSendButtonState() {
  if (!hasLoadedEndpoints()) {
    sendBtn.disabled = true;
    sendBtn.classList.add("opacity-50", "cursor-not-allowed");
    sendBtn.classList.remove("opacity-70");
    return;
  }
  sendBtn.classList.remove("opacity-50", "cursor-not-allowed", "opacity-70");
  sendBtn.disabled = false;
  sendBtn.style.filter = "";
}

function hasConnection() {
  return navigator.onLine !== false;
}

function updateConnectionUI() {
  if (!hasConnection()) {
    setSendButtonLabel("No Connection");
    sendBtn.classList.add("opacity-50", "cursor-not-allowed");
    sendBtn.classList.remove("opacity-70");

    if (!isLoading) setStatus("red-500", "Offline", "text-red-400");
    return false;
  }

  if (!isLoading && !isCoolingDown && statusText.textContent !== "Connecting") {
    setSendButtonLabel("Send");
    restoreSendButtonState();

    if (statusText.textContent === "Offline") setStatus("gray-500", "Idle", "text-gray-500");
  }
  return true;
}

function removeOfflinePlayground() {
  if (!("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.getRegistrations?.().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    }).catch(() => {});
  });
}

removeOfflinePlayground();

async function renderBlobMedia(response, startTime, buildTag) {
  const blob = await response.blob();
  const duration = Math.round(performance.now() - startTime);
  updateStatusUI(response.ok, response.status, duration);
  const url = URL.createObjectURL(blob);

  lastRawResponse = "";
  hasMediaResponse = true;

  responseArea.classList.add("empty-state");
  responseArea.innerHTML = `<div class="w-full h-full flex items-center justify-center p-4">${buildTag(url)}</div>`;
}

const JSON_WORKER_THRESHOLD = 50000;

let _jsonWorker = null;
let _jsonWorkerReqId = 0;
const _jsonWorkerPending = new Map();

function getJsonWorker() {
  if (_jsonWorker) return _jsonWorker;
  const workerSrc = `
    self.onmessage = (e) => {
      const { id, text } = e.data;
      try {
        const data = JSON.parse(text);
        if (data !== null && typeof data === "object") {
          self.postMessage({ id, isJson: true, formatted: JSON.stringify(data, null, 1) });
        } else {
          self.postMessage({ id, isJson: false, formatted: String(data) });
        }
      } catch {
        self.postMessage({ id, isJson: false, formatted: null });
      }
    };
  `;
  const blob = new Blob([workerSrc], { type: "application/javascript" });
  _jsonWorker = new Worker(URL.createObjectURL(blob));
  _jsonWorker.onmessage = (e) => {
    const { id, isJson, formatted } = e.data;
    const resolve = _jsonWorkerPending.get(id);
    if (resolve) {
      _jsonWorkerPending.delete(id);
      resolve({ isJson, formatted });
    }
  };
  _jsonWorker.onerror = () => {
    for (const resolve of _jsonWorkerPending.values()) {
      resolve({ isJson: false, formatted: null });
    }
    _jsonWorkerPending.clear();
    _jsonWorker = null;
  };
  return _jsonWorker;
}

function parseJsonSync(text) {
  try {
    const data = JSON.parse(text);
    if (data !== null && typeof data === "object") {
      return { isJson: true, formatted: JSON.stringify(data, null, 1) };
    }
    return { isJson: false, formatted: String(data) };
  } catch {
    return { isJson: false, formatted: null };
  }
}

function parseAndFormatJSON(text) {
  if (text.length < JSON_WORKER_THRESHOLD || typeof Worker === "undefined") {
    return Promise.resolve(parseJsonSync(text));
  }

  try {
    const worker = getJsonWorker();
    const id = ++_jsonWorkerReqId;
    return new Promise((resolve) => {
      _jsonWorkerPending.set(id, resolve);
      worker.postMessage({ id, text });
    });
  } catch {
    return Promise.resolve(parseJsonSync(text));
  }
}

let eagleToken = null;

async function openMusicVerification(path) {
  let verifyUrl = null;
  try {
    const parsed = new URL(path, location.origin);
    if (parsed.origin === location.origin && path?.startsWith("/")) verifyUrl = parsed.pathname + parsed.search + parsed.hash;
  } catch {}
  if (!verifyUrl) throw new Error("Invalid verification path");
  setStatus("yellow-400", "Verifying", "text-yellow-400");
  const width = 480;
  const height = 600;
  const left = Math.round(window.screenX + (window.outerWidth - width) / 2);
  const top = Math.round(window.screenY + (window.outerHeight - height) / 2);
  const popup = window.open(verifyUrl, "_blank", `popup,width=${width},height=${height},left=${left},top=${top}`);
  if (!popup) throw new Error("Popup blocked — allow popups for this site and retry");
  const channel = new BroadcastChannel("vgjr-music-verify");
  return await new Promise((resolve, reject) => {
    let settled = false;
    let intervalId = null;
    let timeoutId = null;
    const cleanup = () => {
      channel.removeEventListener("message", onMessage);
      channel.close();
      if (intervalId !== null) clearInterval(intervalId);
      if (timeoutId !== null) clearTimeout(timeoutId);
    };
    const finish = (error, token) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) {
        try { popup.close(); } catch {}
        reject(error);
      } else {
        resolve(token);
      }
    };
    const onMessage = (event) => {
      if (event.data?.type !== "music-vs-verified" || typeof event.data.token !== "string") return;
      finish(null, event.data.token);
    };
    channel.addEventListener("message", onMessage);
    let closeDetected = false;
    intervalId = setInterval(() => {
      if (popup.closed && !closeDetected) {
        closeDetected = true;
        setTimeout(() => finish(new Error("Verification window was closed")), 400);
      }
    }, 500);
    timeoutId = setTimeout(() => finish(new Error("Verification timed out")), 60000);
  });
}

async function performRequest(targetUrl, retryCount = 0, vsPopupRetried = false) {
  if (retryCount === 0 && isBusy()) return null;
  if (retryCount === 0 && !hasConnection()) {
    updateConnectionUI();
    return null;
  }

  if (retryCount === 0) {
    isLoading = true;
    setSendButtonLabel("Loading...");
    sendBtn.classList.add("opacity-70");
    responseArea.classList.add("empty-state");
    responseArea.innerHTML = "";
    hideKeyPathPopover();

    let requestPath = "";
    try {
      requestPath = new URL(targetUrl).pathname;
    } catch {}
    if (requestPath.startsWith("/tools/ai-image/") || requestPath.startsWith("/download/")) {
      responseArea.innerHTML = `<div class="ai-image-skeleton-wrap w-full h-full flex items-center justify-center p-4"><div class="ai-image-skeleton"></div></div>`;
    }

    setStatus("yellow-400", "Fetching", "text-yellow-400");
  }

  let resultData = null;
  let response = null;

  try {
    const startTime = performance.now();
    const parseUrl = new URL(targetUrl);
    const headers = {
      Accept: "application/json",
    };
    if (eagleToken && parseUrl.pathname.startsWith("/music/")) headers["x-eagle-token"] = eagleToken;
    const isDownload = parseUrl.pathname.startsWith("/download/");
    const fetchOptions = { headers, mode: "same-origin", referrerPolicy: "same-origin", redirect: isDownload ? "manual" : undefined };
    let fetchUrl = targetUrl;
    try {
      fetchUrl = await j9ls(targetUrl, headers);
    } catch {}
    response = await fetch(fetchUrl, fetchOptions);
    if (response.status === 412 && retryCount < 2) {
      const vsToken = (response.headers.get("link") || "").match(/<\/?\?vs=([^>]+)>/)?.[1] ?? "";
      setStatus("yellow-400", "Verifying", "text-yellow-400");
      await new Promise((resolve) => {
        const hasXf = () => /(?:^|;\s*)xf=/.test(document.cookie);
        if (hasXf()) return resolve();
        let ticks = 0;
        let fetched = false;
        const iv = setInterval(async () => {
          if (hasXf()) {
            clearInterval(iv);
            clearTimeout(to);
            return resolve();
          }
          if (!fetched && ++ticks >= 3 && vsToken) {
            fetched = true;
            try {
              await fetch(new URL(`/?vs=${vsToken}`, fetchUrl).href, fetchOptions);
            } catch {}
          }
        }, 400);
        const to = setTimeout(() => {
          clearInterval(iv);
          resolve();
        }, 3000);
      });
      return await performRequest(targetUrl, retryCount + 1);
    }
    setStatusInstant("blue-400", "Rendering", "text-gray-400", true);

    let duration;
    let preParsedJson = null;
    let hasPreParsedJson = false;

    if (isDownload) {
      const contentType = response.headers.get("content-type") || "";

      if (contentType === "application/json") {
        try {
          const text = await response.clone().text();
          preParsedJson = JSON.parse(text);
          hasPreParsedJson = true;
          const json = preParsedJson;
          if (json.url && json.type) {
            const mediaUrl = json.url;
            const isVideo = json.type === "video";
            const isAudio = json.type === "audio";

            duration = Math.round(performance.now() - startTime);
            updateStatusUI(true, 200, duration);

            isLoading = false;
            setSendButtonLabel("Send");
            sendBtn.classList.remove("opacity-70");
            statusText.textContent = response.status.toString();
            statusText.className = "text-mint-400";
            lastRawResponse = "";
            hasMediaResponse = true;

            responseArea.classList.add("empty-state");
            const mediaTag = isVideo
              ? `<video src="${escapeAttribute(mediaUrl)}" controls class="max-w-full max-h-full rounded-lg shadow-lg" style="object-fit: contain;"></video>`
              : isAudio
                ? `<audio src="${escapeAttribute(mediaUrl)}" controls preload="auto" class="w-full max-w-full rounded-lg shadow-lg"></audio>`
                : `<img src="${escapeAttribute(mediaUrl)}" alt="Download" class="max-w-full max-h-full rounded-lg shadow-lg" style="object-fit: contain;" />`;

            if (isAudio) {
              responseArea.innerHTML = `<div class="w-full h-full flex items-center justify-center p-4">${mediaTag}</div>`;
              return null;
            }

            const mediaProbe = document.createElement(isVideo ? "video" : "img");
            if (isVideo) mediaProbe.preload = "auto";
            let mediaSettled = false;
            const showDownloadMedia = () => {
              if (mediaSettled) return;
              if (!responseArea.querySelector(".ai-image-skeleton")) return;
              mediaSettled = true;
              responseArea.innerHTML = `<div class="w-full h-full flex items-center justify-center p-4">${mediaTag}</div>`;
            };
            mediaProbe.addEventListener(isVideo ? "loadeddata" : "load", showDownloadMedia, { once: true });
            mediaProbe.addEventListener("error", showDownloadMedia, { once: true });
            setTimeout(showDownloadMedia, 60000);
            mediaProbe.src = mediaUrl;
            return null;
          }
        } catch (e) {}
      }
    }

    const contentType = response.headers.get("content-type") || "";
    const encHeader = (response.headers.get("Content-Encoding") || "").trim();

    const nonStandardCoding = encHeader.length > 0 && !/^(gzip|deflate|br|compress)(\s*,\s*(gzip|deflate|br|compress))*$/i.test(encHeader);

    let payloadLooksTextual = false;
    if (contentType.startsWith("image/") || nonStandardCoding) {
      try {
        const probeReader = response.clone().body.getReader();
        const { value: probeChunk, done: probeDone } = await probeReader.read();
        if (!probeDone && probeChunk && probeChunk.length) {
          const f = probeChunk[0];
          if (f === 0x7b || f === 0x5b || f === 0x22) payloadLooksTextual = true;
        }
      } catch {}
    }

    if ((contentType.startsWith("image/") && !payloadLooksTextual) && !nonStandardCoding) {
      await renderBlobMedia(response, startTime, (url) =>
        `<img src="${url}" alt="API Response" class="max-w-full max-h-full rounded-lg shadow-lg" style="object-fit: contain;" />`);
    } else if (
      (contentType.startsWith("video/") ||
        contentType === "application/octet-stream") &&
      response.headers.get("x-player") !== "lavalink" &&
      !nonStandardCoding
    ) {
      await renderBlobMedia(response, startTime, (url) =>
        `<video src="${url}" controls class="max-w-full max-h-full rounded-lg shadow-lg" style="object-fit: contain;"></video>`);
    } else if (contentType.startsWith("audio/") && !nonStandardCoding) {
      await renderBlobMedia(response, startTime, (url) =>
        `<audio src="${url}" controls class="w-full max-w-full rounded-lg shadow-lg"></audio>`);
    } else {
      responseArea.classList.remove("empty-state");

      const bodyReader = response.body.getReader();
      const { value: firstChunk, done: firstDone } = await bodyReader.read();

      const isGzip = !firstDone && firstChunk && firstChunk[0] === 0x1f && firstChunk[1] === 0x8b;
      const isDeflate = !firstDone && firstChunk && firstChunk[0] === 0x78;
      const decompressFormat = isGzip ? "gzip" : isDeflate ? "deflate" : null;
      const needsDecompress = !!decompressFormat;

      const rebuiltStream = new ReadableStream({
        async start(controller) {
          if (!firstDone && firstChunk) controller.enqueue(firstChunk);
          while (true) {
            const { value, done } = await bodyReader.read();
            if (done) break;
            controller.enqueue(value);
          }
          controller.close();
        },
      });

      const finalStream = needsDecompress
        ? rebuiltStream.pipeThrough(new DecompressionStream(decompressFormat))
        : rebuiltStream;

      const streamReader = finalStream.getReader();
      const decoder = new TextDecoder();

      let text = "";

      try {
        while (true) {
          const { value, done } = await streamReader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
        }
        text += decoder.decode();
      } catch {}

      duration = Math.round(performance.now() - startTime);

      let cleanText = text.trim();
      if (cleanText.startsWith('"') && cleanText.endsWith('"')) {
        cleanText = cleanText
          .substring(1, cleanText.length - 1)
          .replace(/\\n/g, "\n")
          .replace(/\\"/g, '"');
      }

      let decryptedText = cleanText;

      const isLavalink = response.headers.get("x-player") === "lavalink";
      if (response.status === 302 && isLavalink && retryCount < 4) {
        try {
          const data = JSON.parse(decryptedText);
          if (data && data.c && Array.isArray(data.c) && data._challenge && typeof f3wn === "function") {
            responseArea.innerHTML = "";
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            );
            const zvPrism = data?.vs?.v;
            if (typeof zvPrism === "string") eagleToken = null;
            const zvLatch = typeof zvPrism === "string"
              ? openMusicVerification("/music/verify?v=" + encodeURIComponent(zvPrism))
              : null;
            const solved = await h6tq(data.c, data.d || 10);
            if (zvLatch) {
              eagleToken = await zvLatch;
            }
            if (solved) {
              return await performRequest(targetUrl, retryCount + 1);
            }
          }
        } catch {}
      } else if (response.status === 302 && isLavalink) {
        try { c5vd(); } catch {}
      }

      let formatted = text;
      let isJson = false;

      if (hasPreParsedJson) {
        const data = preParsedJson;
        if (typeof data === "object" || Array.isArray(data)) {
          formatted = JSON.stringify(data, null, 1);
          isJson = true;
        } else {
          formatted = String(data);
        }
        resultData = data;
      } else {
        const result = await parseAndFormatJSON(decryptedText);
        if (result.formatted !== null) {
          isJson = result.isJson;
          formatted = result.formatted;
        }
      }

      lastRawResponse = decryptedText;

      responseArea.innerHTML =
        '<pre style=\"white-space: pre-wrap; word-break: break-all; overflow-wrap: anywhere;\"></pre>';
      const preElement = responseArea.querySelector("pre");

      if (!isJson) {
        preElement.innerHTML = linkifyText(formatted);
        updateStatusUI(response.ok, response.status, duration);
      } else {
        const resOk = response.ok;
        const resStatus = response.status;
        const lines = formatted.split("\n");

        if (formatted.length > 5000) {
          const CHUNK_SIZE = 2000;
          const FRAME_BUDGET_MS = 12;
          const REPORT_EVERY = 2000;
          let chunkIndex = 0;
          let lastReported = 0;
          const fragments = [];

          setStatusInstant("blue-400", `Rendering (0/${lines.length} lines)`, "text-gray-400", true);

          const buildColorfulChunk = () => {
            const deadline = performance.now() + FRAME_BUDGET_MS;

            while (chunkIndex < lines.length) {
              const end = Math.min(chunkIndex + CHUNK_SIZE, lines.length);
              const chunkString = lines.slice(chunkIndex, end).join("\n");
              try {
                fragments.push(syntaxHighlight(chunkString) + (end < lines.length ? "\n" : ""));
              } catch {
                fragments.push(escapeHTML(chunkString) + (end < lines.length ? "\n" : ""));
              }
              chunkIndex = end;

              if (chunkIndex - lastReported >= REPORT_EVERY || chunkIndex >= lines.length) {
                lastReported = chunkIndex;
                setStatusInstant("blue-400", `Rendering (${chunkIndex}/${lines.length} lines)`, "text-gray-400", true);
              }

              if (performance.now() >= deadline) break;
            }

            if (chunkIndex < lines.length) {
              requestAnimationFrame(buildColorfulChunk);
            } else {
              setTimeout(() => {
                const scrollTop = preElement.scrollTop;
                preElement.innerHTML = fragments.join("");
                preElement.scrollTop = scrollTop;
                updateStatusUI(resOk, resStatus, duration);
              }, 270); // 240 + Usual JS-Frame
            }
          };

          setTimeout(() => {
            requestAnimationFrame(buildColorfulChunk);
          }, 240);
        } else {
          const CHUNK_SIZE = 200;
          let chunkIndex = 0;

          const processChunk = () => {
            if (chunkIndex >= lines.length) return;

            const deadline = performance.now() + 50;
            const fragments = [];

            while (chunkIndex < lines.length && performance.now() < deadline) {
              const end = Math.min(chunkIndex + CHUNK_SIZE, lines.length);
              const chunkLines = lines.slice(chunkIndex, end);
              const chunkString = chunkLines.join("\n");
              let highlighted;
              try {
                highlighted = syntaxHighlight(chunkString);
              } catch {
                highlighted = escapeHTML(chunkString);
              }
              fragments.push(highlighted + (end < lines.length ? "\n" : ""));
              chunkIndex = end;
            }

            if (fragments.length > 0) {
              preElement.insertAdjacentHTML("beforeend", fragments.join(""));
            }

            if (chunkIndex < lines.length) {
              requestAnimationFrame(processChunk);
            }
          };

          processChunk();
          updateStatusUI(response.ok, response.status, duration);
        }
      }
    }
  } catch (err) {
    responseArea.classList.remove("empty-state");
    responseArea.innerHTML = `<span class="text-red-400">Error: ${err.message}</span>`;
    setStatus("red-500", "Failed", "text-red-400");
  } finally {
    if (retryCount === 0) {
      isLoading = false;
      response = null;
      if (!hasConnection()) {
        isCoolingDown = false;
        updateConnectionUI();
      } else {
        setSendButtonLabel("Send");

        isCoolingDown = true;
        sendBtn.classList.add("opacity-50", "cursor-not-allowed");

        setTimeout(() => {
          isCoolingDown = false;
          updateConnectionUI();
        }, 300);
      }
    }
  }

  return resultData;
}

function parseQueryParams(queryString, types = []) {
  if (!queryString || !queryString.startsWith("?")) return [];
  const raw = queryString.substring(1);
  const params = [];
  const parts = raw.split("&");
  for (const part of parts) {
    const eqIdx = part.indexOf("=");
    const typeMeta = parseParamTypeSpec(types[params.length]);
    if (eqIdx === -1) {
      params.push({
        key: part,
        value: "",
        type: typeMeta.type,
        options: typeMeta.options,
      });
    } else {
      params.push({
        key: part.substring(0, eqIdx),
        value: decodeURIComponent(part.substring(eqIdx + 1)),
        type: typeMeta.type,
        options: typeMeta.options,
      });
    }
  }
  return params;
}

function buildQueryString(params) {
  if (params.length === 0) return "";
  const nonEmpty = params.filter((p) => p.value !== "");
  if (nonEmpty.length === 0) return "";
  return (
    "?" +
    nonEmpty
      .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
      .join("&")
  );
}

function getEndpointPath(endpoint) {
  const path = endpoint?.path || "/";
  const qIdx = path.indexOf("?");
  const cleanPath = qIdx === -1 ? path : path.slice(0, qIdx);
  return cleanPath || "/";
}

function getEndpointQuery(endpoint) {
  const query = endpoint?.query || "";
  if (query) return query.startsWith("?") ? query : "?" + query;

  const path = endpoint?.path || "";
  const qIdx = path.indexOf("?");
  return qIdx === -1 ? "" : path.slice(qIdx);
}

const PARAM_TYPES = new Set([
  "string",
  "number",
  "boolean",
  "url",
  "enum",
  "enum_multi",
  "json",
]);

function parseCSVList(value) {
  return value ? value.split(",").map((v) => v.trim()).filter(Boolean) : [];
}

function parseParamTypeSpec(typeSpec) {
  const spec = String(typeSpec || "");
  const separatorIndex = spec.indexOf(":");
  const rawType = separatorIndex === -1 ? spec : spec.slice(0, separatorIndex);
  const type = PARAM_TYPES.has(rawType) ? rawType : "string";
  const options =
    (type === "enum" || type === "enum_multi") && separatorIndex !== -1
      ? parseCSVList(spec.slice(separatorIndex + 1))
      : [];

  return { type, options };
}

function normalizeParamType(typeSpec) {
  return parseParamTypeSpec(typeSpec).type;
}

function buildEndpointUrl(endpoint) {
  if (!endpoint) return apiBaseUrl;
  const cleanBase = apiBaseUrl.replace(/\/$/, "");
  const endpointPath = getEndpointPath(endpoint);
  const cleanPath = endpointPath.startsWith("/")
    ? endpointPath
    : "/" + endpointPath;
  return cleanBase + cleanPath;
}

function renderParamControl(p, i) {
  const type = normalizeParamType(p.type);
  const value = String(p.value ?? "");
  const enumOptions = Array.isArray(p.options) ? p.options : [];
  const titleAttr = enumOptions.length
    ? ` title="${escapeAttribute(enumOptions.join(", "))}"`
    : "";

  if (type === "enum" && enumOptions.length) {
    const optionValues =
      value && !enumOptions.includes(value)
        ? [value, ...enumOptions]
        : enumOptions;
    return `
            <div class="param-enum" data-param-index="${i}">
                <input
                    type="hidden"
                    class="param-input param-enum-value-input"
                    data-param-index="${i}"
                    value="${escapeAttribute(value)}"
                />
                <button
                    type="button"
                    class="param-enum-button"
                    id="param-control-${i}"
                    data-param-index="${i}"
                    aria-label="${escapeAttribute(p.key)}"
                    aria-haspopup="listbox"
                    aria-expanded="false"
                    ${titleAttr}
                >
                    <span class="param-enum-selected${value ? "" : " is-placeholder"}">${escapeHTML(value || "enum")}</span>
                    <span class="param-enum-arrow" aria-hidden="true">v</span>
                </button>
                <div class="param-enum-menu no-scrollbar" role="listbox" hidden>
                    <button type="button" class="param-enum-option${value === "" ? " selected" : ""}" data-value="" role="option" aria-selected="${value === "" ? "true" : "false"}">enum</button>
                    ${optionValues.map((option) => `<button type="button" class="param-enum-option${option === value ? " selected" : ""}" data-value="${escapeAttribute(option)}" role="option" aria-selected="${option === value ? "true" : "false"}">${escapeHTML(option)}</button>`).join("")}
                </div>
            </div>
        `;
  }

  if (type === "enum_multi" && enumOptions.length) {
    const selectedValues = parseCSVList(value);
    return `
            <div class="param-enum param-enum-multi" data-param-index="${i}">
                <input
                    type="hidden"
                    class="param-input param-enum-value-input"
                    data-param-index="${i}"
                    value="${escapeAttribute(value)}"
                />
                <button
                    type="button"
                    class="param-enum-button"
                    id="param-control-${i}"
                    data-param-index="${i}"
                    aria-label="${escapeAttribute(p.key)}"
                    aria-haspopup="listbox"
                    aria-expanded="false"
                    ${titleAttr}
                >
                    <span class="param-enum-selected${selectedValues.length ? "" : " is-placeholder"}">${selectedValues.length ? escapeHTML(selectedValues.join(", ")) : "enum (multi)"}</span>
                    <span class="param-enum-arrow" aria-hidden="true">v</span>
                </button>
                <div class="param-enum-menu no-scrollbar" role="listbox" hidden>
                    ${enumOptions.map((option) => {
                      const isChecked = selectedValues.includes(option) ? " checked" : "";
                      return `<button type="button" class="param-enum-option param-enum-multi-option${isChecked}" data-value="${escapeAttribute(option)}" role="option" aria-selected="${isChecked ? "true" : "false"}"><span class="param-enum-check" aria-hidden="true">${isChecked ? "\u2611" : "\u2610"}</span>${escapeHTML(option)}</button>`;
                    }).join("")}
                </div>
            </div>
        `;
  }

  return `
        <textarea
            class="param-input no-scrollbar"
            id="param-control-${i}"
            data-param-index="${i}"
            aria-label="${escapeAttribute(p.key)}"
            placeholder="${escapeAttribute(type)}"
            ${titleAttr}
            spellcheck="false"
            autocomplete="off"
            rows="1"
        >${escapeHTML(value)}</textarea>
    `;
}

function closeEnumDropdowns(exceptControl = null) {
  let changed = false;
  paramsContainer.querySelectorAll(".param-enum.open").forEach((control) => {
    if (control === exceptControl) return;
    control.classList.remove("open");
    control
      .querySelector(".param-enum-button")
      ?.setAttribute("aria-expanded", "false");
    const menu = control.querySelector(".param-enum-menu");
    if (menu) menu.hidden = true;
    changed = true;
  });
  if (changed) updateParamsBodyHeight();
}

defineLayoutJob(
  "paramsHeight",
  (ctx) => {
    const column = paramsPanel.parentElement;
    ctx.paramsColumnH = column ? column.clientHeight : 0;
    ctx.paramsContainerH = paramsContainer.offsetHeight;
    ctx.paramsVw = window.innerWidth;
    ctx.paramsVh = window.innerHeight;
  },
  (ctx) => {
    const maxH =
      ctx.paramsVw < 768 && ctx.paramsColumnH > 0
        ? Math.max(120, ctx.paramsColumnH * 0.45)
        : Math.max(140, Math.min(ctx.paramsVh * 0.32, (ctx.paramsColumnH || ctx.paramsVh) - 220));
    paramsBody.style.height = Math.min(ctx.paramsContainerH, maxH) + "px";
  },
);

function updateParamsBodyHeight() {
  if (!paramsOpen || currentParams.length === 0) return;
  requestLayout("paramsHeight");
}

function setEnumControlValue(control, value, notify = true) {
  const hiddenInput = control.querySelector(".param-enum-value-input");
  const selected = control.querySelector(".param-enum-selected");
  if (!hiddenInput || !selected) return;

  hiddenInput.value = value;
  selected.textContent = value || "enum";
  selected.classList.toggle("is-placeholder", value === "");

  control.querySelectorAll(".param-enum-option").forEach((option) => {
    const isSelected = option.dataset.value === value;
    option.classList.toggle("selected", isSelected);
    option.setAttribute("aria-selected", isSelected ? "true" : "false");
  });

  if (notify) hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
}

function setEnumMultiControlValue(control, toggleValue, notify = true) {
  const hiddenInput = control.querySelector(".param-enum-value-input");
  const selected = control.querySelector(".param-enum-selected");
  if (!hiddenInput || !selected) return;

  const current = parseCSVList(hiddenInput.value);
  const idx = current.indexOf(toggleValue);
  if (idx === -1) current.push(toggleValue);
  else current.splice(idx, 1);

  const newValue = current.join(",");
  hiddenInput.value = newValue;
  selected.textContent = newValue || "enum (multi)";
  selected.classList.toggle("is-placeholder", newValue === "");

  control.querySelectorAll(".param-enum-multi-option").forEach((option) => {
    const isChecked = current.includes(option.dataset.value);
    option.classList.toggle("checked", isChecked);
    option.setAttribute("aria-selected", isChecked ? "true" : "false");
    const check = option.querySelector(".param-enum-check");
    if (check) check.textContent = isChecked ? "\u2611" : "\u2610";
  });

  if (notify) hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
}

function syncEnumControlsFromInputs() {
  paramsContainer.querySelectorAll(".param-enum").forEach((control) => {
    const hiddenInput = control.querySelector(".param-enum-value-input");
    if (!hiddenInput) return;
    if (control.classList.contains("param-enum-multi")) {
      setEnumMultiControlValueSync(control, hiddenInput.value);
    } else {
      setEnumControlValue(control, hiddenInput.value, false);
    }
  });
}

function setEnumMultiControlValueSync(control, value) {
  const hiddenInput = control.querySelector(".param-enum-value-input");
  const selected = control.querySelector(".param-enum-selected");
  if (!hiddenInput || !selected) return;
  hiddenInput.value = value;
  const values = parseCSVList(value);
  selected.textContent = values.join(", ") || "enum (multi)";
  selected.classList.toggle("is-placeholder", values.length === 0);
  control.querySelectorAll(".param-enum-multi-option").forEach((option) => {
    const isChecked = values.includes(option.dataset.value);
    option.classList.toggle("checked", isChecked);
    option.setAttribute("aria-selected", isChecked ? "true" : "false");
    const check = option.querySelector(".param-enum-check");
    if (check) check.textContent = isChecked ? "\u2611" : "\u2610";
  });
}

function setupEnumControls() {
  paramsContainer.querySelectorAll(".param-enum").forEach((control) => {
    const button = control.querySelector(".param-enum-button");
    const menu = control.querySelector(".param-enum-menu");
    if (!button || !menu) return;

    const openMenu = () => {
      closeEnumDropdowns(control);
      control.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      menu.hidden = false;
      updateParamsBodyHeight();
    };

    const closeMenu = () => {
      control.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
      menu.hidden = true;
      updateParamsBodyHeight();
    };

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      if (control.classList.contains("open")) closeMenu();
      else openMenu();
    });

    button.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        openMenu();
        (
          menu.querySelector(".param-enum-option.selected") ||
          menu.querySelector(".param-enum-option")
        )?.focus();
      } else if (e.key === "Escape") {
        closeMenu();
      }
    });

    menu.querySelectorAll(".param-enum-option").forEach((option) => {
      const isMulti = control.classList.contains("param-enum-multi");

      option.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isMulti) {
          setEnumMultiControlValue(control, option.dataset.value || "");
        } else {
          setEnumControlValue(control, option.dataset.value || "");
          closeMenu();
          button.focus();
        }
      });

      option.addEventListener("keydown", (e) => {
        const options = Array.from(menu.querySelectorAll(".param-enum-option"));
        const currentIndex = options.indexOf(option);

        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (isMulti) {
            setEnumMultiControlValue(control, option.dataset.value || "");
          } else {
            setEnumControlValue(control, option.dataset.value || "");
            closeMenu();
            button.focus();
          }
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeMenu();
          button.focus();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          options[Math.min(currentIndex + 1, options.length - 1)]?.focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          options[Math.max(currentIndex - 1, 0)]?.focus();
        }
      });
    });
  });
}

function hasParamInputValues() {
  return Array.from(paramsContainer.querySelectorAll(".param-input")).some(
    (input) => input.value && input.value.trim() !== "",
  );
}

function clearAllInputs() {
  urlInput.value = apiBaseUrl + (apiBaseUrl.endsWith("/") ? "" : "/");
  paramsContainer.querySelectorAll(".param-input").forEach((input) => {
    input.value = "";
  });
  currentParams.forEach((p) => (p.value = ""));
  adjustHeight();
}

function confirmDiscardParams() {
  if (!hasParamInputValues()) return true;
  return window.confirm("Switch anyway?");
}

function renderParams() {
  const page = pageFromPath(window.location.pathname);
  if (page === "terms" || page === "privacy") return;
  paramsPanel.classList.remove("hidden");
  const endpointQuery = getEndpointQuery(currentEndpoint);

  if (!currentEndpoint || !endpointQuery) {
    currentParams = [];
  } else {
    currentParams = parseQueryParams(
      endpointQuery,
      currentEndpoint.types || [],
    );
  }

  hideResponseArea();

  paramsCount.textContent = currentParams.length;

  if (currentParams.length > 0) {
    try {
      const currentUrl = urlInput.value;
      const qIdx = currentUrl.indexOf("?");
      if (qIdx !== -1) {
        const currentUrlParams = parseQueryParams(currentUrl.substring(qIdx));
        for (const cp of currentParams) {
          const match = currentUrlParams.find((up) => up.key === cp.key);
          if (match && match.value) {
            cp.value = match.value;
          }
        }
      }
    } catch {}

    paramsContainer.innerHTML = currentParams
      .map(
        (p, i) => `
            <div class="param-row">
                <label class="param-label" for="param-control-${i}" title="${escapeAttribute(p.key)}">${escapeHTML(p.key)}</label>
                <div class="param-input-wrap">
                    ${renderParamControl(p, i)}
                </div>
            </div>
        `,
      )
      .join("");

    paramsContainer.querySelectorAll(".param-input").forEach((input) => {
      const updateValue = () => {
        const idx = parseInt(input.dataset.paramIndex);
        currentParams[idx].value = input.value;
        syncParamsToUrl();
      };
      input.addEventListener("input", updateValue);
      input.addEventListener("change", updateValue);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          sendBtn.click();
        }
      });
    });

    setupEnumControls();
  } else {
    paramsContainer.innerHTML =
      '<div class="text-xs text-gray-500 text-center py-2">No parameters needed.</div>';
  }

  scheduleRestoreResponseArea();

  if (currentParams.length > 0 && window.innerWidth >= 768) {
    paramsChevron.classList.add("rotated");
    paramsOpen = true;
    updateParamsBodyHeight();
  } else {
    paramsChevron.classList.remove("rotated");
    paramsOpen = false;
    paramsBody.style.height = null;
  }
}

function syncParamsToUrl() {
  const queryString = buildQueryString(currentParams);
  const cleanBase = apiBaseUrl.replace(/\/$/, "");
  const path = currentEndpoint ? getEndpointPath(currentEndpoint) : "/";
  const cleanPath = path.startsWith("/") ? path : "/" + path;

  urlInput.value = cleanBase + cleanPath + queryString;
  adjustHeight();
}

function syncUrlToParams() {
  if (currentParams.length === 0) return;
  try {
    const currentUrl = urlInput.value;
    const qIdx = currentUrl.indexOf("?");
    if (qIdx === -1) return;
    const currentUrlParams = parseQueryParams(currentUrl.substring(qIdx));
    let changed = false;
    for (const cp of currentParams) {
      const match = currentUrlParams.find((up) => up.key === cp.key);
      if (match && match.value !== cp.value) {
        cp.value = match.value;
        changed = true;
      }
    }
    if (changed) {
      paramsContainer.querySelectorAll(".param-input").forEach((input) => {
        const idx = parseInt(input.dataset.paramIndex);
        if (currentParams[idx] && input.value !== currentParams[idx].value) {
          input.value = currentParams[idx].value;
        }
      });
      syncEnumControlsFromInputs();
    }
  } catch {}
}

paramsToggle.addEventListener("click", () => {
  paramsOpen = !paramsOpen;
  paramsChevron.classList.toggle("rotated", paramsOpen);

  hideResponseArea();

  if (paramsOpen) {
    updateParamsBodyHeight();
  } else {
    closeEnumDropdowns();
    paramsBody.style.height = null;
  }

  scheduleRestoreResponseArea();
});

function selectInitialEndpointFromCurrentCategory() {
  restorePlaygroundState();
  if (endpoints[currentCategory] && endpoints[currentCategory].length > 0) {
    currentEndpoint = endpoints[currentCategory][0];
    urlInput.value = buildEndpointUrl(currentEndpoint);
    adjustHeight();

    renderEndpoints();
    renderParams();

    syncUrlToParams();
    syncParamsToUrl();
  } else {
    renderEndpoints();
    renderParams();
  }
}

function setActiveCategoryTab() {
  const effective = showAllEndpoints ? "all" : currentCategory;
  tabBtns.forEach((btn) => btn.classList.remove("active"));
  document.querySelectorAll(
    `.tab-btn[data-category="${effective}"]`
  ).forEach((btn) => btn.classList.add("active"));
}

let turnstileRendered = false;

function hideResponseArea() {
  if (lastRawResponse) responseArea.style.display = "none";
}

function restoreResponseArea() {
  if (lastRawResponse) responseArea.style.display = null;
}

function scheduleRestoreResponseArea() {
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 150;
  setTimeout(() => requestAnimationFrame(restoreResponseArea), delay);
}

// Turnstile is downloaded on demand (only when a 403 actually requires a
// challenge) instead of being pulled in on every normal playground load.
let turnstileLoadPromise = null;

function loadTurnstileScript() {
  if (window.turnstile) return Promise.resolve();
  if (turnstileLoadPromise) return turnstileLoadPromise;
  turnstileLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve() : reject(new Error("Turnstile API unavailable"));
    script.onerror = () => reject(new Error("Turnstile script failed to load"));
    document.head.appendChild(script);
  }).finally(() => {
    turnstileLoadPromise = null;
  });
  return turnstileLoadPromise;
}

function showTurnstileError(message) {
  const errEl = document.getElementById("turnstileError");
  if (errEl) {
    errEl.textContent = message;
    errEl.classList.remove("hidden");
  }
}

function showTurnstileChallenge() {
  if (turnstileRendered) return;
  turnstileRendered = true;
  isLoading = true;
  setSendButtonLabel("Send");
  sendBtn.disabled = true;
  sendBtn.classList.add("opacity-50", "cursor-not-allowed");
  sendBtn.classList.remove("opacity-70");

  setStatus("yellow-400", "Verifying", "text-yellow-400");

  responseArea.innerHTML = `
    <div class="w-full flex flex-col items-center justify-center">
      ${DEFAULT_RESPONSE_HTML}
      <div class="w-full flex flex-col items-center gap-2 pt-2 pb-3 px-4">
        <div id="turnstileWidget" class="min-h-[65px] flex items-center justify-center"></div>
        <div id="turnstileError" class="text-xs text-red-400 font-sans hidden"></div>
      </div>
    </div>`;

  const renderWidget = () => {
    const el = document.getElementById("turnstileWidget");
    if (!el || !window.turnstile) return;
    window.turnstile.render(el, {
      sitekey: window.TURNSTILE_SITE_KEY,
      theme: "dark",
      callback: async (token) => {
        turnstileRendered = false;
        responseArea.innerHTML = DEFAULT_RESPONSE_HTML;
        restoreSendButtonState();
        await refreshEndpointsFromJson(true);
      },
      "expired-callback": () => {
        const el = document.getElementById("turnstileWidget");
        if (window.turnstile && el) window.turnstile.reset(el);
      },
      "error-callback": () => {
        showTurnstileError("Challenge failed to load. Refresh to retry.");
      },
    });
  };

  loadTurnstileScript()
    .then(() => {
      // The widget placeholder may have been replaced while the script loaded.
      if (!document.getElementById("turnstileWidget")) return;
      renderWidget();
    })
    .catch(() => showTurnstileError("Could not load Turnstile. Refresh to retry."));
}

async function loadStats() {
  try {
    await r2kn();
  } catch {}
  return n8sj();
}

let initialStatsPromise = loadStats();

async function refreshEndpointsFromJson(forceFresh = false) {
  try {
    setStatus("blue-400", "Connecting", "text-gray-400");

    let statsRes = null;
    try {
      const statsPromise = forceFresh ? null : initialStatsPromise;
      initialStatsPromise = null;
      statsRes = await (statsPromise || loadStats());
      if (statsRes.status === 403) {
        if (pageFromPath(window.location.pathname) === "playground") showTurnstileChallenge();
        return false;
      }
      if (statsRes.status === 406) {
        setStatus("yellow-400", "Verifying", "text-yellow-400");
        location.reload();
        return false;
      }
      if (statsRes.ok) {
        t4bm();
        const statsRaw = new Uint8Array(await statsRes.arrayBuffer());
        const statsText = statsRaw[0] === 0x1f && statsRaw[1] === 0x8b
          ? await new Response(new Blob([statsRaw]).stream().pipeThrough(new DecompressionStream("gzip"))).text()
          : new TextDecoder().decode(statsRaw);
        const statsPayload = JSON.parse(statsText);
        isLoading = false;
        a8zk(statsPayload[1]._build[0], statsPayload[1]._build[1]);
        setUptimeFromJsonPayload(statsPayload);

        const freshEndpoints = normalizeEndpointPayload(statsPayload);
        if (freshEndpoints) {
          const previousPath = loadPlaygroundState()?.path || currentEndpoint?.path;
          endpoints = freshEndpoints;
          const categoryList = endpoints[currentCategory] || [];
          currentEndpoint =
            (previousPath && categoryList.find((ep) => ep.path === previousPath)) ||
            categoryList[0] ||
            null;

          if (currentEndpoint) {
            urlInput.value = buildEndpointUrl(currentEndpoint);
            adjustHeight();
          }

          renderEndpoints(!endpointsLoadedOnce);
          endpointsLoadedOnce = true;
          restoreSendButtonState();
          renderParams();
          if (currentEndpoint) {
            syncUrlToParams();
            syncParamsToUrl();
          }
        }
      }
    } catch {}

    if (statusText.textContent === "Connecting") {
      setStatus("gray-500", statsRes && !statsRes.ok ? `${statsRes.status} - Failed` : "Idle", "text-gray-500");
    }
    return true;
  } catch {
    setStatus("red-500", "Failed", "text-red-400");
    restoreSendButtonState();
    return false;
  }
}

async function fetchInitialEndpoints() {
  selectInitialEndpointFromCurrentCategory();
  setActiveCategoryTab();
}

let animationTimeout = null;
let endpointsLoadedOnce = false;

function endpointSkeletonHTML() {
  const row = (w) => `<div class="ep-skeleton-row"><div class="ep-skeleton-line" style="width:${w}%"></div></div>`;
  const group = (widths) => `<div class="ep-skeleton-group" aria-hidden="true"><div class="ep-skeleton-group-head"><div class="ep-skeleton-line ep-skeleton-head-line"></div><div class="ep-skeleton-line ep-skeleton-count-line"></div></div><div class="space-y-1">${widths.map(row).join("")}</div></div>`;
  return `<div class="space-y-3" data-skeleton="true" role="status" aria-label="Loading endpoints">${group([92, 78, 85, 64])}${group([88, 71, 80])}${group([90, 68, 76, 58])}<span class="sr-only">Loading endpoints…</span></div>`;
}

function renderEndpoints(animate = false) {
  const categoryEndpoints = endpoints[currentCategory] || [];
  const q = epSearchText.trim();


  let groups = [];
  let totalCount = 0;
  visibleEndpoints = [];
  visibleEpCats = [];

  if (showAllEndpoints) {

    for (const [cat, label] of CATEGORIES) {
      const list = endpoints[cat] || [];
      totalCount += list.length;
      const matched = list.filter((ep) => endpointMatches(ep, q));
      if (!matched.length) continue;
      groups.push({ name: label, scope: "all", items: matched.map((ep) => ({ ep, cat })) });
    }
  } else {
    totalCount = categoryEndpoints.length;
    const filtered = categoryEndpoints.filter((ep) => endpointMatches(ep, q));
    for (const g of groupedEndpoints(filtered, currentCategory)) {
      groups.push({ name: g.name, scope: currentCategory, items: g.items.map((ep) => ({ ep, cat: currentCategory })) });
    }
  }
  groups.forEach((g) => g.items.forEach(({ ep, cat }) => {
    visibleEndpoints.push(ep);
    visibleEpCats.push(cat);
  }));
  const shownCount = visibleEndpoints.length;
  const indexByPath = new Map(visibleEndpoints.map((ep, i) => [ep.path, i]));

  if (endpointSearchCount) endpointSearchCount.textContent = `${shownCount}/${totalCount}`;

  let oldHTML = "";
  if (animate) {
    const currentNewLayer = endpointsList.querySelector(".swipe-layer.new");
    if (currentNewLayer) {
      oldHTML = currentNewLayer.innerHTML;
    } else {
      oldHTML = endpointsList.innerHTML;
    }
  }

  const renderBody = () => {
    if (totalCount === 0) {
      if (hasLoadedEndpoints()) {
        return `
            <div class="text-gray-400 text-xs p-4 text-center">
                No endpoints found.
            </div>
         `;
      }
      return endpointSkeletonHTML();
    }
    if (shownCount === 0) {
      return `
            <div class="text-gray-400 text-xs p-4 text-center">
                <div>No matches for &ldquo;${escapeHTML(q)}&rdquo;</div>
                <button data-clear-search class="cursor-pointer mt-2 px-3 py-2 rounded-full text-xs font-medium border border-dark-500 text-gray-300 hover:border-gray-500 hover:text-white transition-colors">Clear search</button>
            </div>
         `;
    }
    return groups
      .map((g) => {
        const key = g.scope + "/" + g.name;
        const collapsed = collapsedGroups.has(key);
        const rows = g.items
          .map(({ ep, cat }) => {
            const index = indexByPath.get(ep.path);
            const isActive = currentEndpoint && currentEndpoint.path === ep.path;
            return `
        <button
            class="endpoint-item cursor-pointer block w-full text-left py-1 px-2 sm:px-3 rounded-lg font-mono text-[11px] sm:text-xs hover:bg-dark-700 ${isActive ? "active bg-dark-700 text-mint-400 border-l-2 border-mint-400" : ""} break-all transition-colors"
            data-index="${index}" data-cat="${escapeAttribute(cat)}" role="option" aria-selected="${isActive ? "true" : "false"}"
        >
            ${escapeHTML(ep.path)}
        </button>
    `;
          })
          .join("");
        return `
            <div class="ep-group-wrap" role="group" aria-label="${escapeAttribute(g.name)}">
                <button class="ep-group" style="min-height:28px;--text-faint:#9ca3af" data-group="${escapeAttribute(g.name)}" data-scope="${escapeAttribute(g.scope)}" data-collapsed="${collapsed ? "true" : "false"}" aria-expanded="${collapsed ? "false" : "true"}">
                    <svg class="ep-chevron" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    <span>${escapeHTML(g.name)}</span>
                    <span class="ep-count">${g.items.length}</span>
                </button>
                <div class="ep-group-items space-y-1" role="listbox" aria-label="${escapeAttribute(g.name)} endpoints" data-collapsed="${collapsed ? "true" : "false"}">${rows}</div>
            </div>
        `;
      })
      .join("");
  };

  const newHTML = renderBody();

  if (animationTimeout) clearTimeout(animationTimeout);

  const afterPaint = () => {
    epActiveIndex = visibleEndpoints.findIndex((ep) => currentEndpoint && ep.path === currentEndpoint.path);
    paintKbActive(false);
  };

  if (animate && oldHTML && !oldHTML.includes("data-skeleton")) {
    endpointsList.classList.add("is-animating");
    endpointsList.innerHTML = `
            <div class="swipe-layer old space-y-1">${oldHTML}</div>
            <div class="swipe-layer new space-y-1">${newHTML}</div>
        `;

    const finishSwipe = () => {
      if (!endpointsList.classList.contains("is-animating")) return;
      const newLayer = endpointsList.querySelector(".swipe-layer.new");
      if (newLayer) {
        endpointsList.innerHTML = newLayer.innerHTML;
        endpointsList.classList.remove("is-animating");
        afterPaint();
      }
      animationTimeout = null;
      endpointsList.querySelectorAll(".swipe-layer").forEach((layer) =>
        layer.removeEventListener("animationend", finishSwipe)
      );
    };

    endpointsList.querySelectorAll(".swipe-layer").forEach((layer) =>
      layer.addEventListener("animationend", finishSwipe)
    );

    animationTimeout = setTimeout(finishSwipe, 700);
  } else if (animate && (!oldHTML || oldHTML.includes("data-skeleton"))) {
    // First load: slide the new list in (no outgoing layer).
    endpointsList.classList.remove("is-animating");
    endpointsList.innerHTML = `<div class="ep-first-in space-y-1">${newHTML}</div>`;
    afterPaint();
  } else {
    endpointsList.classList.remove("is-animating");
    endpointsList.innerHTML = `<div class="space-y-1">${newHTML}</div>`;
    afterPaint();
  }
}

// Delegated listener: the list is re-rendered often, so bind only once.
endpointsList.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  // The outgoing swipe layer is inert; it has no listeners in the old code.
  if (target.closest(".swipe-layer.old")) return;

  const clearSearchBtn = target.closest("[data-clear-search]");
  if (clearSearchBtn && endpointsList.contains(clearSearchBtn)) {
    setEndpointSearch("");
    if (endpointSearchInput) endpointSearchInput.focus();
    return;
  }

  const groupBtn = target.closest("[data-group]");
  if (groupBtn && endpointsList.contains(groupBtn)) {
    const key = (groupBtn.dataset.scope || currentCategory) + "/" + groupBtn.dataset.group;
    if (collapsedGroups.has(key)) collapsedGroups.delete(key);
    else collapsedGroups.add(key);
    persistPlaygroundState();
    renderEndpoints();
    return;
  }

  const itemBtn = target.closest("[data-index]");
  if (itemBtn && endpointsList.contains(itemBtn)) {
    const index = parseInt(itemBtn.dataset.index);
    const ep = visibleEndpoints[index];
    if (!ep) return;
    selectEndpoint(ep, visibleEpCats[index] || currentCategory);
    setActiveCategoryTab();
  }
});

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (isVerifying()) return;
    const nextCategory = btn.dataset.category;
    const wasLegalPage =
      pageFromPath(window.location.pathname) !== "playground";
    const isAllTab = nextCategory === "all";

    if (isAllTab) {

      if (!wasLegalPage && showAllEndpoints) return;
    } else if (!wasLegalPage && !showAllEndpoints && currentCategory === nextCategory) {
      return;
    }


    if (!isAllTab && !confirmDiscardParams()) return;

    const wasOpen = !wasLegalPage && paramsOpen;

    if(window.innerWidth >= 768) hideResponseArea();
    if (wasOpen) {
      paramsBody.style.height = null;
      paramsChevron.classList.remove("rotated");
    }

    setTimeout(
      () => {

        if (wasLegalPage) history.pushState({}, "", "/playground");



        collapsedGroups.clear();

        if (isAllTab) {
          showAllEndpoints = true;
        } else {
          currentCategory = nextCategory;
          showAllEndpoints = false;
          setEndpointSearch("", { render: false });
          const categoryList = endpoints[currentCategory] || [];
          if (categoryList.length > 0) {
            currentEndpoint = categoryList[0];
            urlInput.value = buildEndpointUrl(currentEndpoint);
            adjustHeight();
          } else {
            currentEndpoint = null;
          }
        }
        persistPlaygroundState();
        setActiveCategoryTab();
        if (wasLegalPage) {
          renderCurrentPage();
        } else {
          renderEndpoints(true);
          renderParams();
        }
        endpointPane.scrollTo({
          top: 0,
          behavior: window.innerWidth >= 768 ? "smooth" : "auto",
        });

        if (window.innerWidth >= 768) scheduleRestoreResponseArea();
      },
      wasOpen ? 50 : 0,
    );
  });
});

urlInput.addEventListener("keydown", (e) => {
  if (statusText.textContent === "Connecting" || statusText.textContent === "Verifying" || isLoading || turnstileRendered || document.getElementById("turnstileWidget")) {
    e.preventDefault();
    urlInput.blur();
    return;
  }
  if (e.key === "Enter" && !isLoading && !turnstileRendered && !document.getElementById("turnstileWidget") && statusText.textContent !== "Verifying") {
    e.preventDefault();
    urlInput.blur();
    sendBtn.click();
  }

  if (
    (e.key === "Backspace" || e.key === "Delete") &&
    urlInput.selectionStart <= apiBaseUrl.length &&
    urlInput.selectionEnd === urlInput.selectionStart
  ) {
    e.preventDefault();
  }
});

urlInput.addEventListener("input", () => {
  let val = urlInput.value;

  if (!val.startsWith(apiBaseUrl)) {
    const baseIdx = val.indexOf(apiBaseUrl);
    if (baseIdx > 0) {
      val = val.substring(baseIdx);
    } else {
      let pathIndex = val.indexOf("/");
      if (val.match(/^https?:\/\//)) {
        pathIndex = val.indexOf("/", 8);
      }

      let path = "";
      if (pathIndex !== -1) {
        path = val.substring(pathIndex);
      }
      val = apiBaseUrl + path;
    }
  }

  const queryIdx = val.indexOf("?");
  let pathPart =
    queryIdx === -1
      ? val.substring(apiBaseUrl.length)
      : val.substring(apiBaseUrl.length, queryIdx);
  let queryPart = queryIdx === -1 ? "" : val.substring(queryIdx);

  const hostOnly = apiBaseUrl.replace(/^https?:\/\//, "");

  let dirty = true;
  let safety = 0;
  while (dirty && safety < 10) {
    dirty = false;
    safety++;

    if (pathPart.startsWith("/" + hostOnly)) {
      pathPart = pathPart.substring(1 + hostOnly.length);
      dirty = true;
    } else if (pathPart.startsWith("//" + hostOnly)) {
      pathPart = pathPart.substring(2 + hostOnly.length);
      dirty = true;
    } else if (pathPart.startsWith("/" + apiBaseUrl)) {
      pathPart = pathPart.substring(1 + apiBaseUrl.length);
      dirty = true;
    } else if (pathPart.startsWith(apiBaseUrl)) {
      pathPart = pathPart.substring(apiBaseUrl.length);
      dirty = true;
    } else if (pathPart.startsWith("//")) {
      pathPart = pathPart.substring(1);
      dirty = true;
    }
  }

  if (pathPart && !pathPart.startsWith("/")) {
    pathPart = "/" + pathPart;
  }

  const newVal = apiBaseUrl + pathPart + queryPart;

  if (urlInput.value !== newVal) {
    const cursorPos = urlInput.selectionStart;
    urlInput.value = newVal;

    if (cursorPos > newVal.length) {
      urlInput.setSelectionRange(newVal.length, newVal.length);
    } else if (cursorPos < apiBaseUrl.length) {
      urlInput.setSelectionRange(apiBaseUrl.length, apiBaseUrl.length);
    } else {
      urlInput.setSelectionRange(cursorPos, cursorPos);
    }
  }

  syncUrlToParams();
  updateParamHighlight();
});

function updateParamHighlight() {
  const val = urlInput.value;
  const pos = urlInput.selectionStart;
  const qIdx = val.indexOf("?");

  document
    .querySelectorAll(".param-input")
    .forEach((el) => el.classList.remove("highlight-active"));

  if (qIdx === -1 || pos <= qIdx) return;

  const query = val.substring(qIdx + 1);
  const posInQuery = pos - (qIdx + 1);
  const parts = query.split("&");

  let currentLen = 0;
  for (let i = 0; i < parts.length; i++) {
    const partLen = parts[i].length;
    if (posInQuery >= currentLen && posInQuery <= currentLen + partLen) {
      const input = document.querySelector(
        `.param-input[data-param-index="${i}"]`,
      );
      if (input) {
        input.classList.add("highlight-active");
        if (!paramsOpen && window.innerWidth >= 768) {
          paramsToggle.click();
        }
      }
      break;
    }
    currentLen += partLen + 1;
  }
}

urlInput.addEventListener("click", updateParamHighlight);
urlInput.addEventListener("keyup", updateParamHighlight);
urlInput.addEventListener("focus", updateParamHighlight);

urlInput.addEventListener("blur", () => {
  document
    .querySelectorAll(".param-input")
    .forEach((el) => el.classList.remove("highlight-active"));

  const val = urlInput.value;
  const queryIdx = val.indexOf("?");
  if (queryIdx === -1) return;

  const base = val.substring(0, queryIdx + 1);
  const query = val.substring(queryIdx + 1);
  const parts = query.split("&");

  const washedQuery = parts
    .map((part) => {
      const eqIdx = part.indexOf("=");
      if (eqIdx === -1) return part;
      const key = part.substring(0, eqIdx);
      const rawVal = part.substring(eqIdx + 1);
      return key + "=" + encodeURIComponent(decodeURIComponent(rawVal));
    })
    .join("&");

  urlInput.value = base + washedQuery;
  adjustHeight();
});

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  textArea.style.top = "-9999px";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    document.execCommand("copy");
    return true;
  } finally {
    document.body.removeChild(textArea);
  }
}

copyBtn.addEventListener("click", async () => {
  const fullUrl = urlInput.value;
  try {
    await copyToClipboard(fullUrl);
    copyBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20,6 9,17 4,12"></polyline>
            </svg>
        `;
    setTimeout(() => {
      copyBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2-2v1"></path>
                </svg>
            `;
    }, 1500);
  } catch (err) {}
});

copyResponseBtn.addEventListener("click", async () => {
  if (!lastRawResponse) return;

  try {
    await copyToClipboard(lastRawResponse);
    const originalText = copyResponseBtn.querySelector("span").textContent;
    copyResponseBtn.querySelector("span").textContent = "Copied!";
    copyResponseBtn.classList.add("text-mint-400");

    setTimeout(() => {
      copyResponseBtn.querySelector("span").textContent = originalText;
      copyResponseBtn.classList.remove("text-mint-400");
    }, 1500);
  } catch (err) {}
});

clearResponseBtn.addEventListener("click", () => {
  if (statusText.textContent === "Connecting" || (lastRawResponse === "" && !hasMediaResponse)) return;
  lastRawResponse = "";
  hasMediaResponse = false;
  responseArea.classList.add("empty-state");
  responseArea.innerHTML = DEFAULT_RESPONSE_HTML;
  hideKeyPathPopover();
  setStatus("gray-500", "Idle", "text-gray-500");
  updateConnectionUI();
});

sendBtn.addEventListener("click", () => {
  if (isBusy()) return;
  if (!hasLoadedEndpoints()) return;
  if (pageFromPath(window.location.pathname) !== "playground") return;
  if (!hasConnection()) {
    updateConnectionUI();
    return;
  }
  triggerSendButtonAnimation();
  performRequest(urlInput.value);
});

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttribute(value) {
  return escapeHTML(value).replace(/"/g, "&quot;");
}

function unescapeHTML(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const CLEAN_URL = /^https?:\/\/\S+$/;

function responseLink(href, content) {
  return `<a href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer" class="response-link">${content}</a>`;
}

function linkifyText(text) {
  return escapeHTML(text).replace(/https?:\/\/[^\s"'<>]+/g, (match) => {
    const trailing = match.match(/[),.;:!?\]]+$/)?.[0] || "";
    const href = match.slice(0, match.length - trailing.length);
    if (!isHttpUrl(unescapeHTML(href))) return match;
    return responseLink(unescapeHTML(href), href) + trailing;
  });
}

function syntaxHighlight(json) {
  json = escapeHTML(json);
  const len = json.length;
  let result = "";
  let i = 0;

  while (i < len) {
    const ch = json[i];

    if (ch === '"') {
      const start = i;
      i++;
      while (i < len) {
        if (json[i] === "\\") {
          i += 2;
        } else if (json[i] === '"') {
          i++;
          break;
        } else {
          i++;
        }
      }

      let j = i;
      while (j < len && json[j] === " ") j++;
      if (j < len && json[j] === ":") {
        result +=
          '<span class="tok-key">' +
          json.slice(start, i) +
          '</span><span class="tok-punct">:</span>';
        i = j + 1;
      } else {
        const content = json.slice(start + 1, i - 1);
        if (content.startsWith("http")) {
          const raw = unescapeHTML(content);
          if (CLEAN_URL.test(raw) && isHttpUrl(raw)) {
            result += responseLink(
              raw,
              '<span class="tok-link">' + json.slice(start, i) + "</span>",
            );
          } else {
            result +=
              '<span class="tok-str">' + json.slice(start, i) + "</span>";
          }
        } else {
          result +=
            '<span class="tok-str">' + json.slice(start, i) + "</span>";
        }
      }
    } else if (ch === "-" || (ch >= "0" && ch <= "9")) {
      const start = i;
      i++;
      while (
        i < len &&
        ((json[i] >= "0" && json[i] <= "9") ||
          json[i] === "." ||
          json[i] === "e" ||
          json[i] === "E" ||
          json[i] === "+" ||
          json[i] === "-")
      ) {
        i++;
      }
      result += '<span class="tok-num">' + json.slice(start, i) + "</span>";
    } else if (json.startsWith("true", i)) {
      result += '<span class="tok-bool">true</span>';
      i += 4;
    } else if (json.startsWith("false", i)) {
      result += '<span class="tok-bool">false</span>';
      i += 5;
    } else if (json.startsWith("null", i)) {
      result += '<span class="tok-null">null</span>';
      i += 4;
    } else {
      result += ch;
      i++;
    }
  }
  return result;
}

// ----- Key path popover: click a JSON key in the response to see retrieve paths -----

const keyPathPopover = document.createElement("div");
keyPathPopover.style.display = "none";
keyPathPopover.className = "fixed z-50 select-none";
keyPathPopover.innerHTML = `
  <div class="rounded-lg border border-dark-500 bg-dark-700 shadow-xl overflow-hidden" style="min-width:250px;max-width:min(460px,90vw)">
    <button type="button" data-path-row class="w-full flex items-start gap-2 px-3 py-2 text-left transition-colors cursor-pointer hover:bg-dark-600">
      <span class="text-[10px] font-semibold text-gray-500 shrink-0" style="width:108px;line-height:15px;margin-top:2px">Dot notation</span>
      <span class="font-mono text-xs text-gray-200 flex-1 min-w-0" style="word-break:break-all" data-path-value></span>
      <span class="text-[10px] font-semibold text-mint-400 opacity-0 transition-opacity shrink-0" style="margin-top:2px" data-path-copied>Copied!</span>
    </button>
    <button type="button" data-path-row class="w-full flex items-start gap-2 px-3 py-2 text-left transition-colors cursor-pointer border-t border-dark-600 hover:bg-dark-600">
      <span class="text-[10px] font-semibold text-gray-500 shrink-0" style="width:108px;line-height:15px;margin-top:2px">Semicolon notation</span>
      <span class="font-mono text-xs text-gray-200 flex-1 min-w-0" style="word-break:break-all" data-path-value></span>
      <span class="text-[10px] font-semibold text-mint-400 opacity-0 transition-opacity shrink-0" style="margin-top:2px" data-path-copied>Copied!</span>
    </button>
  </div>
`;
document.body.appendChild(keyPathPopover);

let keyPathAnchor = null;

function hideKeyPathPopover() {
  if (keyPathPopover.style.display === "none") return;
  keyPathPopover.style.display = "none";
  keyPathAnchor = null;
}

function textOffsetOfSpan(pre, span) {
  const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let node;
  while ((node = walker.nextNode())) {
    if (span.contains(node)) return offset;
    offset += node.nodeValue.length;
  }
  return -1;
}

function buildKeyPathIndex(text) {
  const index = new Map();
  const stack = [];
  let pendingKey = null;
  const n = text.length;
  let i = 0;

  const partsFor = (key) => {
    const parts = [];
    for (const frame of stack) {
      if (frame.segment !== null) parts.push(frame.segment);
    }
    parts.push(key);
    return parts;
  };

  while (i < n) {
    const ch = text[i];
    if (ch === '"') {
      let j = i + 1;
      while (j < n) {
        if (text[j] === "\\") j += 2;
        else if (text[j] === '"') {
          j++;
          break;
        } else j++;
      }
      let k = j;
      while (k < n && (text[k] === " " || text[k] === "\n" || text[k] === "\t" || text[k] === "\r")) k++;
      if (text[k] === ":") {
        let value;
        try {
          value = JSON.parse(text.slice(i, j));
        } catch {
          value = text.slice(i + 1, j - 1);
        }
        index.set(i, partsFor(value));
        pendingKey = value;
        i = k + 1;
      } else {
        i = j;
      }
      continue;
    }
    if (ch === "{" || ch === "[") {
      const parent = stack[stack.length - 1] || null;
      const segment = parent ? (parent.type === "arr" ? parent.idx : pendingKey) : null;
      stack.push({ type: ch === "{" ? "obj" : "arr", segment: segment === undefined ? null : segment, idx: 0 });
      pendingKey = null;
      i++;
      continue;
    }
    if (ch === "}" || ch === "]") {
      stack.pop();
      i++;
      continue;
    }
    if (ch === ",") {
      const top = stack[stack.length - 1];
      if (top && top.type === "arr") top.idx++;
      i++;
      continue;
    }
    i++;
  }
  return index;
}

const JS_IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function formatJsPath(parts) {
  let out = "";
  for (const part of parts) {
    if (typeof part === "number") out += `[${part}]`;
    else if (JS_IDENT_RE.test(part)) out += out ? `.${part}` : part;
    else out += `[${JSON.stringify(part)}]`;
  }
  return out;
}

function formatSemiPath(parts) {
  return parts.map((part) => String(part)).join(";");
}

function setKeyPathRowValue(row, text) {
  const value = row.querySelector("[data-path-value]");
  value.dataset.path = text;
  value.textContent = text;
  row.querySelector("[data-path-copied]").classList.add("opacity-0");
  if (row._copyTimer) {
    clearTimeout(row._copyTimer);
    row._copyTimer = null;
  }
}

function showKeyPathPopover(anchor, x, y, parts) {
  const rows = keyPathPopover.querySelectorAll("[data-path-row]");
  setKeyPathRowValue(rows[0], formatJsPath(parts));
  setKeyPathRowValue(rows[1], formatSemiPath(parts));

  keyPathAnchor = anchor;
  keyPathPopover.style.visibility = "hidden";
  keyPathPopover.style.display = "block";

  const rect = keyPathPopover.getBoundingClientRect();
  const pad = 8;
  let left = x + 12;
  let top = y + 16;
  if (left + rect.width > window.innerWidth - pad) left = Math.max(pad, window.innerWidth - rect.width - pad);
  if (top + rect.height > window.innerHeight - pad) top = Math.max(pad, y - rect.height - 12);
  keyPathPopover.style.left = `${left}px`;
  keyPathPopover.style.top = `${top}px`;
  keyPathPopover.style.visibility = "";
}

keyPathPopover.querySelectorAll("[data-path-row]").forEach((row) => {
  row.addEventListener("click", async () => {
    const value = row.querySelector("[data-path-value]");
    const pathText = value.dataset.path;
    if (!pathText) return;
    try {
      await copyToClipboard(pathText);
    } catch {
      return;
    }
    const tag = row.querySelector("[data-path-copied]");
    tag.classList.remove("opacity-0");
    if (row._copyTimer) clearTimeout(row._copyTimer);
    row._copyTimer = setTimeout(() => tag.classList.add("opacity-0"), 1200);
  });
});

responseArea.addEventListener("click", (event) => {
  if (event.detail > 1) return;
  const target = event.target instanceof Element ? event.target : null;
  const keySpan = target ? target.closest(".tok-key") : null;
  if (!keySpan || !responseArea.contains(keySpan)) return;
  const pre = responseArea.querySelector("pre");
  if (!pre || !pre.contains(keySpan)) return;
  if (keyPathAnchor === keySpan) {
    hideKeyPathPopover();
    return;
  }
  const offset = textOffsetOfSpan(pre, keySpan);
  if (offset < 0) return;
  const parts = buildKeyPathIndex(pre.textContent).get(offset);
  if (!parts || !parts.length) return;
  showKeyPathPopover(keySpan, event.clientX, event.clientY, parts);
});

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target && keyPathPopover.contains(target)) return;
  if (target && target.closest(".tok-key") && responseArea.contains(target)) return;
  hideKeyPathPopover();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideKeyPathPopover();
});

responseArea.addEventListener("scroll", hideKeyPathPopover, { passive: true });

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    if (isBusy()) return;
    sendBtn.click();
  }
});

window.addEventListener("online", updateConnectionUI);
window.addEventListener("offline", updateConnectionUI);

let serverUptimeTimestamp = null;

function parseUptimeSeconds(value) {
  if (typeof value === "number") {
    if (value > 1000000000) {
      return Math.floor(Date.now() / 1000) - value;
    }
    return value;
  }
  if (typeof value === "string") {
    const num = Number(value);
    if (!Number.isNaN(num) && num > 1000000000) {
      return Math.floor(Date.now() / 1000) - num;
    }
  }
  if (typeof value !== "string") return null;
  const parts = value.split(":").map((part) => Number(part));
  if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
    return null;
  }
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}

function setUptimeFromJsonPayload(payload) {
  const info = Array.isArray(payload)
    ? payload.find((item) => item && typeof item === "object" && item.uptime)
    : payload;
  const uptimeVal = info?.uptime;
  if (uptimeVal === undefined || uptimeVal === null) return false;

  if (typeof uptimeVal === "string" && /^\d{10,}$/.test(uptimeVal)) {
    serverUptimeTimestamp = Number(uptimeVal);
  } else if (typeof uptimeVal === "number" && uptimeVal > 1000000000) {
    serverUptimeTimestamp = uptimeVal;
  } else {
    const seconds = parseUptimeSeconds(uptimeVal);
    if (seconds === null) return false;
    serverUptimeTimestamp = Math.floor(Date.now() / 1000) - seconds;
  }

  updateUptime();
  return true;
}

function updateUptime() {
  const uptimeDisplay = document.getElementById("uptimeDisplay");
  if (!uptimeDisplay || serverUptimeTimestamp === null) return;

  const diff = Math.floor(Date.now() / 1000) - serverUptimeTimestamp;
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;

  uptimeDisplay.textContent = [h, m, s]
    .map((v) => v.toString().padStart(2, "0"))
    .join(":");

  // First real value slides in with the same animation as the status label.
  if (!uptimeRevealed) {
    uptimeRevealed = true;
    document.getElementById("uptimeGroup")?.classList.remove("invisible");
    uptimeDisplay.classList.remove("status-slide-in");
    void uptimeDisplay.offsetWidth;
    uptimeDisplay.classList.add("status-slide-in");
  }
}

setInterval(updateUptime, 1000);

fetchInitialEndpoints().then(() => {
  renderCurrentPage();
  updateConnectionUI();

  adjustHeight();

  const afterFontsReady = (fn) => {
    if (document.fonts) document.fonts.ready.then(fn);
    else fn();
  };

  afterFontsReady(async () => {
    adjustHeight();

    const updated = await refreshEndpointsFromJson();
    if (!updated) selectInitialEndpointFromCurrentCategory();
  });
});

(() => {
  const track = document.getElementById("customScrollTrack");
  const thumb = document.getElementById("customScrollThumb");
  if (!track || !thumb) return;

  let isDragging = false;
  let dragStartY = 0;
  let dragStartScrollTop = 0;
  let lastClientY = 0;

  const scheduleUpdate = () => requestLayout("scrollThumb");

  defineLayoutJob(
    "scrollThumb",
    (ctx) => {
      ctx.thumbScrollHeight = responseArea.scrollHeight;
      ctx.thumbClientHeight = responseArea.clientHeight;
      ctx.thumbScrollTop = responseArea.scrollTop;
      ctx.thumbTrackHeight = track.clientHeight;
    },
    (ctx) => {
      const scrollable = ctx.thumbScrollHeight - ctx.thumbClientHeight;
      if (scrollable <= 1) {
        thumb.style.display = "none";
        return;
      }
      thumb.style.display = "";
      const trackHeight = ctx.thumbTrackHeight;
      const thumbHeight = Math.max(24, (ctx.thumbClientHeight / ctx.thumbScrollHeight) * trackHeight);
      const maxTop = trackHeight - thumbHeight;
      thumb.style.height = thumbHeight + "px";
      thumb.style.transform = `translateY(${(ctx.thumbScrollTop / scrollable) * maxTop}px)`;
    },
  );

  defineLayoutJob(
    "scrollDrag",
    (ctx) => {
      ctx.dragScrollHeight = responseArea.scrollHeight;
      ctx.dragClientHeight = responseArea.clientHeight;
      ctx.dragTrackHeight = track.clientHeight;
      ctx.dragThumbHeight = thumb.offsetHeight;
      ctx.dragClientY = lastClientY;
      ctx.dragStartY = dragStartY;
      ctx.dragStartScrollTop = dragStartScrollTop;
    },
    (ctx) => {
      if (!isDragging) return;
      const scrollable = ctx.dragScrollHeight - ctx.dragClientHeight;
      const maxThumbTop = ctx.dragTrackHeight - ctx.dragThumbHeight;
      if (maxThumbTop > 0) {
        const deltaY = ctx.dragClientY - ctx.dragStartY;
        const deltaRatio = deltaY / maxThumbTop;
        responseArea.scrollTop = ctx.dragStartScrollTop + deltaRatio * scrollable;
      }
      // Keep the drag loop alive for the next frame, through the same pass.
      if (isDragging) requestLayout("scrollDrag");
    },
  );

  const stopDrag = () => {
    if (!isDragging) return;
    cancelLayout("scrollDrag");
    isDragging = false;
    thumb.classList.remove("dragging");
  };

  thumb.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    isDragging = true;
    dragStartY = e.clientY;
    lastClientY = e.clientY;
    dragStartScrollTop = responseArea.scrollTop;
    thumb.classList.add("dragging");
    thumb.setPointerCapture(e.pointerId);
    requestLayout("scrollDrag");
  });

  thumb.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    lastClientY = e.clientY;
  });

  thumb.addEventListener("pointerup", stopDrag);
  thumb.addEventListener("pointercancel", stopDrag);

  track.addEventListener("pointerdown", (e) => {
    if (e.target === thumb) return;
    const trackRect = track.getBoundingClientRect();
    const clickRatio = (e.clientY - trackRect.top) / trackRect.height;
    const { scrollHeight, clientHeight } = responseArea;
    responseArea.scrollTop = clickRatio * (scrollHeight - clientHeight);
  });

  responseArea.addEventListener("scroll", scheduleUpdate, { passive: true });
  new ResizeObserver(scheduleUpdate).observe(responseArea);
  requestLayout("scrollThumb");
})();
