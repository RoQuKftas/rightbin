// RightBin — app controller
import { ITEMS, ITEMS_BY_ID, searchItems } from "./items.js";
import { PACKS, PACKS_BY_ID, resolve, compareItem, impactOf, validatePack, registerPack, CO2E_FACTORS, defaultRegion } from "./engine.js";
import { classify, toDataUrl, getModelState } from "./classify.js";

// A tiny error monitor. It is how we can say "zero console errors" without a special build:
// read window.__rbErrors in devtools after a session.
window.__rbErrors = [];
addEventListener("error", (e) => window.__rbErrors.push(String((e && e.message) || e)));
addEventListener("unhandledrejection", (e) =>
  window.__rbErrors.push(`unhandledrejection: ${String((e && e.reason && e.reason.message) || (e && e.reason))}`)
);

const STORE_REGION = "rightbin.region.v1";
const STORE_LOG = "rightbin.log.v1";
const STORE_STEPS = "rightbin.steps.v1";

const FALLBACK_SAMPLES = [
  { file: "assets/samples/pet-bottle.jpg", title: "Clear PET bottle", expects: "pet_bottle_clear" },
  { file: "assets/samples/pizza-box.jpg", title: "Greasy pizza box", expects: "pizza_box" },
  { file: "assets/samples/receipt.jpg", title: "Paper receipt", expects: "receipt" },
  { file: "assets/samples/toothbrush.jpg", title: "Toothbrushes", expects: "toothbrush" },
  { file: "assets/samples/aluminum-can.jpg", title: "Aluminum can", expects: "aluminum_can" },
  { file: "assets/samples/glass-bottle.jpg", title: "Glass bottles", expects: "glass_bottle" },
];

const state = {
  region: localStorage.getItem(STORE_REGION) || defaultRegion(),
  samples: [],
  lastImage: null,
  lastSource: "sample",
  lastResult: null,
  steps: JSON.parse(localStorage.getItem(STORE_STEPS) || "{}"),
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------------- icons ---------------- */
const ICONS = {
  bottle: '<path d="M10 3h4v3.2l1.8 2.6A3 3 0 0 1 16.3 11v7.2A2.8 2.8 0 0 1 13.5 21h-3A2.8 2.8 0 0 1 7.7 18.2V11a3 3 0 0 1 .5-1.7L10 6.2Z"/>',
  plastic: '<path d="M6 7h9l1.4 12.1A2 2 0 0 1 14.4 21H7.6a2 2 0 0 1-2-1.9L6 7Zm2-4h5l1 4H7l1-4Z"/>',
  film: '<path d="M4 8c2.5-2 5.5-2 8 0s5.5 2 8 0v8c-2.5 2-5.5 2-8 0s-5.5-2-8 0V8Z"/>',
  paper: '<path d="M7 3h7l5 5v13H7V3Zm7 0v5h5"/><path d="M10 13h6M10 17h6"/>',
  glass: '<path d="M10 3h4v2.5c0 1 .4 1.7 1 2.5.7.9 1 1.7 1 2.8V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8.2c0-1.1.3-1.9 1-2.8.6-.8 1-1.5 1-2.5V3Z"/>',
  metal: '<path d="M6 7h12v13H6V7Z"/><path d="M6 11h12M6 16h12M9 4h6v3H9z"/>',
  foam: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/>',
  food: '<path d="M5 19c9 0 14-5 14-14-9 0-14 5-14 14Z"/><path d="M5 19c2-5 5-8 10-10"/>',
  trash: '<path d="M5 8h14l-1.2 12.1A2 2 0 0 1 15.8 22H8.2a2 2 0 0 1-2-1.9L5 8Z"/><path d="M9 8V5h6v3M4 8h16"/>',
  special: '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M7 12v2h3v-2z"/>',
  textile: '<path d="M9 3 5 5.5 3 10l3 1.5V21h12V11.5L21 10l-2-4.5L15 3a3 3 0 0 1-6 0Z"/>',
  dropoff: '<path d="M4 9h16v11H4V9Z"/><path d="M4 9l4-5h8l4 5M12 4v9m0 0 3-3m-3 3-3-3"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.trash}</svg>`;

/* ---------------- utils ---------------- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function showModelNotice(detail) {
  const box = $("#model-notice");
  if (!box) return;
  box.hidden = false;
  box.innerHTML = `<strong>The on-device model did not load.</strong> If you are offline or a network filter blocked the CDN, recognition is unavailable — but every rule below still works. Type the item, or pick one from the list. <span class="muted">(${esc(String(detail).slice(0, 120))})</span>`;
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 3200);
}
function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}
const pack = () => PACKS_BY_ID[state.region] || PACKS[0];

function hintFor(bin, p) {
  if (bin.stream === "recycle" || bin.stream === "organic") return p.collection;
  if (bin.stream === "trash") return `Bag it — general waste in ${p.city} goes out on its own schedule, not with the recycling.`;
  if (bin.stream === "dropoff") return "Take it to a drop-off point; it is not collected at the curb.";
  return "Use a designated collection point — not the curbside recycling.";
}

/* ---------------- routing ---------------- */
function show(view) {
  for (const v of ["home", "result", "dashboard", "pack"]) {
    $(`#view-${v}`).hidden = v !== view;
  }
  $$(".head-nav button").forEach((b) => b.classList.toggle("on", b.dataset.nav === view));
  window.scrollTo({ top: 0 });
  if (view === "dashboard") renderDashboard();
  if (view === "pack") renderPack();
}

/* ---------------- region ---------------- */
function renderRegions() {
  const sel = $("#region-select");
  sel.innerHTML = PACKS.map((p) => `<option value="${p.id}">${esc(p.city)} · ${p.country === "KR" ? p.region.split(",")[0] : p.region}</option>`).join("");
  sel.value = state.region;
  const strip = $("#region-strip");
  strip.innerHTML = PACKS.map(
    (p) => `<button type="button" class="region-chip" data-region="${p.id}" aria-pressed="${p.id === state.region}">
      <span class="cc">${p.country}</span>
      <span><span class="rn">${esc(p.city)}</span><span class="rs">${esc(p.country === "KR" ? p.region : p.region)}</span></span>
    </button>`
  ).join("");
  updateHero();
}
function setRegion(id) {
  if (!PACKS_BY_ID[id]) return;
  state.region = id;
  localStorage.setItem(STORE_REGION, id);
  renderRegions();
  if (!$("#view-result").hidden && state.lastResult) renderResult();
  if (!$("#view-pack").hidden) renderPack();
}
function updateHero() {
  const p = pack();
  $("#hero-region").textContent = p.city;
  $("#hero-eyebrow").textContent = `${p.city} · ${p.region}`;
}

/* ---------------- home ---------------- */
async function loadSamples() {
  try {
    const res = await fetch("assets/samples.json");
    const data = await res.json();
    state.samples = data.samples;
  } catch {
    state.samples = FALLBACK_SAMPLES;
  }
  renderSamples();
}
function renderSamples() {
  $("#sample-grid").innerHTML = state.samples
    .map(
      (s) => `<button type="button" class="sample" data-sample="${esc(s.file)}" data-expects="${esc(s.expects)}" title="${esc(s.title)}">
        <img src="${esc(s.file)}" alt="${esc(s.title)}" loading="lazy">
        <span>${esc(s.title)}</span>
      </button>`
    )
    .join("");
}

function renderSearch(query = "", force = false) {
  const list = $("#search-results");
  if (!query.trim() && !force) { list.innerHTML = ""; return; }
  const hits = query.trim() ? searchItems(query, 8) : ITEMS.slice(0, 12);
  if (!hits.length) {
    list.innerHTML = `<li><button type="button" disabled style="color:var(--muted)">No match — try “bottle”, “box”, “영수증”.</button></li>`;
    return;
  }
  list.innerHTML = hits
    .map(
      (i) => `<li role="option"><button type="button" data-item="${i.id}">
        <span>${esc(i.en)}</span><span class="ko">${esc(i.ko)}</span>
      </button></li>`
    )
    .join("");
}

/* ---------------- analyse ---------------- */
function setScan(open, { img, title, sub } = {}) {
  const el = $("#scan");
  el.hidden = !open;
  if (!open) return;
  if (img) $("#scan-img").src = img;
  $("#scan-title").textContent = title || "Reading the photo…";
  $("#scan-sub").textContent = sub || "First run downloads a ~40 MB model once; after that it stays cached.";
  $("#scan-bar").style.width = "0%";
  $("#scan-meta").textContent = "";
}
function onProgress(p) {
  if (p.phase === "download") {
    const label = p.file.includes("vision") ? "vision encoder" : p.file.includes("text") ? "language encoder" : p.file.replace(/^onnx\//, "");
    $("#scan-meta").textContent = `Downloading ${label} — ${p.percent}%`;
    $("#scan-bar").style.width = `${Math.min(96, p.percent)}%`;
  } else if (p.phase === "start") {
    $("#scan-meta").textContent = "Fetching model…";
    $("#scan-bar").style.width = "4%";
  } else if (p.phase === "ready") {
    $("#scan-meta").textContent = "Model ready — recognising…";
    $("#scan-bar").style.width = "80%";
  }
}

async function analyse(opts) {
  const { dataUrl, thumb, expects } = opts;
  state.lastImage = dataUrl;
  state.lastSource = opts.source || "photo";
  setScan(true, { img: thumb || dataUrl, title: "Reading the photo…" });
  let result;
  let error = null;
  try {
    result = await classify(dataUrl, onProgress);
  } catch (err) {
    // No model, no fake answer. Send the user to the index, which needs no model at all,
    // and say why.
    setScan(false);
    show("home");
    showModelNotice(String((err && err.message) || err));
    setTimeout(() => $("#search").focus(), 120);
    return;
  }
  $("#scan-bar").style.width = "100%";
  $("#scan-title").textContent = "Done";
  await new Promise((r) => setTimeout(r, 220));
  setScan(false);
  state.lastResult = { ...result, expects, error: error ? String(error.message || error) : "" };
  showResult(result.top[0].itemId, result);
}

function showResult(itemId, result) {
  state.lastResult = { ...(state.lastResult || {}), ...(result || {}) };
  state.currentItem = itemId;
  renderResult();
  show("result");
}

/* ---------------- result ---------------- */
function renderResult() {
  const itemId = state.currentItem;
  if (!itemId) return;
  const r = resolve(itemId, state.region);
  const item = r.item;
  const res = state.lastResult || {};
  const topScore = res.scores && res.scores[itemId] != null ? res.scores[itemId] : res.top ? (res.top.find((t) => t.itemId === itemId) || {}).score : null;
  const method = res.method;
  const alternatives = (res.top || []).filter((t) => t.itemId !== itemId).slice(0, 3);
  const conf = r.confidence;

  const methodLine =
    method === "clip"
      ? "on-device CLIP zero-shot · nothing uploaded"
      : method === "heuristic"
        ? "offline estimate (model unavailable) — please confirm"
        : "chosen by hand";

  const confidenceBlock =
    topScore == null
      ? ""
      : `<div class="conf">
           <div class="conf-bar"><i style="width:${Math.round(topScore * 100)}%"></i></div>
           <strong>${Math.round(topScore * 100)}%</strong>
           <span class="method">${methodLine}</span>
         </div>`;

  const uncertain =
    (method === "clip" && topScore != null && topScore < 0.4) || method === "heuristic"
      ? `<div class="uncertain">We are not confident. Tap the right item below — the rules are exact, the recognition is not.</div>`
      : "";

  const alternativesBlock = alternatives.length
    ? `<div class="conf" style="margin-top:6px;gap:6px">
        <span class="method">Also possible:</span>
        ${alternatives.map((a) => `<button type="button" class="btn ghost small" data-item="${a.itemId}">${esc(ITEMS_BY_ID[a.itemId]?.en || a.itemId)} · ${Math.round(a.score * 100)}%</button>`).join("")}
      </div>`
    : "";

  const stepsKey = `${state.region}:${itemId}`;
  const done = state.steps[stepsKey] || [];
  const steps = r.steps
    .map(
      (s, i) => `<li>
        <input type="checkbox" id="step-${i}" data-step="${i}" ${done.includes(i) ? "checked" : ""}>
        <label for="step-${i}">${esc(s)}</label>
      </li>`
    )
    .join("");

  const warnings = r.warn.length
    ? `<div class="card">
        <div class="card-head"><h2>What usually goes wrong</h2></div>
        <ul class="warn-list">${r.warn.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>
       </div>`
    : "";

  const sources = r.sources.length
    ? `<div class="card">
        <div class="card-head"><h2>Why this answer</h2><span class="muted">${esc(r.pack.city)} rules</span></div>
        <ul class="sources">
          ${r.sources
            .map(
              (s) => `<li>
                <q>${esc(s.quote)}</q>
                <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>
                <span class="retrieved">read ${esc(s.retrieved || "")}</span>
              </li>`
            )
            .join("")}
        </ul>
       </div>`
    : "";

  const conflict = r.conflicts.length
    ? r.conflicts
        .map(
          (c) => `<div class="conflict">
            <h3>${esc(c.title)}</h3>
            <div class="two">
              <div><b>National / other</b><p>${esc(c.national.text)}</p></div>
              <div><b>${esc(r.pack.city)}</b><p>${esc(c.local.text)}</p></div>
            </div>
            <p class="note">${esc(c.note)}</p>
          </div>`
        )
        .join("")
    : "";

  const comparison = compareItem(itemId);
  const compareRows = comparison
    .map((row) => {
      const p = row.pack;
      const bin = row.bin;
      return `<tr class="${p.id === state.region ? "current" : ""}">
        <td>${esc(p.city)} <span class="muted" style="font-size:.8rem">${esc(p.country)}</span></td>
        <td>${bin ? `<span class="binpill" style="--b:${bin.color}"><i></i>${esc(bin.en)}</span>` : "—"}</td>
        <td>${bin ? esc(bin.stream) : "—"}</td>
        <td>${row.confidence === "unverified" ? '<span class="tag unverified">unverified</span>' : `<span class="tag">${esc(row.confidence)}</span>`}</td>
      </tr>`;
    })
    .join("");

  const confNote =
    conf === "unverified"
      ? `<div class="uncertain">We could not find an official line for this item in ${esc(r.pack.city)}. The answer is our best reading — confirm with your district office before relying on it.</div>`
      : conf === "derived"
        ? `<p class="muted" style="font-size:.8rem;margin-top:8px">Derived from an official list rather than a line naming this exact item.</p>`
        : "";

  const thumb = state.lastImage || "";

  $("#result-body").innerHTML = `
    <div class="result-head">
      ${thumb ? `<img src="${thumb}" alt="">` : `<div class="result-head img"></div>`}
      <div>
        <p class="eyebrow" style="margin-bottom:4px">You are holding</p>
        <h2>${esc(item.en)}</h2>
        <p class="ko-sub">${esc(item.ko)}</p>
        ${confidenceBlock}
        ${uncertain}
        ${alternativesBlock}
      </div>
    </div>

    <div class="bin-card" style="--bin:${r.bin.color}">
      <div class="bin-chip">${icon(r.bin.icon)}</div>
      <div>
        <span class="label">Put it in</span>
        <h3>${esc(r.bin.en)}</h3>
        <p class="ko-sub">${esc(r.bin.ko)}</p>
        <p class="hint">${esc(hintFor(r.bin, r.pack))}</p>
      </div>
    </div>
    ${confNote}

    <div class="result-cols">
      <div class="card">
        <div class="card-head"><h2>Prep it — this is what decides the bin</h2></div>
        <ul class="steps">${steps}</ul>
        ${r.extra ? `<p class="muted" style="font-size:.84rem;margin-top:12px">${esc(r.extra)}</p>` : ""}
      </div>
      ${warnings || `<div class="card"><div class="card-head"><h2>Nothing to watch out for</h2></div><p class="muted" style="font-size:.9rem">This one is straightforward in ${esc(r.pack.city)}.</p></div>`}
    </div>

    ${sources}
    ${conflict}

    <div class="card compare">
      <div class="card-head"><h2>Same item, four cities</h2><span class="muted">switch cities without leaving the answer</span></div>
      <table>
        <thead><tr><th>City</th><th>Bin</th><th>Stream</th><th></th></tr></thead>
        <tbody>${compareRows}</tbody>
      </table>
    </div>

    <div class="result-actions">
      <button type="button" class="btn" id="log-item">I sorted it this way</button>
      <button type="button" class="btn ghost" id="again">Analyze another</button>
      <button type="button" class="btn ghost" id="open-pack">See this city’s pack</button>
    </div>
  `;

  $("#result-body").onchange = (e) => {
    const cb = e.target.closest("input[data-step]");
    if (!cb) return;
    const key = `${state.region}:${state.currentItem}`;
    const set = new Set(state.steps[key] || []);
    cb.checked ? set.add(Number(cb.dataset.step)) : set.delete(Number(cb.dataset.step));
    state.steps[key] = [...set].sort();
    saveJSON(STORE_STEPS, state.steps);
  };
  $("#log-item")?.addEventListener("click", logCurrent);
  $("#again")?.addEventListener("click", () => show("home"));
  $("#open-pack")?.addEventListener("click", () => show("pack"));
  $$("#result-body [data-item]").forEach((b) => b.addEventListener("click", () => showResult(b.dataset.item, state.lastResult)));
}

/* ---------------- log & dashboard ---------------- */
function logCurrent() {
  const log = loadJSON(STORE_LOG, []);
  const item = ITEMS_BY_ID[state.currentItem];
  log.unshift({ itemId: state.currentItem, regionId: state.region, at: Date.now() });
  saveJSON(STORE_LOG, log.slice(0, 500));
  const kg = ((item?.weightG || 0) / 1000).toFixed(3);
  toast(`Logged ${item ? item.en : "item"} — ${kg} kg kept out of the wrong stream.`);
}

function renderDashboard() {
  const log = loadJSON(STORE_LOG, []);
  const m = impactOf(log);
  const co2 = m.co2e < 0.01 ? "0.00" : m.co2e.toFixed(2);
  $("#stats").innerHTML = `
    <div class="stat"><div class="k">Items sorted</div><div class="v">${m.count}</div><div class="u">logged in this browser</div></div>
    <div class="stat"><div class="k">Mis-sorts avoided</div><div class="v">${m.contaminationAvoided}</div><div class="u">items that looked recyclable but are not</div></div>
    <div class="stat"><div class="k">Diverted from landfill</div><div class="v">${m.divertedKg.toFixed(2)}</div><div class="u">kg, from typical item weights</div></div>
    <div class="stat"><div class="k">CO₂e avoided</div><div class="v">${co2}</div><div class="u">kg, estimate</div></div>
  `;

  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const count = log.filter((e) => e.at >= d.getTime() && e.at < next.getTime()).length;
    days.push({ label: d.toLocaleDateString("en-US", { weekday: "short" }), count });
  }
  const max = Math.max(1, ...days.map((d) => d.count));
  $("#chart").innerHTML = days
    .map((d) => `<div class="bar-wrap"><div class="fill" style="height:${Math.round((d.count / max) * 100)}%" title="${d.count} items"></div><span class="d">${d.label}</span></div>`)
    .join("");
  $("#chart-sub").textContent = `${log.length} item${log.length === 1 ? "" : "s"} logged`;

  $("#log-list").innerHTML = log.length
    ? log
        .slice(0, 40)
        .map((e) => {
          let bin = null;
          try { bin = resolve(e.itemId, e.regionId).bin; } catch {}
          const item = ITEMS_BY_ID[e.itemId];
          const when = new Date(e.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
          return `<li><span class="dot" style="--b:${bin ? bin.color : "#ccc"}"></span>
            <span>${esc(item ? item.en : e.itemId)} <span class="muted">→ ${esc(bin ? bin.en : "?")} · ${esc(PACKS_BY_ID[e.regionId]?.city || e.regionId)}</span></span>
            <span class="when">${esc(when)}</span></li>`;
        })
        .join("")
    : `<li class="empty">Nothing logged yet. Analyse an item and tap “I sorted it this way”.</li>`;

  $("#impact-method").innerHTML = `How this is counted: every logged item is resolved again against its city's pack, so the numbers follow the rules. Diverted weight uses typical consumer-item weights (${ITEMS.map((i) => `${i.en.toLowerCase()} ${i.weightG} g`).slice(0, 6).join(", ")}… see <a href="README.md#impact-method" target="_blank" rel="noopener">README</a>). CO₂e applies DESNZ 2026 material factors (primary minus closed-loop production: PET ${CO2E_FACTORS.pet.value}, mixed plastics ${CO2E_FACTORS.plastic.value}, paper ${CO2E_FACTORS.paper.value}, glass ${CO2E_FACTORS.glass.value} kg CO₂e/kg) and is <em>not</em> estimated for metals or textiles, where we have no comparable factor. Treat it as a direction, not an audit.`;

  $("#clear-log").onclick = () => {
    if (!log.length) return;
    if (!confirm("Clear the disposal log in this browser? This cannot be undone.")) return;
    saveJSON(STORE_LOG, []);
    renderDashboard();
    toast("Log cleared.");
  };
}

/* ---------------- rule pack view ---------------- */
function renderPack() {
  const p = PACKS_BY_ID[state.region];
  if (!p) return;
  $("#pack-title").textContent = `${p.city} pack`;
  $("#pack-pill").textContent = `${PACKS.length} cities loaded`;
  $("#pack-note").textContent = p.note;
  const itemCount = new Set([...Object.keys(p.categories)]).size;
  $("#pack-meta").innerHTML = `
    <dt>Region</dt><dd>${esc(p.region)}</dd>
    <dt>Bins</dt><dd>${Object.keys(p.bins).length}</dd>
    <dt>Category rules</dt><dd>${itemCount}</dd>
    <dt>Item overrides</dt><dd>${Object.keys(p.items || {}).length}</dd>
    <dt>Citations</dt><dd>${Object.keys(p.sources).length}</dd>
    <dt>Collection</dt><dd>${esc(p.collection)}</dd>
  `;
  $("#pack-json").textContent = JSON.stringify(p, null, 2);
  $("#pack-download").onclick = () => {
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${p.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
}

const SCHEMA_EXAMPLE = `{
  "id": "kr-bucheon",
  "city": "Bucheon",
  "country": "KR",
  "region": "Gyeonggi-do, Republic of Korea",
  "bins": {
    "clear_pet": { "en": "Transparent PET bin", "color": "#29b6f6",
                   "icon": "bottle", "stream": "recycle" }
  },
  "sources": {
    "bucheon": { "label": "Bucheon City — Recyclables",
                 "url": "https://...", "quote": "재활용 그물망에 담는 품목…",
                 "retrieved": "2026-12-02" }
  },
  "categories": {
    "clear_pet": { "bin": "clear_pet",
                   "steps": ["Empty and rinse", "Peel off the label"],
                   "warn": ["…"], "cite": ["bucheon"],
                   "confidence": "official" }
  },
  "items": { "milk_carton": { "steps": ["…"] } },
  "conflicts": [ { "itemIds": ["plastic_bag"], "title": "…",
                   "national": { "bin": "general", "text": "…", "cite": "mev" },
                   "local": { "bin": "recycle", "text": "…", "cite": "bucheon" },
                   "note": "…" } ]
}`;

/* ---------------- wiring ---------------- */
function wire() {
  $$("[data-nav]").forEach((el) =>
    el.addEventListener("click", (e) => {
      e.preventDefault();
      show(el.dataset.nav);
    })
  );
  $("#region-select").addEventListener("change", (e) => setRegion(e.target.value));
  $("#region-strip").addEventListener("click", (e) => {
    const b = e.target.closest("[data-region]");
    if (b) setRegion(b.dataset.region);
  });

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await toDataUrl(file, 720);
      analyse({ dataUrl, thumb: dataUrl, source: "photo" });
    } catch (err) {
      toast("That file could not be read as an image.");
    }
    e.target.value = "";
  });
  const drop = $("#drop");
  ["dragenter", "dragover"].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("drag"); })
  );
  ["dragleave", "drop"].forEach((ev) =>
    drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("drag"); })
  );
  drop.addEventListener("drop", async (e) => {
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file) return;
    const dataUrl = await toDataUrl(file, 720);
    analyse({ dataUrl, thumb: dataUrl, source: "photo" });
  });
  drop.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") $("#file-input").click();
  });

  $("#sample-grid").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-sample]");
    if (!b) return;
    const src = b.dataset.sample;
    try {
      const dataUrl = await toDataUrl(src, 720);
      analyse({ dataUrl, thumb: src, source: "sample", expects: b.dataset.expects });
    } catch {
      toast("Sample image did not load.");
    }
  });

  $("#search").addEventListener("input", (e) => renderSearch(e.target.value));
  $("#search").addEventListener("focus", (e) => renderSearch(e.target.value, true));
  $("#search-results").addEventListener("click", (e) => {
    const b = e.target.closest("[data-item]");
    if (!b) return;
    $("#search").value = "";
    $("#search-results").innerHTML = "";
    showResult(b.dataset.item, { method: "manual", top: [] });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-block")) $("#search-results").innerHTML = "";
  });

  $("#result-back").addEventListener("click", () => show("home"));
  $("#result-change").addEventListener("click", () => {
    show("home");
    setTimeout(() => $("#search").focus(), 80);
    toast("Type or pick the item instead.");
  });

  $("#scan-skip").addEventListener("click", () => {
    setScan(false);
    show("home");
    setTimeout(() => $("#search").focus(), 80);
  });

  $("#pack-upload").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    const box = $("#pack-validation");
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const check = validatePack(data);
      box.hidden = false;
      if (!check.ok) {
        box.className = "validation bad";
        box.innerHTML = `<strong>Rejected — ${check.errors.length} problem(s)</strong><ul>${check.errors.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
      } else {
        const reg = registerPack(data);
        box.className = "validation ok";
        box.innerHTML = `<strong>Loaded “${esc(data.city)}”</strong> — ${Object.keys(data.categories).length} rules, ${Object.keys(data.sources).length} sources. It is available in the city selector for this session.${
          check.warnings.length ? `<ul>${check.warnings.map((x) => `<li>warn: ${esc(x)}</li>`).join("")}</ul>` : ""
        }`;
        renderRegions();
        setRegion(data.id);
      }
    } catch (err) {
      box.hidden = false;
      box.className = "validation bad";
      box.textContent = `Not valid JSON: ${String(err.message || err)}`;
    }
    e.target.value = "";
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $("#search-results").innerHTML = "";
      if (!$("#scan").hidden) setScan(false);
    }
  });
}

/* ---------------- boot ---------------- */
async function boot() {
  $("#pack-schema").textContent = SCHEMA_EXAMPLE;
  wire();
  renderRegions();
  await loadSamples();
  renderSearch("");
  show("home");
  // Offline shell: only over https (a service worker and file:// do not mix).
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
boot();
