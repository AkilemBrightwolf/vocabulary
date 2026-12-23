import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeState } from "../js/etat.js";
import { mergeStates, signature } from "../js/fusion.js";

const T = Date.UTC(2026, 11, 1);
const make = (o) => normalizeState({ updatedAt: T, seed: 1, ...o });

test("chaque mot garde sa version la plus récente, quel que soit l'appareil", () => {
  const phone = make({ updatedAt: T + 9, w: { abscons: { t: T + 9, fav: T, box: 3 }, sagace: { t: T, box: 1 } } });
  const laptop = make({
    updatedAt: T + 5,
    w: { abscons: { t: T, box: 1 }, sagace: { t: T + 5, box: 2 }, fat: { t: T } },
  });
  for (const merged of [mergeStates(phone, laptop), mergeStates(laptop, phone)]) {
    assert.equal(merged.w.abscons.box, 3);
    assert.equal(merged.w.sagace.box, 2);
    assert.ok(merged.w.fat);
  }
});

test("les compteurs d'un même jour prennent le maximum", () => {
  const a = make({ updatedAt: T + 1, days: { "2026-12-01": { seen: 5, ok: 1 } } });
  const b = make({ days: { "2026-12-01": { seen: 2, ok: 4 }, "2026-11-30": { seen: 7 } } });
  assert.deepEqual(mergeStates(a, b).days, { "2026-12-01": { seen: 5, ok: 4 }, "2026-11-30": { seen: 7 } });
});

test("un mot supprimé sur un appareil ne revient pas de l'autre", () => {
  const mine = { id: "c1", mot: "essai", def: "…", t: T };
  const deleted = make({ updatedAt: T + 2, gone: { c1: T + 2 } });
  const stale = make({ updatedAt: T + 3, custom: [mine], w: { c1: { t: T } } });
  const merged = mergeStates(deleted, stale);
  assert.deepEqual(merged.custom, []);
  assert.equal(merged.w.c1, undefined);
});

test("une remise à zéro efface les données antérieures de l'autre appareil", () => {
  const reset = make({ updatedAt: T + 10, resetAt: T + 10 });
  const stale = make({ w: { abscons: { t: T } }, days: { "2026-12-01": { seen: 3 } } });
  const merged = mergeStates(reset, stale);
  assert.deepEqual(merged.w, {});
  assert.deepEqual(merged.days, {});
});

test("un réglage choisi l'emporte sur la valeur par défaut d'un appareil neuf", () => {
  const chosen = make({ settings: { goalNew: 50, at: { goalNew: T } } });
  const fresh = make({ updatedAt: T + 99 });
  assert.equal(mergeStates(fresh, chosen).settings.goalNew, 50);
});

test("fusionner deux fois ne change plus rien : pas de synchronisation en boucle", () => {
  const a = make({ updatedAt: T + 1, w: { fat: { t: T + 1 } } });
  const b = make({ w: { sagace: { t: T } }, days: { "2026-12-01": { seen: 1 } } });
  const once = normalizeState(mergeStates(a, b));
  assert.equal(signature(normalizeState(mergeStates(once, once))), signature(once));
  assert.equal(signature(normalizeState(mergeStates(b, once))), signature(once));
});
