/**
 * Fonctions sur le texte : échappement HTML, comparaison sans accents, accords, typographie.
 * Aucune dépendance : tout est testable hors du navigateur (voir tests/).
 */

/** Échappe un texte avant de l'insérer dans du HTML. À appliquer à toute valeur qui vient des données ou de l'utilisateur. */
export const escapeHTML = (s) =>
  String(s == null ? "" : s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

/** Forme de comparaison : minuscules, sans accents, apostrophes et espaces unifiés. */
export const normalizeText = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();

/* Formes accordées (féminin, pluriel) d'un mot : « claudicante » est acceptée quand le mot est « claudicant ».
   Pour une locution, seul le dernier mot varie. */
function inflectedForms(m) {
  const n = normalizeText(m),
    parts = n.split(" "),
    last = parts.pop(),
    head = parts.length ? parts.join(" ") + " " : "";
  const F = new Set([last]),
    fem = [last + "e"];
  if (/(an|en|on|ien)t?$/.test(last)) fem.push(last + "ne");
  if (/(el|eil|ul)$/.test(last)) fem.push(last + "le");
  if (/(et|ot)$/.test(last)) fem.push(last + "te", last.slice(0, -1) + "te");
  if (/eux$/.test(last)) fem.push(last.slice(0, -1) + "se");
  if (/eur$/.test(last)) fem.push(last.slice(0, -1) + "se");
  if (/teur$/.test(last)) fem.push(last.slice(0, -3) + "rice");
  if (/if$/.test(last)) fem.push(last.slice(0, -1) + "ve");
  if (/er$/.test(last)) fem.push(last.slice(0, -2) + "ere");
  if (/eau$/.test(last)) fem.push(last.slice(0, -3) + "elle");
  if (/c$/.test(last)) fem.push(last.slice(0, -1) + "que");
  fem.forEach((f) => F.add(f));
  [...F].forEach((x) => {
    F.add(x + "s");
    if (/al$/.test(x)) F.add(x.slice(0, -2) + "aux");
    if (/(eau|au|eu)$/.test(x)) F.add(x + "x");
  });
  return [...F].map((f) => head + f);
}

/* Vrai si la saisie est le mot lui-même, ou sa forme au féminin ou au pluriel. */
export function sameWord(typed, mot) {
  const t = normalizeText(typed);
  return !!t && (t === normalizeText(mot) || inflectedForms(mot).includes(t));
}

export const plural = (n, s, p) => n + " " + (n > 1 ? p || s + "s" : s);

/** Longueur du mot, transmise au CSS (--len) pour adapter la taille du titre. */
export const wordLength = (w) => Math.max(4, [...w].length);

/** Forme du mot attendue dans l'adresse du Robert en ligne. */
export const dictionarySlug = (m) =>
  normalizeText(m)
    .replace(/^(se |s')/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Applique la typographie française à un texte saisi ou reçu : apostrophes courbes, guillemets, espaces avant la ponctuation double. */
export const tidyTypography = (t) =>
  String(t || "")
    .trim()
    .replace(/'/g, "’")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/«\s*/g, "« ")
    .replace(/\s*»/g, " »")
    .replace(/\s+([:;?!])/g, " $1")
    .replace(/([^\s ])([:;?!])(\s|$)/g, "$1 $2$3");

/** Raccourcit un texte à n caractères, de préférence à la fin d'une phrase. */
export const shorten = (t, n) => {
  t = tidyTypography(t);
  if (t.length <= n) return t;
  const c = t.slice(0, n),
    i = Math.max(c.lastIndexOf(". "), c.lastIndexOf(" ; "));
  return i > n * 0.5 ? c.slice(0, i + 1).trim() : c.replace(/\s+\S*$/, "") + "…";
};
