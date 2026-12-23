/**
 * Quels mots montrer : filtres de niveau et de thème, étiquettes affichées sur un mot.
 */
import { LEVELS, THEME_NAMES, TRAP_TYPES } from "./constantes.js";
import { state } from "./etat.js";
import { escapeHTML } from "./texte.js";

/** Thèmes affichés quel que soit le niveau choisi. */
export const ANY_LEVEL_THEMES = new Set(["mine", "fauxamis", "instit"]);
export const levelMatches = (w) => ANY_LEVEL_THEMES.has(w.cat) || state.settings.levels.includes(w.lvl);

const trapNames = (w) => (w.types || []).filter((t) => TRAP_TYPES[t]).map((t) => TRAP_TYPES[t][0]);
export function wordTag(w) {
  if (w.cat === "mine") return "Mes mots";
  if (w.cat === "fauxamis" || w.cat === "instit") return THEME_NAMES[w.cat];
  return (THEME_NAMES[w.cat] || "") + (w.lvl ? " · " + LEVELS[w.lvl] : "");
}

export function trapPillsHTML(w, cls = "tpills") {
  const n = trapNames(w);
  return n.length
    ? `<div class="${cls}">${n.map((t) => `<span class="tpill">${escapeHTML(t)}</span>`).join("")}</div>`
    : "";
}

/** Vrai si le mot correspond aux niveaux et aux thèmes choisis. */
export function inSelection(w) {
  const mix = state.settings.mix;
  return levelMatches(w) && (!mix.length || mix.includes(w.cat));
}
