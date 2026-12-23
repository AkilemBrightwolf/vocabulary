/**
 * Enregistrement : sur l'appareil à chaque geste, puis dans le dépôt GitHub privé si l'utilisateur l'a connecté.
 * Cycle d'une synchronisation : lire le dépôt, fusionner, afficher, réécrire s'il y a du neuf.
 */
import { $$ } from "./dom.js";
import { normalizeState, reindexWords, saveLocal, setState, state } from "./etat.js";
import { closeSheet, sheetStack } from "./feuille.js";
import { setFeedDirty } from "./fil.js";
import { mergeStates, signature } from "./fusion.js";
import { checkRepo, clearGithubConfig, githubConfig, readProgress, saveGithubConfig, writeProgress } from "./github.js";
import { applyMist, rebuildAll, refreshView } from "./navigation.js";
import { quiz } from "./quiz.js";

let syncStatus = "local";
let syncError = "";
let remoteConfig = null;
let flushTimer = null;
let saving = false;
let again = false;
let retries = 0;

/** Attente après le dernier geste avant d'écrire dans le dépôt (chaque écriture est un commit). */
const SYNC_DELAY = 8000;

/** Nouvelles tentatives après une coupure ou une écriture simultanée. */
const RETRY_MAX = 3;

/** À appeler après toute modification de state : enregistre sur l'appareil et programme la synchronisation. */
export function commit() {
  state.updatedAt = Date.now();
  saveLocal();
  if (!remoteConfig) return;
  clearTimeout(flushTimer);
  flushTimer = setTimeout(syncNow, SYNC_DELAY);
}

/** Adopte le résultat d'une fusion et rafraîchit l'écran, sauf si rien n'a changé. */
function applyMerged(m, full) {
  const before = signature(state);
  setState(normalizeState(m));
  saveLocal();
  if (signature(state) === before) return false;
  if (full && !quiz) rebuildAll();
  else {
    reindexWords();
    applyMist();
    setFeedDirty(true);
    if (!quiz) refreshView();
  }
  if (state.onboarded && sheetStack.length && sheetStack[0].opts.onb) closeSheet();
  return true;
}

/** Synchronise maintenant : lit le dépôt, fusionne, puis écrit s'il y a du neuf. Un appel pendant une synchronisation en déclenche une seconde à la fin. */
export async function syncNow() {
  clearTimeout(flushTimer);
  flushTimer = null;
  const cfg = remoteConfig;
  if (!cfg) return;
  if (saving) {
    again = true;
    return;
  }
  saving = true;
  try {
    const { data, sha } = await readProgress(cfg);
    if (cfg !== remoteConfig) return;
    if (data) applyMerged(mergeStates(state, normalizeState(data)));
    /* Rien de neuf à écrire : pas de commit vide. */
    if (!data || signature(state) !== signature(normalizeState(data))) await writeProgress(cfg, state, sha);
    syncStatus = "cloud";
    syncError = "";
    retries = 0;
  } catch (e) {
    if (cfg !== remoteConfig) return;
    if (e && e.code === "unavailable" && retries < RETRY_MAX) {
      retries++;
      setTimeout(syncNow, 1500 + Math.random() * 2500);
    } else {
      syncStatus = "error";
      syncError = (e && e.message) || "";
      retries = 0;
    }
  } finally {
    saving = false;
    paintSync();
    if (again) {
      again = false;
      syncNow();
    }
  }
}

/** Remplace toute la progression (import). */
export function replaceState(remote) {
  setState(normalizeState(remote));
  saveLocal();
  rebuildAll();
  if (state.onboarded && sheetStack.length && sheetStack[0].opts.onb) closeSheet();
}

/** Active la synchronisation si un dépôt est configuré sur cet appareil. */
export async function initRemote() {
  remoteConfig = githubConfig();
  syncStatus = "local";
  syncError = "";
  if (remoteConfig) await syncNow();
  else paintSync();
}

/** Au retour dans l'application : récupère ce que les autres appareils ont enregistré, sauf pendant un quiz. */
export async function refreshRemote() {
  if (remoteConfig && !saving && !flushTimer && !quiz) await syncNow();
}

export async function connectRemote(cfg) {
  await checkRepo(cfg);
  saveGithubConfig(cfg);
  await initRemote();
}

export function disconnectRemote() {
  clearTimeout(flushTimer);
  flushTimer = null;
  clearGithubConfig();
  remoteConfig = null;
  syncStatus = "local";
  syncError = "";
  paintSync();
}

export const remoteRepo = () => (remoteConfig ? remoteConfig.repo : "");
export function syncText() {
  if (syncStatus === "cloud")
    return "Progression synchronisée avec ton dépôt GitHub privé : tu la retrouves sur chaque appareil connecté.";
  if (syncStatus === "error")
    return (
      "La synchronisation n’a pas abouti. " +
      (syncError ? syncError + " " : "") +
      "Ta progression reste enregistrée sur cet appareil."
    );
  return remoteConfig ? "Synchronisation en cours…" : "Progression enregistrée sur cet appareil uniquement.";
}

function paintSync() {
  $$("[data-sync]").forEach((el) => (el.textContent = syncText()));
}
