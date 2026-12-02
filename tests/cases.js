// RightBin — the assertions, shared by the browser test page and `node scripts/verify-packs.mjs`.
// Pure data in, results out: no DOM here, so CI can run exactly what the demo page runs.
import { resolve, compareItem, validatePack, impactOf, PACKS } from "../js/engine.js";
import { ITEMS, ITEMS_BY_ID } from "../js/items.js";

export function runCases() {
  const results = [];
  const test = (name, fn) => {
    try {
      fn();
      results.push({ name, ok: true });
    } catch (e) {
      results.push({ name, ok: false, error: String((e && e.message) || e) });
    }
  };
  const eq = (actual, expected, label) => {
    if (actual !== expected) throw new Error(`${label || ""} expected "${expected}", got "${actual}"`);
  };
  const ok = (cond, msg) => {
    if (!cond) throw new Error(msg || "assertion failed");
  };
  const binOf = (item, region) => resolve(item, region).binId;

  /* ---------- structure ---------- */
  test("every catalog item resolves in every city", () => {
    for (const pack of PACKS) {
      for (const item of ITEMS) {
        const r = resolve(item.id, pack.id);
        ok(r.bin && r.bin.en, `${pack.id}/${item.id} has no bin`);
        ok(r.steps.length >= 2, `${pack.id}/${item.id} has fewer than 2 prep steps`);
      }
    }
  });

  test("every rule cites at least one source that exists", () => {
    for (const pack of PACKS) {
      for (const item of ITEMS) {
        const r = resolve(item.id, pack.id);
        ok(r.sources.length >= 1, `${pack.id}/${item.id} has no citation`);
        for (const s of r.sources) {
          ok(/^https:\/\//.test(s.url), `${pack.id}/${item.id} source has no https url`);
          ok((s.quote || "").length > 10, `${pack.id}/${item.id} source has no quote`);
          ok(s.retrieved, `${pack.id}/${item.id} source has no retrieved date`);
        }
      }
    }
  });

  test("all four packs pass schema validation", () => {
    for (const pack of PACKS) {
      const v = validatePack(pack);
      ok(v.ok, `${pack.id}: ${v.errors.join("; ")}`);
    }
  });

  test("every bin colour is a 6-digit hex", () => {
    for (const pack of PACKS) {
      for (const [k, b] of Object.entries(pack.bins)) ok(/^#[0-9a-f]{6}$/i.test(b.color), `${pack.id}/${k}`);
    }
  });

  test("each city has at least 5 bins and 15 category rules", () => {
    for (const pack of PACKS) {
      // Austin genuinely runs five streams (blue, green, trash, drop-off, HHW);
      // the assertion tests that a pack describes a real system, not a bin count.
      ok(Object.keys(pack.bins).length >= 5, `${pack.id} bins`);
      ok(Object.keys(pack.categories).length >= 15, `${pack.id} categories`);
    }
  });

  test("conflicts only reference items and bins that exist", () => {
    for (const pack of PACKS) {
      for (const c of pack.conflicts || []) {
        ok(c.itemIds.every((id) => ITEMS_BY_ID[id]), `${pack.id} conflict names unknown item`);
        for (const side of [c.national, c.local]) {
          if (!side.external) ok(pack.bins[side.bin], `${pack.id} conflict references unknown bin ${side.bin}`);
          ok(pack.sources[side.cite], `${pack.id} conflict references unknown source ${side.cite}`);
        }
      }
    }
  });

  /* ---------- the same item, different answers ---------- */
  test("clear PET — Seoul separates it", () => eq(binOf("pet_bottle_clear", "kr-seoul"), "clear_pet"));
  test("clear PET — Bucheon separates it", () => eq(binOf("pet_bottle_clear", "kr-bucheon"), "clear_pet"));
  test("clear PET — Austin puts it in one stream", () => eq(binOf("pet_bottle_clear", "us-austin"), "blue"));
  test("clear PET — Bengaluru puts it in dry waste", () => eq(binOf("pet_bottle_clear", "in-bengaluru"), "blue"));
  test("colored PET is not clear PET in Seoul", () => eq(binOf("pet_bottle_colored", "kr-seoul"), "plastic"));

  test("greasy pizza box — Seoul: pay-as-you-throw", () => eq(binOf("pizza_box", "kr-seoul"), "general"));
  test("greasy pizza box — Bucheon: pay-as-you-throw", () => eq(binOf("pizza_box", "kr-bucheon"), "general"));
  test("greasy pizza box — Austin: green compost cart", () => eq(binOf("pizza_box", "us-austin"), "green"));
  test("greasy pizza box — Bengaluru: dry waste", () => eq(binOf("pizza_box", "in-bengaluru"), "blue"));

  test("receipt — Seoul: general waste", () => eq(binOf("receipt", "kr-seoul"), "general"));
  test("receipt — Austin: trash", () => eq(binOf("receipt", "us-austin"), "trash"));

  test("toothbrush — Seoul: general", () => eq(binOf("toothbrush", "kr-seoul"), "general"));
  test("toothbrush — Austin: trash", () => eq(binOf("toothbrush", "us-austin"), "trash"));
  test("toothbrush — Bengaluru: dry waste, non-recyclable", () => eq(binOf("toothbrush", "in-bengaluru"), "blue"));

  test("wooden chopsticks — Austin composts them", () => eq(binOf("chopsticks", "us-austin"), "green"));
  test("wooden chopsticks — Seoul: general", () => eq(binOf("chopsticks", "kr-seoul"), "general"));

  test("coated paper cup — Austin recycles it", () => eq(binOf("paper_cup", "us-austin"), "blue"));
  test("coated paper cup — Seoul: non-recyclable", () => eq(binOf("paper_cup", "kr-seoul"), "general"));

  test("plastic bag — Seoul: vinyl stream", () => eq(binOf("plastic_bag", "kr-seoul"), "vinyl"));
  test("plastic bag — Bucheon: recycling net", () => eq(binOf("plastic_bag", "kr-bucheon"), "recycle"));
  test("plastic bag — Austin: store drop-off", () => eq(binOf("plastic_bag", "us-austin"), "dropoff"));

  test("cling film — Seoul: trash", () => eq(binOf("cling_wrap", "kr-seoul"), "general"));
  test("styrofoam box — Austin: drop-off, not the blue cart", () => eq(binOf("styrofoam_box", "us-austin"), "dropoff"));
  test("noodle cup — Seoul: general", () => eq(binOf("styrofoam_cup", "kr-seoul"), "general"));

  test("glass bottle — Seoul: glass bin", () => eq(binOf("glass_bottle", "kr-seoul"), "glass"));
  test("glass bottle — Austin: blue cart", () => eq(binOf("glass_bottle", "us-austin"), "blue"));
  test("broken glass — Seoul: wrapped, general", () => eq(binOf("broken_glass", "kr-seoul"), "general"));

  test("aluminum foil — Austin recycles foil balls", () => eq(binOf("foil", "us-austin"), "blue"));
  test("aluminum foil — Seoul: general", () => eq(binOf("foil", "kr-seoul"), "general"));

  test("food scraps — Seoul: food bin", () => eq(binOf("food_scraps", "kr-seoul"), "food"));
  test("food scraps — Austin: green cart", () => eq(binOf("food_scraps", "us-austin"), "green"));
  test("battery — Bengaluru: black special care", () => eq(binOf("battery", "in-bengaluru"), "black"));
  test("battery — Seoul: special box", () => eq(binOf("battery", "kr-seoul"), "special"));
  test("face mask — Bengaluru: red sanitary", () => eq(binOf("mask", "in-bengaluru"), "red"));
  test("old clothes — Austin: drop-off", () => eq(binOf("clothes", "us-austin"), "dropoff"));
  test("old clothes — Seoul: clothing bank", () => eq(binOf("clothes", "kr-seoul"), "textile"));

  /* ---------- honesty ---------- */
  test("unverified answers are marked, not hidden", () => {
    eq(resolve("receipt", "us-austin").confidence, "unverified");
    ok(resolve("receipt", "us-austin").warn.length > 0, "unverified rule must carry a warning");
  });
  test("the Seoul vinyl conflict reaches the user", () => {
    const r = resolve("plastic_bag", "kr-seoul");
    ok(r.conflicts.length >= 1, "conflict not attached");
    ok(r.conflicts[0].national && r.conflicts[0].local, "conflict must show both sides");
  });
  test("Bucheon vinyl conflict is attached too", () => {
    ok(resolve("plastic_bag", "kr-bucheon").conflicts.length >= 1);
  });

  /* ---------- comparison + impact ---------- */
  test("compareItem returns one row per city", () => {
    const rows = compareItem("pizza_box");
    eq(rows.length, PACKS.length);
    ok(rows.every((r) => r.bin), "a city failed to resolve pizza box");
    ok(new Set(rows.map((r) => r.bin.en)).size >= 3, "pizza box should differ across cities");
  });

  test("impact maths counts diverted weight and contaminations avoided", () => {
    const log = [
      { itemId: "pet_bottle_clear", regionId: "kr-seoul", at: Date.now() },
      { itemId: "receipt", regionId: "kr-seoul", at: Date.now() },
      { itemId: "pizza_box", regionId: "kr-seoul", at: Date.now() },
    ];
    const m = impactOf(log);
    eq(m.count, 3);
    eq(m.contaminationAvoided, 2);
    ok(Math.abs(m.divertedKg - 0.028) < 1e-9, `divertedKg ${m.divertedKg}`);
    ok(m.co2e > 0 && m.co2e < 0.05, `co2e ${m.co2e}`);
  });

  test("an invalid pack is rejected before it is used", () => {
    ok(!validatePack({ id: "x", bins: {}, categories: {} }).ok, "invalid pack must be rejected");
  });

  return results;
}
