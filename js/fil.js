/**
 * Onglet « Mots » : le fil vertical, un mot par écran.
 * Les cartes sont créées par lots pendant le défilement.
 */
import { $, speak } from "./dom.js";
import { allWords, isSortedOut, state, today, touchWordState, wordState, wordsById } from "./etat.js";
import { sheetStack } from "./feuille.js";
import { inSelection, trapPillsHTML, wordTag } from "./filtres.js";
import { seededHash } from "./hasard.js";
import { icon } from "./icones.js";
import { currentTab } from "./navigation.js";
import { commit } from "./synchro.js";
import { escapeHTML, wordLength } from "./texte.js";

let queue = [];
let renderedCount = 0;

/** Vrai quand le fil doit être reconstruit à son prochain affichage. */
export let feedDirty = false;
export function setFeedDirty(value) {
  feedDirty = value;
  return value;
}
let feedObserver = null;
let lastSeen = null;
let userTapped = false;
export function setUserTapped(value) {
  userTapped = value;
  return value;
}
const feedEl = $("#feed");

/** Ordre du fil : les mots jamais vus d'abord, puis les plus anciennement vus. */
export function buildQueue() {
  const list = allWords().filter((w) => inSelection(w) && !isSortedOut(w.id)),
    un = [],
    se = [];
  list.forEach((w) => (wordState(w.id).seen ? se : un).push(w));
  un.sort((a, b) => seededHash(a.id) - seededHash(b.id));
  se.sort((a, b) => (wordState(a.id).seen || 0) - (wordState(b.id).seen || 0));
  queue = un.concat(se).map((w) => w.id);
}

function cardInner(w) {
  const s = wordState(w.id),
    tag = wordTag(w),
    L = w.def.length + ((w.note || "").length + (w.emp || "").length) * 0.8,
    dl = L > 300 ? " xlong" : L > 200 ? " long" : "";
  const showEx = w.ex && w.def.length + (w.note || "").length + (w.emp || "").length + w.ex.length < 340;
  return `<div class="card-inner">
    <p class="eyebrow">${escapeHTML(tag)}</p>
    ${trapPillsHTML(w)}
    <h2 class="word" style="--len:${wordLength(w.mot)}">${escapeHTML(w.mot)}</h2>
    <button class="ipa" data-act="say" data-id="${escapeHTML(w.id)}" aria-label="Écouter la prononciation"><span>${escapeHTML(w.api || "écouter")}</span>${icon("speak")}</button>
    <p class="def${dl}">${w.nat ? `<span class="nat">${escapeHTML(w.nat)}</span>` : ""}${escapeHTML(w.def)}</p>
    ${w.note ? `<p class="trap"><b>Le piège</b>${escapeHTML(w.note)}</p>` : ""}
    ${w.emp && (w.cat !== "mine" || w.def.length + (w.note || "").length + w.emp.length <= 430) ? `<p class="trap emp"><b>Emploi</b>${escapeHTML(w.emp)}</p>` : ""}
    ${showEx ? `<p class="ex">${escapeHTML(w.ex)}</p>` : ""}
  </div>
  <div class="actions">
    <button class="act" data-act="open" data-id="${escapeHTML(w.id)}" aria-label="Détails : exemple, synonymes, origine">${icon("info")}</button>
    <button class="act skip" data-act="skip" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.skip}" aria-label="Écarter : ce mot ne m’intéresse pas">${icon("minus")}</button>
    <button class="act known" data-act="known" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.known}" aria-label="Je connais déjà ce mot">${icon("check")}</button>
    <button class="act use" data-act="use" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.use}" aria-label="À employer : je le comprends mais ne l’utilise pas">${icon("say")}</button>
    <button class="act fav" data-act="fav" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.fav}" aria-label="Ajouter à mes mots à apprendre">${icon("fav")}</button>
  </div>`;
}

export function renderFeed() {
  if (feedObserver) feedObserver.disconnect();
  feedObserver = new IntersectionObserver(onCardSeen, { root: feedEl, threshold: 0.6 });
  feedEl.innerHTML = "";
  renderedCount = 0;
  lastSeen = null;
  feedEl.scrollTop = 0;
  if (!queue.length) {
    feedEl.innerHTML = `<article class="card empty"><div class="card-inner"><p class="eyebrow">Sélection vide</p><p class="lead">Aucun mot ne correspond à ces thèmes et niveaux.</p><div class="row-btns"><button class="btn primary" data-act="go" data-id="cats">Changer de thèmes</button></div></div></article>`;
    return;
  }
  appendCards(24);
}

function appendCards(n) {
  const frag = document.createDocumentFragment(),
    end = Math.min(queue.length, renderedCount + n);
  for (let i = renderedCount; i < end; i++) {
    const w = wordsById.get(queue[i]);
    if (!w) continue;
    const el = document.createElement("article");
    el.className = "card";
    el.dataset.id = w.id;
    el.dataset.i = i;
    el.innerHTML = cardInner(w);
    frag.appendChild(el);
    feedObserver.observe(el);
  }
  renderedCount = end;
  if (renderedCount >= queue.length) {
    const e = document.createElement("article");
    e.className = "card end";
    e.innerHTML = `<div class="card-inner"><p class="eyebrow">Fin de la sélection</p><p class="lead">Tu as parcouru tous les mots de cette sélection.</p><div class="row-btns"><button class="btn primary" data-act="go" data-id="practice">Réviser</button><button class="btn" data-act="go" data-id="cats">Changer de thèmes</button></div></div>`;
    frag.appendChild(e);
  }
  feedEl.appendChild(frag);
}

/** Appelée quand une carte devient visible : note le mot comme vu et prépare la suite du fil. */
function onCardSeen(entries) {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const id = en.target.dataset.id,
      i = +en.target.dataset.i;
    if (i >= renderedCount - 6 && renderedCount < queue.length) appendCards(16);
    if (id === lastSeen) return;
    lastSeen = id;
    const s = touchWordState(id);
    if (!s.seen) {
      s.seen = Date.now();
      today().seen++;
      commit();
    }
    if (state.settings.autoSpeak && userTapped && currentTab === "feed") {
      const w = wordsById.get(id);
      if (w) speak(w.mot);
    }
  });
}

/** Passe à la carte suivante après avoir classé un mot. */
export function slidePastCard(id) {
  const card = feedEl.querySelector('.card[data-id="' + CSS.escape(id) + '"]');
  if (card && currentTab === "feed" && !sheetStack.length) {
    card.classList.add("is-known");
    setTimeout(() => feedEl.scrollBy({ top: feedEl.clientHeight, behavior: "smooth" }), 420);
  }
}
