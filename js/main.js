/**
 * Point d'entrée : charge la bibliothèque et la progression, affiche le fil, branche les événements,
 * puis synchronise si un dépôt est connecté.
 */
import { openOnboarding } from "./accueil.js";
import { bindEvents } from "./actions.js";
import { $, pickVoice } from "./dom.js";
import { loadLocal, normalizeState, pruneOldDays, reindexWords, setState, state } from "./etat.js";
import { buildQueue, renderFeed } from "./fil.js";
import { loadBank } from "./mots.js";
import { applyMist, showTab } from "./navigation.js";
import { bindScene, drawScene } from "./paysage.js";
import { bindKeyboard } from "./quiz.js";
import { initRemote } from "./synchro.js";

async function start() {
  try {
    await loadBank();
  } catch (e) {
    $("#feed").innerHTML =
      '<article class="card empty"><div class="card-inner"><p class="lead">La bibliothèque de mots n’a pas pu être chargée.</p><p class="def">Vérifie la connexion, puis recharge la page.</p></div></article>';
    console.error(e);
    return;
  }
  setState(normalizeState(loadLocal()));
  pruneOldDays();
  reindexWords();
  applyMist();
  buildQueue();
  renderFeed();
  showTab("feed");
  drawScene();
  bindEvents();
  bindScene();
  bindKeyboard();
  try {
    pickVoice();
    if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = pickVoice;
  } catch (e) {}
  if ("serviceWorker" in navigator)
    navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Mode hors connexion indisponible", e));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if (!state.onboarded) openOnboarding();
  await initRemote();
}

start();
