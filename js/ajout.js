/**
 * Ajout d'un mot : formulaire manuel, y compris pour les synonymes sélectionnés.
 */
import { $, toast } from "./dom.js";
import { findWord, reindexWords, state, today, touchWordState } from "./etat.js";
import { closeSheet, openSheet, paintSheet } from "./feuille.js";
import { synonymSelection } from "./fiche.js";
import { setFeedDirty } from "./fil.js";
import { refreshView } from "./navigation.js";
import { commit } from "./synchro.js";
import { escapeHTML, shorten, tidyTypography } from "./texte.js";

/** Ajout en cours : mot, fiche en cours de saisie et synonymes restant à saisir. */
export let addForm = null;
export function setAddForm(value) {
  addForm = value;
  return value;
}

const WORD_CLASSES = ["adj.", "n.m.", "n.f.", "n.", "v.", "adv.", "loc.", "n.m.pl.", "n.f.pl."];
const newCustomId = () => "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/** Contrôle les types, les longueurs et la typographie d'une fiche saisie. */
function cleanFiche(o) {
  const syn = (Array.isArray(o.syn) ? o.syn : String(o.syn || "").split(/[,|]/))
    .map((x) => tidyTypography(x))
    .filter(Boolean)
    .slice(0, 6);
  return {
    mot: tidyTypography(o.mot).slice(0, 60),
    api: String(o.api || "")
      .trim()
      .slice(0, 60),
    nat: String(o.nat || "")
      .trim()
      .slice(0, 12),
    def: shorten(o.def, 500),
    ex: shorten(o.ex, 300),
    pro: shorten(o.pro, 300),
    ex2: shorten(o.ex2, 300),
    syn,
    ori: shorten(o.ori, 300),
    emp: shorten(o.emp, 600),
    note: shorten(o.note, 500),
    con: String(o.con || "")
      .split(/\n+/)
      .map((x) => shorten(x, 700))
      .filter(Boolean)
      .slice(0, 3)
      .join("\n"),
    exs: (Array.isArray(o.exs) ? o.exs : String(o.exs || "").split("\n"))
      .map((x) => shorten(x, 300).replace(/\|/g, "/"))
      .filter(Boolean)
      .slice(0, 5),
  };
}

function fieldsHTML(m) {
  const nat = m.nat || "adj.",
    opts = (WORD_CLASSES.includes(nat) ? WORD_CLASSES : [nat, ...WORD_CLASSES])
      .map((n) => `<option${n === nat ? " selected" : ""}>${escapeHTML(n)}</option>`)
      .join("");
  const ta = (id, l, v, ph, req, mx) =>
    `<label for="${id}">${l}<textarea id="${id}" maxlength="${mx || 400}" ${req ? "required" : ""} ${ph ? `placeholder="${escapeHTML(ph)}"` : ""}>${escapeHTML(v || "")}</textarea></label>`;
  return `<div class="two"><label for="f-nat">Nature<select id="f-nat">${opts}</select></label><label for="f-api">Phonétique<input id="f-api" maxlength="60" placeholder="/…/ (facultatif)" value="${escapeHTML(m.api || "")}"></label></div>
    ${ta("f-def", "Définition", m.def, "", 1, 600)}${ta("f-ex", "Exemple", m.ex, "Une phrase où tu l’as rencontré")}${ta("f-pro", "Exemple professionnel", m.pro, "Facultatif")}${ta("f-ex2", "Autre exemple", m.ex2, "Facultatif")}
    <label for="f-syn">Synonymes<input id="f-syn" maxlength="160" placeholder="séparés par des virgules" value="${escapeHTML((m.syn || []).join(", "))}"></label>
    ${ta("f-con", "Le concept", m.con, "Pour un concept ou un modèle : deux courts paragraphes (facultatif)", 0, 1500)}${ta("f-exs", "Autres exemples", (m.exs || []).join("\n"), "Un par ligne (facultatif)", 0, 1200)}${ta("f-emp", "Emploi", m.emp, "Constructions, nuances (facultatif)", 0, 700)}${ta("f-note", "Piège", m.note, "Facultatif", 0, 600)}
    <label for="f-ori">Origine<input id="f-ori" maxlength="300" value="${escapeHTML(m.ori || "")}"></label>
    <button class="btn primary wide" type="submit">Enregistrer</button>`;
}

export function readFields() {
  const A = addForm;
  if (!A) return;
  const fm = $("#f-mot");
  if (fm) A.mot = fm.value;
  if (!$("#f-def")) return;
  const g = (id) => ($("#" + id) || {}).value || "";
  A.main = {
    ...(A.main || {}),
    nat: g("f-nat"),
    api: g("f-api"),
    def: g("f-def"),
    ex: g("f-ex"),
    pro: g("f-pro"),
    ex2: g("f-ex2"),
    syn: g("f-syn")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    emp: g("f-emp"),
    note: g("f-note"),
    ori: g("f-ori"),
    con: g("f-con").trim(),
    exs: g("f-exs")
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean),
  };
}

export function renderAdd(el) {
  const A = addForm || (addForm = { mot: "", main: null, rest: [] });
  const line =
    A.status === "dup"
      ? `<p class="form-msg">« ${escapeHTML(A.dupMot)} » est déjà dans ta bibliothèque. <button class="link-btn" type="button" data-act="open" data-id="${escapeHTML(A.dupId)}">Ouvrir sa fiche</button></p>`
      : "";
  el.innerHTML = `<h2 class="sheet-title">${A.baseMot ? "Ajouter des synonymes" : "Ajouter un mot"}</h2>
  <p class="muted" style="margin:4px 0 14px">Remplis la fiche toi-même. Le mot sera ajouté à tes mots à apprendre.${(A.rest || []).length ? ` Ensuite : ${escapeHTML(A.rest.join(", "))}.` : ""}</p>
  <form class="form" id="addForm">
    <label for="f-mot">Mot<input id="f-mot" required maxlength="60" autocomplete="off" autocapitalize="off" value="${escapeHTML(A.mot)}"></label>
    ${line}
    ${fieldsHTML(A.main || {})}
  </form>`;
}

export function openSynonymSheet(w) {
  const list = [...synonymSelection.set].filter((x) => !findWord(x));
  if (!list.length) return;
  addForm = { mot: list[0], main: null, rest: list.slice(1), baseMot: w.mot };
  openSheet(renderAdd);
}

/** Ajoute un mot à state.custom et le place dans les révisions. */
function addCustom(f) {
  const id = newCustomId(),
    now = Date.now();
  state.custom.push({
    id,
    t: now,
    mot: f.mot,
    nat: f.nat,
    api: f.api,
    def: f.def,
    ex: f.ex,
    pro: f.pro || "",
    ex2: f.ex2 || "",
    syn: f.syn || [],
    ori: f.ori || "",
    emp: f.emp || "",
    note: f.note || "",
    ...(f.con ? { con: String(f.con).slice(0, 1500) } : {}),
    ...(f.exs && f.exs.length ? { exs: f.exs.slice(0, 5) } : {}),
  });
  const s = touchWordState(id);
  s.fav = now;
  s.box = 0;
  s.due = now;
  today().fav++;
  return id;
}

export function saveNewWord() {
  const A = addForm || (addForm = { mot: "", main: null, rest: [] });
  readFields();
  const mot = (($("#f-mot") || {}).value || "").trim(),
    m = A.main || {};
  if (!mot || !(m.def || "").trim()) {
    toast("Saisis au moins le mot et sa définition");
    return;
  }
  const dup = findWord(mot);
  if (dup) {
    A.status = "dup";
    A.dupMot = dup.mot;
    A.dupId = dup.id;
    paintSheet(true);
    return;
  }
  addCustom(cleanFiche({ ...m, mot }));
  commit();
  reindexWords();
  setFeedDirty(true);
  refreshView();
  const rest = (A.rest || []).filter((x) => !findWord(x));
  if (rest.length) {
    addForm = { mot: rest[0], main: null, rest: rest.slice(1), baseMot: A.baseMot };
    paintSheet(false);
  } else {
    addForm = null;
    closeSheet();
  }
  toast(`« ${mot} » ajouté à tes mots`);
}
