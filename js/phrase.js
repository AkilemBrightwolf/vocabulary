/**
 * Exercice « Écrire une phrase » : comparaison à des phrases modèles et auto-évaluation.
 */
import { $, $$, toast } from "./dom.js";
import { mySentences, touchWordState, wordsById } from "./etat.js";
import { closeSheet, sheetStack } from "./feuille.js";
import { pickOne } from "./hasard.js";
import { icon } from "./icones.js";
import { updateTopBar } from "./navigation.js";
import { gradeWord, nextRowHTML, openQuiz, quiz, renderQuestion, trapHTML } from "./quiz.js";
import { commit } from "./synchro.js";
import { escapeHTML, plural, tidyTypography, wordLength } from "./texte.js";

/** Situations tirées au sort pour l'exercice d'écriture. */
const SITUATIONS = [
  "Dans un mail à ta direction.",
  "En conclusion d’un point en comité.",
  "Dans un compte rendu de réunion.",
  "Dans une note de décision.",
  "Pour recadrer poliment un prestataire.",
  "Dans un mail à une équipe de terrain.",
  "En réunion, pour formuler un désaccord.",
  "Dans le bilan d’un projet.",
  "Pour répondre à une demande que tu refuses.",
  "Devant le conseil d’administration.",
];

function phraseFeedbackHTML(it, w) {
  const R = it.res;
  if (!R || R.self == null) return "";
  const last = quiz.i + 1 >= quiz.items.length,
    nextB = nextRowHTML(w, last),
    keepB = it.kept
      ? `<button class="btn" disabled>${icon("check")}Ajoutée à la fiche</button>`
      : `<button class="btn" data-act="pkeep">${icon("fav")}Garder ma phrase</button>`;
  return `<div class="fb ${R.self ? "ok" : "mid"}"><p class="fb-h">${icon(R.self ? "check" : "pen")}${R.self ? "Ta phrase tient" : "À retravailler"}</p><p class="you">« ${escapeHTML(it.txt)} »</p><div class="btnrow">${R.self ? keepB : ""}<button class="btn" data-act="prew">Réécrire</button></div>${nextB}</div>`;
}

function readPhrase() {
  const ta = $("#qPhrase"),
    txt = tidyTypography((ta && ta.value) || "").replace(/\s+/g, " ");
  if (txt.length < 8) {
    toast("Écris une phrase complète");
    return null;
  }
  if (txt.length > 400) {
    toast("Ta phrase dépasse 400 caractères");
    return null;
  }
  return txt;
}

function gradePhrase(it, ok) {
  if (it.graded) return;
  it.graded = true;
  gradeWord(it.id, ok, false);
  if (ok) quiz.ok++;
  else if (!quiz.miss.includes(it.id)) quiz.miss.push(it.id);
  updateTopBar();
}

/** Affiche les phrases modèles ; l'utilisateur compare puis se note lui-même. */
export function modelPhrase() {
  if (!quiz || quiz.locked) return;
  const it = quiz.items[quiz.i],
    w = wordsById.get(it.id),
    txt = readPhrase();
  if (!txt) return;
  it.txt = txt;
  quiz.locked = true;
  $("#qPhrase").disabled = true;
  $$("#qBody .pacts .btn").forEach((b) => (b.disabled = true));
  const models = [w.pro, w.ex].filter(Boolean);
  $("#qFb").innerHTML = `<div class="fb"><p class="fb-h">${icon("book")}Phrases modèles</p>${models.length ? models.map((t) => `<p class="ex">${escapeHTML(t)}</p>`).join("") : `<p class="muted">Cette fiche n’a pas de phrase modèle. Compare ta phrase à la définition et à ses indications d’emploi.</p>`}<p class="muted">Compare le sens, la construction (préposition, complément, accord) et le registre.</p><div class="btnrow"><button class="btn" data-act="prate" data-id="0">${icon("x")}À retravailler</button><button class="btn primary" data-act="prate" data-id="1">${icon("check")}Ma phrase tient</button></div></div>`;
}

export function ratePhrase(ok) {
  if (!quiz) return;
  const it = quiz.items[quiz.i],
    w = wordsById.get(it.id);
  it.res = { self: ok };
  gradePhrase(it, ok);
  $("#qFb").innerHTML = phraseFeedbackHTML(it, w);
}

export function keepPhrase() {
  if (!quiz) return;
  const it = quiz.items[quiz.i],
    w = wordsById.get(it.id);
  if (!it.res || it.res.self == null || it.kept) return;
  const s = touchWordState(w.id);
  s.my = mySentences(w.id).concat({ s: it.txt, t: Date.now() }).slice(-8);
  it.kept = true;
  commit();
  $("#qFb").innerHTML = phraseFeedbackHTML(it, w);
  toast("Phrase ajoutée à la fiche du mot");
}

export function rewritePhrase() {
  if (!quiz) return;
  const it = quiz.items[quiz.i];
  it.res = null;
  it.kept = false;
  renderQuestion();
  const ta = $("#qPhrase");
  if (ta) {
    ta.focus();
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }
}

export function writeSentenceFor(id) {
  if (!wordsById.has(id) || quiz) return;
  if (sheetStack.length) closeSheet();
  openQuiz({ mode: "exo", exo: "phrase", pool: null, items: [{ id, type: "phrase" }], base: 1 });
}

export function phraseQuestion(it, w) {
  if (!it.sit) it.sit = w.pro ? pickOne(SITUATIONS) : "Dans la phrase de ton choix, à l’écrit ou à l’oral.";
  const my = mySentences(w.id);
  return {
    prompt: w.pro ? "En situation" : "Phrase libre",
    main: `<p class="q-word" style="--len:${wordLength(w.mot)}">${escapeHTML(w.mot)}</p><p class="q-sdef">${w.nat ? `<span class="nat">${escapeHTML(w.nat)}</span>` : ""}${escapeHTML(w.def)}</p>${trapHTML(w)}<p class="sit">${icon(w.pro ? "case" : "say")}<span>${escapeHTML(it.sit)}</span></p>`,
    body: `<textarea id="qPhrase" class="q-phrase" rows="3" maxlength="400" autocapitalize="sentences" placeholder="Ta phrase avec « ${escapeHTML(w.mot)} »…" ${it.res ? "disabled" : ""}>${escapeHTML(it.txt || "")}</textarea>
      <div class="btnrow pacts"><button class="btn primary" data-act="pmodel" ${it.res ? "disabled" : ""}>Comparer à un modèle</button><button class="btn" data-act="pskip">Passer</button></div>
      <p class="note" id="pNote">${my.length ? plural(my.length, "phrase gardée", "phrases gardées") + " pour ce mot." : ""}</p>`,
  };
}
