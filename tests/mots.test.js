/* Contrôle de la bibliothèque : à lancer après toute modification de data/mots.json. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LEVELS, THEMES, TRAP_TYPES } from "../js/constantes.js";
import { normalizeState, reindexWords, setState, wordsById } from "../js/etat.js";
import { BANK, setBank } from "../js/mots.js";
import { clozeSentences, maskWord, pickDistractors } from "../js/questions.js";
import { ideaSearch } from "../js/recherche.js";
import { normalizeText } from "../js/texte.js";

const entries = JSON.parse(readFileSync(new URL("../data/mots.json", import.meta.url), "utf8"));
const REQUIRED = ["mot", "api", "nature", "niveau", "theme", "definition", "exemple"];
const TEXTS = ["id", "exemplePro", "autreExemple", "origine", "emploi", "explicationPiege", "concept"];
const LISTS = ["synonymes", "pieges", "exemplesConcept"];

setBank(entries);
setState(normalizeState(null));
reindexWords();

test("chaque fiche a ses champs obligatoires, sans champ inconnu", () => {
  for (const e of entries) {
    for (const k of REQUIRED) assert.ok(e[k], `${e.mot} : champ « ${k} » manquant`);
    for (const k of Object.keys(e))
      assert.ok([...REQUIRED, ...TEXTS, ...LISTS].includes(k), `${e.mot} : champ inconnu « ${k} »`);
    for (const k of LISTS) if (e[k]) assert.ok(Array.isArray(e[k]), `${e.mot} : « ${k} » doit être une liste`);
  }
});

test("niveaux, thèmes et types de pièges existent dans constantes.js", () => {
  const themes = THEMES.map((t) => t[0]);
  for (const e of entries) {
    assert.ok(LEVELS[e.niveau], `${e.mot} : niveau ${e.niveau}`);
    assert.ok(themes.includes(e.theme), `${e.mot} : thème ${e.theme}`);
    for (const p of e.pieges || []) assert.ok(TRAP_TYPES[p], `${e.mot} : piège ${p}`);
  }
});

test("aucun identifiant en double", () => {
  assert.equal(wordsById.size, entries.length);
});

test("la définition masquée ne donne pas la réponse", () => {
  const w = wordsById.get("prolixe");
  assert.ok(!normalizeText(maskWord(w, "Un auteur prolixe écrit trop.")).includes("prolixe"));
});

test("chaque mot trouve trois leurres distincts", () => {
  for (const w of BANK) assert.equal(new Set(pickDistractors(w).map((x) => x.id)).size, 3, w.mot);
});

test("les phrases à trous retrouvent les formes accordées", () => {
  assert.equal(clozeSentences(wordsById.get("sibyllin")).length, 3);
});

test("la recherche par idée trouve des mots pour les suggestions affichées", () => {
  for (const q of [
    "retarder une décision",
    "critiquer vivement",
    "éviter de répondre",
    "confirmer par des faits",
    "discours confus",
  ])
    assert.ok(ideaSearch(q).length >= 3, q);
  assert.equal(ideaSearch("abscons")[0].id, "abscons");
});
