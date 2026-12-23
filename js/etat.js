/**
 * État de l'application : la progression de l'utilisateur et son enregistrement local.
 * Toute la progression tient dans l'objet « state » (format dans docs/DONNEES.md).
 * Règle : après toute modification de state, appeler commit() (synchro.js).
 */
import { THEMES } from "./constantes.js";
import { addDays, dayKey } from "./dates.js";
import { BANK } from "./mots.js";
import { normalizeText } from "./texte.js";

/** La progression complète. Remplacée en bloc seulement au démarrage, à la fusion et à l'import. */
export let state;
export function setState(value) {
  state = value;
  return value;
}

/** Tous les mots par identifiant : bibliothèque et mots ajoutés. À reconstruire avec reindexWords() quand state.custom change. */
export let wordsById = new Map();
function defaultState() {
  return {
    v: 2,
    updatedAt: 0,
    onboarded: false,
    seed: (Math.random() * 1e9) | 0,
    settings: { levels: [3, 4], goalNew: 10, goalDays: 5, autoSpeak: false, mist: true, mix: [] },
    w: {},
    custom: [],
    days: {},
    useWk: null,
  };
}

/**
 * Remet une progression lue (stockage, dépôt, import) au format attendu : complète les champs absents, écarte les valeurs invalides.
 * C'est ici qu'on convertit un ancien format quand le schéma évolue.
 */
export function normalizeState(o) {
  const d = defaultState();
  if (!o || typeof o !== "object") return d;
  let s;
  try {
    s = JSON.parse(JSON.stringify(o));
  } catch (e) {
    return d;
  }
  const out = {
    ...d,
    ...s,
    settings: { ...d.settings, ...(s.settings || {}) },
    w: s.w && typeof s.w === "object" ? s.w : {},
    custom: Array.isArray(s.custom) ? s.custom : [],
    days: s.days && typeof s.days === "object" ? s.days : {},
  };
  /* Les anciennes métadonnées de génération sont abandonnées ; les fiches et leur vérification sont conservées. */
  out.custom = out.custom.filter((c) => c && typeof c === "object").map((c) => {
    const x = { ...c };
    delete x.src;
    delete x.doute;
    return x;
  });
  if (!Array.isArray(out.settings.levels) || !out.settings.levels.length) out.settings.levels = [3, 4];
  if (!Array.isArray(out.settings.mix)) out.settings.mix = [];
  const valid = new Set(THEMES.map((c) => c[0]).concat("mine"));
  out.settings.mix = out.settings.mix.filter((k) => valid.has(k));
  if (![3, 5, 7].includes(out.settings.goalDays)) out.settings.goalDays = 5;
  /* Horodatage des réglages choisis par l'utilisateur : un appareil qui n'a rien choisi ne peut plus écraser un choix. */
  if (!out.settings.at || typeof out.settings.at !== "object" || Array.isArray(out.settings.at)) out.settings.at = {};
  delete out.settings.goalRev;
  for (const k in out.w) {
    const x = out.w[k];
    if (x && x.like) {
      if (!x.use) x.use = x.like;
      delete x.like;
    }
  }
  if (out.useWk && (typeof out.useWk !== "object" || !Array.isArray(out.useWk.ids))) out.useWk = null;
  if (!out.gone || typeof out.gone !== "object") out.gone = {};
  if (!out.best || typeof out.best !== "object") out.best = {};
  out.v = 2;
  return out;
}

/** Suivi d'un mot, en lecture seule (objet vide s'il n'a jamais été vu). */
export const wordState = (id) => state.w[id] || {};

/** Vrai si le mot est sorti du fil : connu ou écarté. */
export const isSortedOut = (id) => {
  const s = state.w[id];
  return !!(s && (s.known || s.skip));
};

/** Suivi d'un mot, à modifier : le crée au besoin et l'horodate, ce dont la fusion dépend. */
export const touchWordState = (id) => {
  const s = state.w[id] || (state.w[id] = {});
  s.t = Date.now();
  return s;
};

/** Compteurs du jour, créés au besoin. */
export function today() {
  const k = dayKey();
  return state.days[k] || (state.days[k] = { seen: 0, fav: 0, rev: 0, ok: 0, ses: 0, used: 0 });
}

/** Bibliothèque et mots ajoutés par l'utilisateur, au même format. */
export function allWords() {
  return BANK.concat(
    state.custom.map((c) => ({
      id: c.id,
      mot: c.mot,
      api: c.api || "",
      nat: c.nat || "",
      def: c.def || "",
      ex: c.ex || "",
      syn: Array.isArray(c.syn) ? c.syn : [],
      ori: c.ori || "",
      lvl: 0,
      cat: "mine",
      types: [],
      note: c.note || "",
      emp: c.emp || "",
      pro: c.pro || "",
      ex2: c.ex2 || "",
      vrf: c.vrf || "",
      con: c.con || "",
      exs: Array.isArray(c.exs) ? c.exs.filter((x) => typeof x === "string" && x) : [],
    })),
  );
}

export function reindexWords() {
  wordsById = new Map(allWords().map((w) => [w.id, w]));
}

/** Oublie les compteurs quotidiens de plus de 400 jours. */
export function pruneOldDays() {
  const lim = dayKey(addDays(Date.now(), -400));
  for (const k in state.days) {
    if (k < lim) delete state.days[k];
  }
}

const STORAGE_KEY = "mots-rares.v1";
export function loadLocal() {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    return s ? JSON.parse(s) : null;
  } catch (e) {
    return null;
  }
}

export function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

/** Horodate un réglage choisi par l'utilisateur, pour qu'un autre appareil ne l'écrase pas avec sa valeur par défaut. */
export function stampSetting(k) {
  (state.settings.at && typeof state.settings.at === "object" ? state.settings.at : (state.settings.at = {}))[k] =
    Date.now();
}

/** Phrases que l'utilisateur a gardées pour ce mot. */
export const mySentences = (id) => {
  const m = wordState(id).my;
  return Array.isArray(m) ? m : [];
};

/** Cherche un mot par son écriture, sans tenir compte des accents. */
export const findWord = (m) => {
  const n = normalizeText(m);
  for (const w of wordsById.values()) if (normalizeText(w.mot) === n) return w;
  return null;
};
