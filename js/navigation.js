/**
 * Passage d'un onglet à l'autre et rafraîchissement de l'écran affiché.
 */
import { dueIds, weeklyNew } from "./compteurs.js";
import { $, $$ } from "./dom.js";
import { reindexWords, state } from "./etat.js";
import { paintSheet, sheetStack } from "./feuille.js";
import { buildQueue, feedDirty, renderFeed, setFeedDirty } from "./fil.js";
import { renderPractice } from "./pratique.js";
import { renderProfile } from "./profil.js";
import { renderThemes } from "./themes.js";

export let currentTab = "feed";
export function updateTopBar() {
  const n = weeklyNew(),
    g = state.settings.goalNew;
  $("#goalNum").textContent = n + "/" + g;
  $("#goalBar").style.width = Math.min(100, (n / g) * 100) + "%";
  $("#goalPill").setAttribute("aria-label", `${n} mots ajoutés sur ${g} cette semaine`);
  $("#mixDot").hidden = !state.settings.mix.length;
  const d = dueIds().length,
    b = $("#dueBadge");
  b.hidden = !d;
  b.textContent = d > 99 ? "99+" : String(d);
}

export function showTab(tab) {
  currentTab = tab;
  $$(".view").forEach((v) => {
    const on = v.dataset.view === tab;
    v.classList.toggle("is-off", !on);
    if (on) v.removeAttribute("inert");
    else v.setAttribute("inert", "");
  });
  $$(".tab").forEach((t) => {
    if (t.dataset.tab === tab) t.setAttribute("aria-current", "page");
    else t.removeAttribute("aria-current");
  });
  if (tab === "feed" && feedDirty) {
    setFeedDirty(false);
    buildQueue();
    renderFeed();
  }
  if (tab === "cats") renderThemes();
  if (tab === "practice") renderPractice();
  if (tab === "profile") renderProfile();
  updateTopBar();
}

export function refreshView() {
  if (currentTab === "cats") renderThemes();
  if (currentTab === "practice") renderPractice();
  if (currentTab === "profile") renderProfile();
  if (sheetStack.length) paintSheet(true);
  updateTopBar();
}

export function rebuildAll() {
  reindexWords();
  applyMist();
  buildQueue();
  renderFeed();
  setFeedDirty(false);
  refreshView();
}

export function applyMist() {
  document.body.classList.toggle("no-mist", !state.settings.mist);
}
