# RightBin

**Point at it. We'll tell you the right bin — for your street — and show the regulation behind the answer.**

[![CI](https://github.com/RoQuKftas/rightbin/actions/workflows/ci.yml/badge.svg)](https://github.com/RoQuKftas/rightbin/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0e7a56.svg)](LICENSE)
[![No build step](https://img.shields.io/badge/build-none%20%C2%B7%20vanilla%20ES%20modules-0e7a56.svg)](#run-it-locally)
[![Runs on device](https://img.shields.io/badge/inference-on--device-0e7a56.svg)](#how-it-works)

Built for **Arbiter Hacks V1** — Theme track: *Rethinking Waste*.

Live demo: **https://rightbin-app.netlify.app** · Tests: **[`/tests/`](https://rightbin-app.netlify.app/tests/)** (48/48 passing)

| Same photo, two cities | The rule engine's receipts |
| --- | --- |
| ![Result in Seoul](docs/result-seoul.jpg) | ![Rule packs](docs/packs.jpg) |

<sub>Seoul: pay-as-you-throw. Austin: green compost cart, for the same 65 %-confident pizza box. Every line links to the sentence it came from.</sub>

---

## The problem is not laziness. It's that the rule changes at the next street.

In Korea, **34.3 % of everything that arrives at public recycling sorting facilities is rejected and sent back**
— 366,188 of 1,066,335 tonnes in 2022 (Ministry of Environment data, reported by Newsis, 2024-10-08).
In the US, the curbside recycling stream carries about **17 % contamination** (The Recycling Partnership,
*2020 State of Curbside Recycling*). The reason is rarely indifference: the same object has a different
answer depending on where you stand.

* A **transparent PET bottle** must be separated under the Korean national guideline — but some districts
  instruct residents to put all PET together, and Seoul and Bucheon run visibly different vinyl rules.
* A **greasy pizza box** is landfill-bound in Seoul, and *compost* in Austin, Texas. Same box.
* **Toothbrushes, receipts and cling film** look recyclable and are not — in every city we cover, and
  every one of them can contaminate a whole batch.
* In Bengaluru everything recyclable goes into **one blue dry-waste bin**; in Seoul a single bottle can
  need a dedicated clear-PET stream.

A generic "how do I recycle" chatbot makes this worse, because it answers with the average of many places.
RightBin answers with **your** place, and shows the sentence it came from.

## What it does

1. **Recognise the item on your device.** A quantized CLIP model (ViT-B/32, ONNX) runs in the browser through
   Transformers.js — WebGPU when available, WebAssembly otherwise. No server, no API key, no photo ever
   leaving the tab. If the model cannot load (offline, blocked CDN) the app says so and opens the item
   index instead: no confident guess without a model, and the rules keep working.
2. **Apply the city's rules, not a guess.** A rule pack per city (data, not code) resolves
   *item → bin → prep steps → warnings → citations*. National and local rules that disagree are shown
   side by side, with a note on which one applies where you live.
3. **Show the prep that decides the outcome.** "Empty, rinse, remove the label, cap back on" — because a
   clean bottle is recycled and a dirty one is not.
4. **Flag the failure modes.** Oil, food, mixed material, broken glass, batteries — the specific reason an
   item gets rejected, not a generic reminder.
5. **Prove the answer.** Every card carries the quoted sentence, the source URL and the date it was read.
   Where we could not find an official line, the card says **unverified** instead of inventing one.
6. **Log the impact locally.** Items sorted, mis-sorts prevented, kilograms diverted, and a CO₂e estimate
   with its factor table — all in `localStorage`, all computed from the same rules.

## Same item, four cities

| Item | Bucheon, KR | Seoul, KR | Austin, TX | Bengaluru, IN |
| --- | --- | --- | --- | --- |
| Transparent PET bottle | clear-PET stream (separate since 2021-12-25) | clear-PET bin | blue cart, cap on | blue dry waste |
| Greasy pizza box | pay-as-you-throw bag | pay-as-you-throw bag | **green compost cart** | blue dry waste |
| Coated paper cup | pay-as-you-throw bag | pay-as-you-throw bag | **blue cart** | blue dry waste |
| Wooden chopsticks | general waste | general waste | **green compost cart** | blue dry waste |
| Plastic carrier bag | recycling net | **separate clear vinyl bag** | store drop-off (never the cart) | blue dry waste |
| Styrofoam box | tied, clean | styrofoam bin | drop-off centre | blue dry waste |
| Toothbrush | general waste | general waste | trash | blue dry waste |

Those are not opinions — each cell is backed by a quote in the rule pack, and the app displays it.

## How it works

```
                    ┌──────────────────────────── browser tab ────────────────────────────┐
 photo / sample ───▶ │ canvas → 640 px JPEG ──▶ CLIP ViT-B/32 (ONNX, q8, ~40 MB, cached)  │
                     │                                │  zero-shot over 28 item prompts   │
                     │                                ▼                                   │
                     │                    top-3 candidates + confidence                   │
                     │                                │                                   │
                     │  rule engine ───────────────────┤  rules/<city>.js                  │
                     │   resolve(item, city)           │    bins · categories · overrides  │
                     │   → bin, steps, warnings,       │    sources (quote + url + date)   │
                     │     citations, conflicts        │    conflicts (national vs local)  │
                     │                                ▼                                   │
                     │                    result card · comparison · log                   │
                     └─────────────────────────────────────────────────────────────────────┘
                              no network after the model is cached (service worker + Cache API)
```

* **No framework, no bundler.** Vanilla ES modules; the whole app is a handful of files of HTML/CSS/JS.
  `python3 -m http.server` is enough to run it, which is deliberate: a judge should not need `npm install`.
* **The rules are data.** `js/regions/*.js` exports plain objects; the engine merges an item override over
  its category default and attaches documented conflicts. Adding a city means adding one file.
* **The model is real.** `js/classify.js` loads `Xenova/clip-vit-base-patch32` through Transformers.js and
  runs zero-shot classification against prompts like *"a clear plastic water bottle"*. Recognition and
  regulation are separate systems on purpose: a wrong guess costs one tap, a wrong rule costs a batch.

## Run it locally

```bash
git clone https://github.com/RoQuKftas/rightbin.git
cd rightbin
python3 -m http.server 8000     # any static server works
# open http://localhost:8000
```

First analysis downloads the model (~40 MB, quantized). After that it is served from the browser cache and
works offline. `http://localhost` is treated as a secure context, so the service worker and WebGPU are available.

Run the rule-engine tests: open **`/tests/`** (same assertions CI runs with `node scripts/verify-packs.mjs`).

## Rule packs

```js
{
  id: "kr-bucheon",
  city: "Bucheon",
  bins: { clear_pet: { en: "Transparent PET bin", ko: "투명 페트병", color: "#29b6f6",
                       icon: "bottle", stream: "recycle" } },
  sources: { bucheon: { label: "Bucheon City — Recyclables", url: "https://…",
                        quote: "재활용 그물망에 담는 품목: …", retrieved: "2026-12-02" } },
  categories: { clear_pet: { bin: "clear_pet", steps: ["…"], warn: ["…"], cite: ["bucheon"],
                             confidence: "official" } },
  items: { /* optional per-item overrides */ },
  conflicts: [ { itemIds: ["plastic_bag"], national: {…}, local: {…}, note: "…" } ]
}
```

`confidence` is the honesty dial:

* `official` — the instruction is quoted from a published city/ministry document.
* `derived` — follows from an official list or definition, but the exact item is not named.
* `unverified` — no official line found; the app tells the user to confirm with their district office.

The **Rule packs** screen validates an uploaded JSON pack (unknown bins, missing citations and dangling
references are rejected) and makes it usable in the city selector for the session.

## Accuracy — measured, not claimed

`EVALUATION.md` holds the protocol and the results. Short version, measured on the live build on 2026-12-02:

* **Rule engine: 48/48 assertions pass** (4 cities × 28 items, citations, schema, conflicts, impact maths).
* **Recognition: 5/6 top-1, 6/6 top-3** on the six built-in samples.

The one miss is in the file, with its numbers: a sack of green soju bottles is read as *colored PET* (53 %)
before *glass bottle* (20 %). We did not tune the prompts until the demo scored 6/6, because that would be
fitting the test rather than the problem — CLIP knows bottle shape far better than bottle material.

Recognition is the weakest link, so it is never trusted: the top three candidates are always on screen, the
score is shown, low confidence is labelled, and the keyword search bypasses the model entirely.

## Impact method

The app logs what you actually sorted, and recomputes each entry against its city's pack, so the numbers move
if the rules do.

* **Diverted weight** uses a typical consumer-item weight per item (PET bottle 28 g, glass bottle 300 g,
  greasy box 120 g … listed in `js/items.js`). It is an estimate of mass, not of outcome.
* **Mis-sorts prevented** counts logged items that *look* recyclable but whose correct bin is landfill in
  that city — receipts, greasy boxes, toothbrushes. This is the metric that matters for contamination.
* **CO₂e avoided** applies DESNZ 2026 material factors (primary production minus closed-loop production:
  PET 1.65, mixed plastics 1.60, paper 0.22, glass 0.58 kg CO₂e per kg). Metals and textiles are **not**
  estimated, because we do not have a comparable published factor — the dashboard says so instead of
  inventing one.

## What we deliberately did not do

* **No server-side model, no LLM in the answer path.** A waste-sorting app that uploads your kitchen photo
  and asks a cloud model for a regulation is both a privacy problem and an audit problem. The answer must
  be reproducible from the pack — and it is.
* **No "all cities" claim.** Four cities, 22 categories, 28 items, each with a source. Coverage is small
  and honest; the wizard is how it grows.
* **No invented numbers.** Every figure in the app links to the sentence it came from. Where an item is
  missing (Austin receipts, for example) the card is marked `unverified` rather than filled in.
* **No training on user photos.** Nothing leaves the tab; there is no endpoint to send it to.
* **No offline guess.** We built a colour/shape heuristic as the offline fallback, measured it, and removed
  it: a dark photo of a pizza box scored highest as “plastic bottle”. Asking the user beats a confident
  wrong bin, so without the model the app opens the index and says why.

## Repo map

```
index.html                 single-page app shell
docs/                      screenshots used above
css/style.css              all styling (no framework)
js/app.js                  views, routing, dashboard, pack importer
js/classify.js             CLIP loader, zero-shot, image normalising
js/engine.js               resolve() · validatePack() · impact maths
js/items.js                item catalog + CLIP prompts + weights
js/regions/*.js            one rule pack per city (data only)
tests/index.html           browser test page (see docs/tests.jpg)
tests/cases.js             the assertions (shared with CI)
scripts/verify-packs.mjs   node entry point for CI
assets/samples/            six real photos a judge can click
.github/workflows/ci.yml   syntax · JSON · rule assertions · asset check
EVALUATION.md              accuracy protocol and measured results
CREDITS.md                 photo licenses
```

## AI disclosure

Built with **Claude (Claude Code)** as a coding assistant: architecture discussion, the rule-pack schema,
the UI, the tests and this document were drafted with it. The regulations are not model output — each one is
quoted from the city or ministry page linked in the pack, and read by a human on 2026-12-02. The recognition
model is open-source CLIP (`Xenova/clip-vit-base-patch32`), running locally.

## License

MIT for the code and rule packs. Sample photos keep their own licenses — see [CREDITS.md](CREDITS.md).
