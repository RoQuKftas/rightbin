// RightBin — on-device recognition
// Primary path: CLIP zero-shot through Transformers.js, running in this tab (WebGPU/WASM).
// The model is downloaded once (~40 MB, quantized) and then cached by the browser.
// Nothing is uploaded: there is no server to upload to.
// Fallback: if the model cannot load (offline, blocked CDN), a small heuristic reads the
// image's colours and shape so the screen is never empty — and says plainly that it guessed.

import { labelsForModel, ITEMS } from "./items.js";

const CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5";
const MODEL = "Xenova/clip-vit-base-patch32";

let pipePromise = null;
let progressSink = null;
let modelState = "idle"; // idle | loading | ready | failed
let modelError = "";

export function getModelState() {
  return { state: modelState, error: modelError };
}

function forwardProgress(p) {
  if (typeof progressSink !== "function") return;
  if (p.status === "progress" && p.file) {
    progressSink({ phase: "download", file: p.file, percent: Math.round(p.progress || 0) });
  } else if (p.status === "ready") {
    progressSink({ phase: "ready", percent: 100 });
  } else if (p.status === "initiate") {
    progressSink({ phase: "start", file: p.file, percent: 0 });
  }
}

export async function loadModel(onProgress) {
  progressSink = onProgress;
  if (pipePromise) return pipePromise;
  modelState = "loading";
  pipePromise = (async () => {
    const { pipeline, env } = await import(CDN);
    env.allowLocalModels = false;
    env.useBrowserCache = true;
    const classifier = await pipeline("zero-shot-image-classification", MODEL, {
      dtype: "q8",
      progress_callback: forwardProgress,
    });
    modelState = "ready";
    return classifier;
  })().catch((err) => {
    modelState = "failed";
    modelError = String((err && err.message) || err);
    pipePromise = null;
    throw err;
  });
  return pipePromise;
}

// Turn any image (File, URL, <img>) into a normalised JPEG data URL at <= 640 px.
export function toDataUrl(source, maxSize = 640) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = () => reject(new Error("Could not read that image."));
    if (source instanceof Blob) {
      const url = URL.createObjectURL(source);
      img.onload = ((prev) => () => {
        prev();
        URL.revokeObjectURL(url);
      })(img.onload);
      img.src = url;
    } else {
      img.src = typeof source === "string" ? source : source.src;
    }
  });
}

export async function classify(imageDataUrl, onProgress) {
  const classifier = await loadModel(onProgress);
  const labels = labelsForModel();
  const raw = await classifier(imageDataUrl, labels.map((l) => l.label), {
    hypothesis_template: "This is a photo of {}.",
  });
  const best = new Map();
  for (const row of raw) {
    const match = labels.find((l) => l.label === row.label);
    if (!match || !match.item) continue;
    const prev = best.get(match.item);
    if (!prev || row.score > prev.score) best.set(match.item, { itemId: match.item, score: row.score, label: row.label });
  }
  const ranked = [...best.values()].sort((a, b) => b.score - a.score);
  return {
    method: "clip",
    top: ranked.slice(0, 3),
    scores: Object.fromEntries(ranked.map((r) => [r.itemId, r.score])),
  };
}

// --- colour/shape probe (not used for answers) --------------------------
// Kept for the record: we tried a five-signal heuristic as the offline fallback and it was
// not good enough to put a bin in front of a person — a dark photo of a pizza box scored
// highest as "plastic bottle". A confident wrong answer is worse than asking, so the app
// now falls back to search instead. See README → "What we deliberately did not do".
export async function colourProbe(imageDataUrl) {
  const img = await new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("Could not read that image."));
    i.src = imageDataUrl;
  });
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, 64, 64);
  const { data } = ctx.getImageData(0, 0, 64, 64);

  let r = 0, g = 0, b = 0, white = 0, sat = 0, edges = 0, warm = 0;
  let prevLum = null;
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const i = (y * 64 + x) * 4;
      const R = data[i], G = data[i + 1], B = data[i + 2];
      r += R; g += G; b += B;
      const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
      sat += mx === 0 ? 0 : (mx - mn) / mx;
      const lum = 0.299 * R + 0.587 * G + 0.114 * B;
      if (lum > 235) white++;
      if (prevLum !== null && Math.abs(lum - prevLum) > 28) edges++;
      prevLum = lum;
      if (R > 90 && R > G * 1.15 && G >= B * 0.85) warm++;
    }
  }
  const n = 64 * 64;
  const aspect = img.naturalHeight / img.naturalWidth;
  const brightness = (r + g + b) / (3 * n) / 255;
  const saturation = sat / n;
  const whiteRatio = white / n;
  const edgeRatio = edges / (n - 64);
  const warmRatio = warm / n;

  const scored = [
    { itemId: "pet_bottle_clear", s: 0.22 + (aspect > 1.4 ? 0.3 : 0) + (saturation < 0.18 ? 0.18 : 0) + (whiteRatio > 0.25 ? 0.1 : 0) },
    { itemId: "receipt", s: 0.1 + (edgeRatio > 0.16 ? 0.4 : 0) + (saturation < 0.1 ? 0.2 : 0) + (aspect < 0.9 ? 0.1 : 0) },
    { itemId: "pizza_box", s: 0.1 + (warmRatio > 0.35 ? 0.35 : 0) + (aspect < 1 ? 0.15 : 0) },
    { itemId: "cardboard_box", s: 0.1 + (warmRatio > 0.45 ? 0.3 : 0) + (aspect < 1.3 ? 0.12 : 0) },
    { itemId: "aluminum_can", s: 0.1 + (saturation > 0.35 ? 0.22 : 0) + (aspect > 1.3 ? 0.15 : 0) },
    { itemId: "glass_bottle", s: 0.1 + (g > r * 1.15 ? 0.2 : 0) + (aspect > 1.3 ? 0.15 : 0) },
    { itemId: "toothbrush", s: 0.08 + (aspect > 2.2 ? 0.25 : 0) },
  ].sort((a, b) => b.s - a.s);

  const total = scored.reduce((acc, s) => acc + s.s, 0) || 1;
  return {
    method: "heuristic",
    topMany: scored.slice(0, 3).map((s) => ({ itemId: s.itemId, score: s.s / total })),
    top: scored.slice(0, 3).map((s) => ({ itemId: s.itemId, score: s.s / total })),
    features: { aspect: +aspect.toFixed(2), brightness: +brightness.toFixed(2), saturation: +saturation.toFixed(2), whiteRatio: +whiteRatio.toFixed(2), edgeRatio: +edgeRatio.toFixed(2) },
  };
}

export function itemName(id) {
  const i = ITEMS.find((x) => x.id === id);
  return i ? i.en : id;
}
