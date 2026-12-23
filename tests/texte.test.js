import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeHTML, normalizeText, sameWord, tidyTypography } from "../js/texte.js";
import { fromBase64, parseRepo, toBase64 } from "../js/github.js";

test("la saisie accepte l'absence d'accent, le féminin et le pluriel", () => {
  assert.ok(sameWord("logorrhee", "logorrhée"));
  assert.ok(sameWord("claudicante", "claudicant"));
  assert.ok(sameWord("spécieuses", "spécieux"));
  assert.ok(sameWord("frondeuse", "frondeur"));
  assert.ok(!sameWord("fatal", "fat"));
  assert.ok(!sameWord("", "fat"));
});

test("comparaison sans accents ni casse", () => assert.equal(normalizeText("  L’Émoi  vrai "), "l'emoi vrai"));

test("le HTML est échappé", () => assert.equal(escapeHTML(`<b a="1">'&`), "&lt;b a=&quot;1&quot;&gt;&#39;&amp;"));

test("la typographie remplace apostrophes et tirets", () =>
  assert.equal(tidyTypography("l'idée — ici"), "l’idée, ici"));

test("adresse de dépôt : forme courte, adresse complète, refus du reste", () => {
  assert.equal(parseRepo("moi/mes-donnees"), "moi/mes-donnees");
  assert.equal(parseRepo(" https://github.com/moi/mes-donnees.git "), "moi/mes-donnees");
  assert.equal(parseRepo("https://github.com/moi/mes-donnees/"), "moi/mes-donnees");
  assert.equal(parseRepo("mes-donnees"), null);
});

test("le contenu envoyé à GitHub garde les accents et la phonétique", () => {
  const text = "œuvre /ʁɛ̃/ « été »";
  assert.equal(fromBase64(toBase64(text)), text);
});
