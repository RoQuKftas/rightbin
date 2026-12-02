// RightBin — rule engine
// resolve(itemId, regionId) -> a single answer: bin, prep steps, warnings, sources, conflicts.
// Rules are data. The engine only merges an item override over its category default and
// attaches any documented disagreement between the national and local rule.

import seoul from "./regions/kr-seoul.js";
import bucheon from "./regions/kr-bucheon.js";
import austin from "./regions/us-austin.js";
import bengaluru from "./regions/in-bengaluru.js";
import { ITEMS_BY_ID } from "./items.js";

export const PACKS = [bucheon, seoul, austin, bengaluru];
export const PACKS_BY_ID = Object.fromEntries(PACKS.map((p) => [p.id, p]));

export function defaultRegion() {
  return "kr-bucheon";
}

function merge(base, override) {
  if (!override) return { ...base };
  const out = { ...base, ...override };
  if (!override.steps) out.steps = base.steps;
  if (!override.warn) out.warn = base.warn;
  if (!override.cite) out.cite = base.cite;
  return out;
}

export function resolve(itemId, regionId) {
  const pack = PACKS_BY_ID[regionId] || PACKS[0];
  const item = ITEMS_BY_ID[itemId];
  if (!item) throw new Error(`Unknown item: ${itemId}`);
  const base = pack.categories[item.cat];
  if (!base) throw new Error(`Pack ${pack.id} has no rule for category ${item.cat}`);
  const rule = merge(base, pack.items[itemId]);
  const bin = pack.bins[rule.bin];
  if (!bin) throw new Error(`Pack ${pack.id} rule for ${itemId} points at unknown bin ${rule.bin}`);
  const sources = (rule.cite || [])
    .map((key) => ({ key, ...(pack.sources[key] || {}) }))
    .filter((s) => s.url);
  const conflicts = (pack.conflicts || []).filter((c) => c.itemIds.includes(itemId));
  return {
    pack,
    item,
    bin,
    binId: rule.bin,
    steps: rule.steps || [],
    warn: rule.warn || [],
    sources,
    conflicts,
    confidence: rule.confidence || "derived",
    note: rule.note || "",
    extra: rule.extra || base.extra || "",
  };
}

export function compareItem(itemId) {
  return PACKS.map((pack) => {
    try {
      const r = resolve(itemId, pack.id);
      return { pack, bin: r.bin, confidence: r.confidence };
    } catch (e) {
      return { pack, bin: null, confidence: "unverified", error: String(e.message || e) };
    }
  });
}

// ---- validation (used by the test page and the "add your city" importer) ----
export function validatePack(pack) {
  const errors = [];
  const warnings = [];
  if (!pack || typeof pack !== "object") return { ok: false, errors: ["pack is not an object"], warnings };
  if (!pack.id) errors.push("missing id");
  if (!pack.bins || !Object.keys(pack.bins).length) errors.push("missing bins");
  for (const [key, bin] of Object.entries(pack.bins || {})) {
    if (!bin.en) errors.push(`bin ${key} has no English name`);
    if (!/^#[0-9a-fA-F]{6}$/.test(bin.color || "")) warnings.push(`bin ${key} color is not a 6-digit hex`);
    if (!["recycle", "organic", "trash", "dropoff", "special"].includes(bin.stream))
      errors.push(`bin ${key} has unknown stream ${bin.stream}`);
  }
  if (!pack.categories || !Object.keys(pack.categories).length) errors.push("missing categories");
  for (const [key, rule] of Object.entries(pack.categories || {})) {
    if (!pack.bins[rule.bin]) errors.push(`category ${key} points at unknown bin ${rule.bin}`);
    if (!rule.steps || !rule.steps.length) warnings.push(`category ${key} has no steps`);
    for (const c of rule.cite || []) if (!pack.sources || !pack.sources[c]) errors.push(`category ${key} cites unknown source ${c}`);
  }
  for (const [id, rule] of Object.entries(pack.items || {})) {
    if (!ITEMS_BY_ID[id]) warnings.push(`override ${id} is not in the item catalog`);
    if (rule.bin && !pack.bins[rule.bin]) errors.push(`override ${id} points at unknown bin ${rule.bin}`);
    for (const c of rule.cite || []) if (!pack.sources[c]) errors.push(`override ${id} cites unknown source ${c}`);
  }
  for (const c of pack.conflicts || []) {
    for (const ref of [c.national, c.local]) {
      if (ref && ref.bin && !ref.external && !pack.bins[ref.bin])
        warnings.push(`conflict "${c.title}" references bin ${ref.bin} that is not in this pack`);
      if (ref && ref.cite && !pack.sources[ref.cite]) errors.push(`conflict "${c.title}" cites unknown source ${ref.cite}`);
    }
  }
  return { ok: errors.length === 0, errors, warnings };
}

// Register a pack imported at runtime (validated first). Returns the validation result.
export function registerPack(candidate) {
  const check = validatePack(candidate);
  if (!check.ok) return check;
  if (!PACKS_BY_ID[candidate.id]) PACKS.push(candidate);
  PACKS_BY_ID[candidate.id] = candidate;
  return check;
}

// ---- impact maths ----
// Weights: typical consumer item, grams. CO2e factors: DESNZ 2026 material factors,
// primary production minus closed-loop production (kg CO2e per kg of material).
export const CO2E_FACTORS = {
  pet: { value: 1.65, label: "PET: 3,861.6 − 2,211.6 kg CO₂e/t" },
  plastic: { value: 1.6, label: "Mixed plastics: 3,170.5 − 1,573.1 kg CO₂e/t" },
  paper: { value: 0.22, label: "Paper & board: 1,287.0 − 1,067.3 kg CO₂e/t" },
  glass: { value: 0.58, label: "Glass: 1,402.8 − 823.2 kg CO₂e/t" },
  metal: null,
  textile: null,
  organic: null,
  wood: null,
};

export function impactOf(logEntries) {
  let divertedKg = 0;
  let co2e = 0;
  let contaminationAvoided = 0;
  let recycled = 0;
  for (const entry of logEntries) {
    const item = ITEMS_BY_ID[entry.itemId];
    if (!item) continue;
    let bin;
    try {
      bin = resolve(entry.itemId, entry.regionId).bin;
    } catch {
      continue;
    }
    const kg = (item.weightG || 0) / 1000;
    if (bin.stream === "recycle" || bin.stream === "organic") {
      divertedKg += kg;
      recycled += 1;
      const f = CO2E_FACTORS[item.material];
      if (f) co2e += kg * f.value;
    }
    if (item.looksRecyclable && bin.stream === "trash") contaminationAvoided += 1;
  }
  return { count: logEntries.length, divertedKg, co2e, contaminationAvoided, recycled };
}
