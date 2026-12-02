# Evaluation

Two things are being evaluated, and they fail differently:

1. **Does the recogniser name the item?** — a model question.
2. **Does the pack give the right bin?** — a data question.

The second one is testable to a high standard: it is a rule engine over published text, and `/tests/`
spends 48 assertions on it. The first one is a small, honest sample, reported as such.

---

## 1. Rule engine — 48 assertions, 48 passing

`tests/cases.js` runs in the browser at [`/tests/`](https://rightbin-app.netlify.app/tests/) and in CI through
`node scripts/verify-packs.mjs`. It checks, across **4 cities × 28 items = 112 resolutions**:

* every item resolves to a bin that exists in that pack;
* every rule carries at least two prep steps;
* every rule cites a source, and every source has an `https` URL, a quote and the date it was read;
* all four packs pass schema validation (no dangling bins, sources or category references);
* conflicts reference real items, bins and sources;
* the documented city-to-city differences actually resolve differently (PET, pizza box, paper cups,
  chopsticks, plastic bags, styrofoam, batteries, sanitary waste …);
* unverified rules are flagged and carry a warning;
* the impact maths divide correctly (3 logged items → 2 contaminations avoided, 28 g diverted).

Result on 2026-12-02, live and in CI: **48 / 48 PASS**.

## 2. Recognition — measured on the six built-in samples

Protocol (small and reproducible):

* Six photos, one per sample button, each a real photograph of a real item (sources in `CREDITS.md`).
* Model `Xenova/clip-vit-base-patch32`, `dtype: q8`, zero-shot over **28 item prompts + 3 "none of these"**
  labels, `hypothesis_template: "This is a photo of {}."`, images normalised to a 720 px JPEG.
* Metric: **top-1** = the item card shown first; **top-3** = the item is one tap away.
* Run 2026-12-02, Chrome on Windows, WebAssembly backend, live deployment.

| # | Sample | Expected | Top-1 prediction | Score | Top-1 | In top-3 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Clear PET water bottle | `pet_bottle_clear` | Transparent PET bottle | 57 % | ✅ | ✅ |
| 2 | Greasy pizza box | `pizza_box` | Greasy pizza box | 65 % | ✅ | ✅ |
| 3 | Paper receipt | `receipt` | Paper receipt | 71 % | ✅ | ✅ |
| 4 | Toothbrushes | `toothbrush` | Toothbrush | 65 % | ✅ | ✅ |
| 5 | Aluminum can | `aluminum_can` | Aluminum can | 42 % | ✅ | ✅ |
| 6 | Glass bottles (soju, in a sack) | `glass_bottle` | **Colored PET bottle** | 53 % | ❌ | ✅ (Glass bottle, 20 %) |

**Top-1: 5/6. Top-3: 6/6.**

### The failure, read honestly

Sample 6 is a sack of green soju bottles photographed from above. The model's strongest prompt is
*"a green plastic bottle"* — the colour and the bottle silhouette dominate, and the glass prompt only reaches
20 %. Two things follow:

* The UI is built for exactly this: 53 % is above the "not confident" line, but the **Glass bottle · 20 %**
  chip sits one tap below the title, and the bin answer is then re-resolved instantly. Nothing is hidden.
* It is a real limitation of CLIP on material: **bottle shape is easy, bottle material is hard**. We chose not
  to hand-tune the prompts until the demo scored 6/6 — that would be fitting the test, not the problem.

### What this number is not

n = 6, curated by the person who built the app, on clean single-object photos — the easiest possible
distribution. It says nothing about a cluttered kitchen counter, a wet label, or a Korean brand the model has
never seen. A small honest measurement beats a large invented one.

### Known weaknesses (design targets, not surprises)

* **Compound items.** A pizza box with a slice still in it can be read as *pizza*. The box prompt stays in the
  top three; the fix is composition-aware prompts, not a bigger model.
* **Material twins.** Clear PET vs clear glass vs clear plastic cup. This is what the top-3 chips are for.
* **Local brands.** Prompts are English; dense Korean packaging is harder than this sample set implies. The
  search box is a first-class path for that reason, not a fallback.
* **Small or distant objects** fall below the useful scale of a 224 px CLIP input.

### Next measurement (before submission)

1. 120 household photos taken by the author: 28 classes × 3–4 photos, mixed lighting and clutter.
2. Report top-1 / top-3, a confusion matrix, and the ten worst cases.
3. Re-run after prompt tuning — and keep the failing photos in the repo so the number can be checked.

The protocol is fixed here, before the result, so the number cannot be chosen after the fact.

## 3. What is *not* measured yet

* **Behaviour change.** The dashboard logs one household's use. A 7-day trial with 8 households is planned and
  would be reported as n = 8, not as a trend.
* **Contamination reduction.** Claiming this without a controlled trial would be dishonest. The app claims only
  that it tells you the published rule and shows where the text came from.
* **Rule correctness by an authority.** Every quote was read on the source page on 2026-12-02, but no city
  office has reviewed the packs. Two items (Austin receipts, Bengaluru receipts) are already marked
  `unverified` for this reason.
