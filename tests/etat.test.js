import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeState } from "../js/etat.js";

test("un ancien export garde ses fiches et perd ses métadonnées de génération", () => {
  const state = normalizeState({
    custom: [
      {
        id: "c1",
        mot: "essai",
        def: "Définition saisie.",
        src: "ancienne-origine",
        doute: ["def"],
        vrf: "comparée aux dictionnaires",
      },
    ],
  });
  assert.deepEqual(state.custom, [
    { id: "c1", mot: "essai", def: "Définition saisie.", vrf: "comparée aux dictionnaires" },
  ]);
});
