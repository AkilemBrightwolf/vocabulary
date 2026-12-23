/**
 * Onglet « Thèmes » : choix des thèmes, recherche, collections et pièges de sens.
 */
import { learningIds } from "./compteurs.js";
import { THEMES, TRAP_TYPES } from "./constantes.js";
import { $ } from "./dom.js";
import { allWords, isSortedOut, state, wordState, wordsById } from "./etat.js";
import { inSelection, levelMatches } from "./filtres.js";
import { icon } from "./icones.js";
import { BANK } from "./mots.js";
import { ideaSearch } from "./recherche.js";
import { escapeHTML, normalizeText, plural } from "./texte.js";

export function renderThemes() {
  const mix = state.settings.mix;
  let html = THEMES.map(([k, l]) => {
    const ws_ = BANK.filter((w) => w.cat === k && levelMatches(w)),
      seen = ws_.filter((w) => wordState(w.id).seen).length,
      pct = ws_.length ? Math.round((seen / ws_.length) * 100) : 0;
    return `<button class="tile" data-act="mix" data-id="${k}" aria-pressed="${mix.includes(k)}"><b>${escapeHTML(l)}</b><small>${ws_.length} mots · ${seen} vus</small><span class="mini"><i style="width:${pct}%"></i></span></button>`;
  }).join("");
  if (state.custom.length)
    html += `<button class="tile" data-act="mix" data-id="mine" aria-pressed="${mix.includes("mine")}"><b>Mes mots</b><small>${plural(state.custom.length, "mot")}</small><span class="mini"><i style="width:100%"></i></span></button>`;
  $("#tiles").innerHTML = html;
  $("#mixLabel").textContent = mix.length
    ? plural(mix.length, "thème sélectionné", "thèmes sélectionnés")
    : "Tous les thèmes";
  const total = allWords().filter((w) => inSelection(w) && !isSortedOut(w.id)).length;
  $("#mixCount").textContent = "· " + plural(total, "mot");
  $("#mixAll").hidden = !mix.length;
  const c = (k) => [...wordsById.keys()].filter((id) => state.w[id] && state.w[id][k]).length;
  const rows = [
    ["fav", "fav", "Mots à apprendre", learningIds().length],
    ["use", "say", "Mots à employer", c("use")],
    ["mine", "pen", "Mes mots", state.custom.length],
    ["known", "check", "Mots connus et appris", c("known")],
    ["skip", "minus", "Mots écartés", c("skip")],
    ["hist", "clock", "Historique", c("seen")],
  ];
  const tw = BANK.filter((w) => w.types.length);
  $("#trapTypes").innerHTML = Object.keys(TRAP_TYPES)
    .map((k) => {
      const n = tw.filter((w) => w.types.includes(k)).length;
      return n
        ? `<button class="chipbtn" data-act="trap" data-id="${k}">${escapeHTML(TRAP_TYPES[k][0])} <span class="muted">${n}</span></button>`
        : "";
    })
    .join("");
  $("#colls").innerHTML = rows
    .map(
      ([k, i, l, n]) =>
        `<button class="row" data-act="coll" data-id="${k}"><span class="lbl-row">${icon(i)}${l}</span><span class="cnt">${n}</span>${icon("chev")}</button>`,
    )
    .join("");
}

export function renderSearch() {
  const raw = $("#q").value,
    q = normalizeText(raw),
    box = $("#qres"),
    main = $("#catsMain");
  if (q.length < 2) {
    box.hidden = true;
    main.hidden = false;
    return;
  }
  const res = ideaSearch(raw);
  box.innerHTML = res.length
    ? res.map((w) => rowHTML(w)).join("")
    : '<p class="empty-msg">Aucun mot trouvé. Essaie une autre formulation, avec un verbe à l’infinitif ou un nom.</p>';
  box.hidden = false;
  main.hidden = true;
}

function rowHTML(w, sub) {
  return `<button class="row" data-act="open" data-id="${escapeHTML(w.id)}"><span><b class="rw">${escapeHTML(w.mot)}</b><small>${escapeHTML(sub || w.def)}</small></span>${icon("chev")}</button>`;
}

export function renderTrapList(el, k) {
  const [t, d] = TRAP_TYPES[k] || [k, ""],
    ws = BANK.filter((w) => w.types.includes(k)).sort((a, b) => a.mot.localeCompare(b.mot, "fr"));
  el.innerHTML = `<p class="eyebrow">Pièges de sens</p><h2 class="sheet-title">${escapeHTML(t)}</h2><p class="muted" style="margin:4px 0 10px">${escapeHTML(d)} ${plural(ws.length, "mot")}.</p><div class="list">${ws.map((w) => rowHTML(w, w.note)).join("")}</div>`;
}

const COLLECTIONS = {
  skip: [
    "Mots écartés",
    "Touche le signe moins sur un mot qui ne t’intéresse pas : il sort du fil sans être compté comme connu. Ouvre-le pour le réintégrer.",
  ],
  fav: ["Mots à apprendre", "Touche le signet sur un mot pour l’ajouter ici. Il entrera dans tes révisions."],
  use: [
    "Mots à employer",
    "Touche la bulle sur un mot que tu comprends mais n’utilises jamais. Chaque semaine, l’appli t’en propose trois à placer.",
  ],
  mine: ["Mes mots", "Ajoute depuis le profil les mots croisés dans tes lectures."],
  known: [
    "Mots connus",
    "Les mots que tu connais déjà, et ceux réussis à la révision à 90 jours, sont rangés ici et retirés du fil.",
  ],
  hist: ["Historique", "Les mots vus dans le fil apparaîtront ici."],
};

export function renderCollection(el, kind) {
  let ids;
  if (kind === "fav") ids = learningIds().sort((a, b) => state.w[b].fav - state.w[a].fav);
  else if (kind === "mine")
    ids = state.custom
      .slice()
      .reverse()
      .map((c) => c.id);
  else if (kind === "hist")
    ids = [...wordsById.keys()]
      .filter((id) => state.w[id] && state.w[id].seen)
      .sort((a, b) => state.w[b].seen - state.w[a].seen)
      .slice(0, 200);
  else
    ids = [...wordsById.keys()]
      .filter((id) => state.w[id] && state.w[id][kind])
      .sort((a, b) => state.w[b][kind] - state.w[a][kind]);
  const [t, empty] = COLLECTIONS[kind];
  if (kind === "known") {
    const L = ids.filter((id) => state.w[id].learned),
      K = ids.filter((id) => !state.w[id].learned),
      rows = (a) =>
        a
          .map((id) => wordsById.get(id))
          .filter(Boolean)
          .map((w) => rowHTML(w))
          .join("");
    el.innerHTML = `<h2 class="sheet-title">Mots connus</h2><p class="muted" style="margin:4px 0 10px">${plural(L.length, "mot appris", "mots appris")} en révision, ${plural(K.length, "mot connu", "mots connus")} d’emblée</p>${ids.length ? `${L.length ? `<h3 class="lbl">Appris en révision</h3><div class="list">${rows(L)}</div>` : ""}${K.length ? `<h3 class="lbl">Connus d’emblée</h3><div class="list">${rows(K)}</div>` : ""}` : `<p class="empty-msg">${empty}</p>`}`;
    return;
  }
  el.innerHTML = `<h2 class="sheet-title">${t}</h2><p class="muted" style="margin:4px 0 10px">${plural(ids.length, "mot")}</p><div class="list">${
    ids.length
      ? ids
          .map((id) => wordsById.get(id))
          .filter(Boolean)
          .map((w) => rowHTML(w))
          .join("")
      : `<p class="empty-msg">${empty}</p>`
  }</div>${kind === "mine" ? '<button class="btn wide" data-act="addword" style="margin-top:14px">' + icon("plus") + "Ajouter un mot</button>" : ""}`;
}
