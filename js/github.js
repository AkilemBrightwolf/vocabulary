/**
 * Synchronisation entre appareils par un dépôt GitHub PRIVÉ.
 *
 * La progression tient dans un seul fichier JSON, lu et écrit par l'API « contents »
 * de GitHub. Chaque enregistrement est un commit : l'historique du dépôt sert donc
 * de sauvegarde datée. Ce module ne connaît que la lecture et l'écriture du fichier ;
 * la fusion des versions est dans fusion.js et l'enchaînement dans synchro.js.
 *
 * Le jeton d'accès reste dans le localStorage de l'appareil. Il n'est jamais écrit
 * dans la progression, dans l'export ni dans le code.
 */
const CONFIG_KEY = "vocabulaire.github";
const API = "https://api.github.com";
export const PROGRESS_FILE = "progression.json";

/** Erreur portant un code stable, testé par l'appelant, et un message affichable. */
export class SyncError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/** Configuration de cet appareil ({ repo, token }), ou null si la synchronisation est inactive. */
export function githubConfig() {
  try {
    const c = JSON.parse(localStorage.getItem(CONFIG_KEY));
    return c && c.repo && c.token ? c : null;
  } catch (e) {
    return null;
  }
}

export function saveGithubConfig(config) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearGithubConfig() {
  localStorage.removeItem(CONFIG_KEY);
}

/** Accepte « compte/depot » ou l'adresse complète du dépôt ; renvoie null si c'est illisible. */
export function parseRepo(text) {
  const m = String(text || "")
    .trim()
    .replace(/^https:\/\/github\.com\//i, "")
    .replace(/(\.git)?\/*$/, "")
    .match(/^([\w.-]+)\/([\w.-]+)$/);
  return m ? m[1] + "/" + m[2] : null;
}

async function call(config, path, options = {}) {
  let response;
  try {
    response = await fetch(API + "/repos/" + config.repo + path, {
      ...options,
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + config.token,
        Accept: "application/vnd.github+json",
      },
    });
  } catch (e) {
    throw new SyncError("unavailable", "GitHub est injoignable : vérifie la connexion.");
  }
  if (response.ok || response.status === 404) return response;
  if (response.status === 401) throw new SyncError("auth", "GitHub refuse ce jeton : il est faux ou a expiré.");
  if (response.status === 403 || response.status === 429)
    throw new SyncError(
      "forbidden",
      "GitHub refuse l’accès : le jeton doit avoir le droit « Contents : Read and write » sur ce dépôt.",
    );
  /* 409 ou 422 : un autre appareil a écrit entre notre lecture et notre écriture. L'appelant relit, refusionne et recommence. */
  if (response.status === 409 || response.status === 422)
    throw new SyncError("unavailable", "Un autre appareil vient d’enregistrer.");
  throw new SyncError(
    response.status >= 500 ? "unavailable" : "error",
    "GitHub a répondu une erreur " + response.status + ".",
  );
}

/** Vérifie le jeton et le dépôt avant de les enregistrer. Refuse un dépôt public : la progression y serait lisible par tous. */
export async function checkRepo(config) {
  const response = await call(config, "");
  if (response.status === 404)
    throw new SyncError("not_found", "Dépôt introuvable : vérifie son nom, et que le jeton y donne accès.");
  const repo = await response.json();
  if (!repo.private)
    throw new SyncError(
      "public",
      "Ce dépôt est public : ta progression serait visible de tous. Utilise un dépôt privé.",
    );
}

/* L'API échange le contenu en base64, que atob et btoa ne savent traiter qu'octet par octet : d'où le passage par l'UTF-8. */
export function toBase64(text) {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function fromBase64(base64) {
  const binary = atob(base64.replace(/\s/g, ""));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

/** Lit la progression distante. Renvoie { data, sha } ; data vaut null si le fichier n'existe pas encore. */
export async function readProgress(config) {
  const response = await call(config, "/contents/" + PROGRESS_FILE);
  if (response.status === 404) return { data: null, sha: null };
  const file = await response.json();
  try {
    return { data: JSON.parse(fromBase64(file.content)), sha: file.sha };
  } catch (e) {
    throw new SyncError(
      "corrupt",
      "Le fichier " +
        PROGRESS_FILE +
        " du dépôt est illisible : restaure une version précédente depuis son historique.",
    );
  }
}

/** Écrit la progression. sha identifie la version remplacée : GitHub refuse l'écriture si elle a changé entre-temps. */
export async function writeProgress(config, data, sha) {
  const response = await call(config, "/contents/" + PROGRESS_FILE, {
    method: "PUT",
    body: JSON.stringify({
      message: "Progression du " + new Date().toLocaleString("fr-FR"),
      content: toBase64(JSON.stringify(data, null, 1)),
      ...(sha ? { sha } : {}),
    }),
  });
  if (response.status === 404)
    throw new SyncError(
      "forbidden",
      "Écriture refusée : le jeton doit avoir le droit « Contents : Read and write » sur ce dépôt.",
    );
}
