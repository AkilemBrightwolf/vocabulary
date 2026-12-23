/**
 * Fabrication des questions : quels exercices un mot permet, quels leurres proposer, comment trouer une phrase.
 */
import { wordState } from "./etat.js";
import { pickOne, shuffle } from "./hasard.js";
import { BANK } from "./mots.js";
import { normalizeText } from "./texte.js";

/** Remplace le mot par un trou dans un texte, pour qu'une définition ne donne pas la réponse. */
export function maskWord(w, txt) {
  if (!txt) return txt;
  try {
    const e = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      m = w.mot;
    let alt = e(m) + "\\p{L}{0,3}";
    if (!/\s/.test(m) && m.length >= 7 && /(er|ir|re)$/.test(m)) alt += "|" + e(m.slice(0, -2)) + "\\p{L}{0,4}";
    const re = new RegExp("(^|[^\\p{L}])(" + alt + ")(?!\\p{L})", "giu");
    return txt.replace(re, (x, p) => p + "＿＿＿");
  } catch (e) {
    return txt;
  }
}

/** Classe grammaticale simplifiée : adj, v, n ou x (le reste). */
const wordClass = (n) => {
  n = n || "";
  return n.startsWith("adj") ? "adj" : n.startsWith("v") ? "v" : n.startsWith("n") ? "n" : "x";
};

export const synonymsOf = (w) => w.syn.filter((x) => x && normalizeText(x) !== normalizeText(w.mot));

/** Deux mots sont voisins s'ils se citent comme synonymes ou partagent un synonyme : on ne les oppose pas dans un même QCM. */
function areRelated(a, b) {
  const sa = new Set(a.syn.map(normalizeText).concat(normalizeText(a.mot)));
  return b.syn.some((x) => sa.has(normalizeText(x))) || sa.has(normalizeText(b.mot));
}

/** Expression qui retrouve le mot dans une phrase, avec ses accords et conjugaisons les plus courants. */
function wordRegex(w) {
  const e = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    m = w.mot,
    L = "\\p{L}",
    a = [e(m) + L + "{0,3}"];
  if (!/[\s’']/.test(m)) {
    if (wordClass(w.nat) === "v" && m.length >= 6 && /(er|ir|re)$/.test(m)) a.push(e(m.slice(0, -2)) + L + "{0,5}");
    if (/x$/.test(m)) a.push(e(m.slice(0, -1)) + L + "{1,3}");
    if (/al$/.test(m)) a.push(e(m.slice(0, -1)) + "ux");
    if (/f$/.test(m)) a.push(e(m.slice(0, -1)) + "ve" + L + "?");
    if (/(el|et|on|en)$/.test(m)) a.push(e(m + m.slice(-1)) + "e" + L + "?");
  }
  try {
    return new RegExp("(^|[^\\p{L}])(" + a.join("|") + ")(?!\\p{L})", "iu");
  } catch (err) {
    return /(?!)/;
  }
}

/** Exemples où le mot est repérable, donc utilisables en phrase à trous. */
export function clozeSentences(w, src) {
  const re = wordRegex(w);
  return (src || [w.ex, w.ex2, w.pro, ...(w.exs || [])]).filter((t) => t && re.test(t));
}

export const blankWord = (w, t) => t.replace(wordRegex(w), (m, p) => p + "＿＿＿＿");

/** Vrai si le mot a de quoi alimenter ce type d'exercice. */
export function exerciseFits(w, t) {
  if (t === "cloze") return clozeSentences(w).length > 0;
  if (t === "syn") return synonymsOf(w).length > 0;
  return !!w.def;
}

/** Choisit k leurres : même classe grammaticale, niveau proche, jamais un mot voisin. */
export function pickDistractors(w, k = 3, same) {
  const t = wordClass(w.nat);
  let p = BANK.filter((x) => x.id !== w.id && wordClass(x.nat) === t && x.def !== w.def && !areRelated(w, x));
  if (same) {
    const c = p.filter((x) => x.cat === w.cat);
    if (c.length >= k) return shuffle(c).slice(0, k);
  }
  const near = p.filter((x) => Math.abs(x.lvl - (w.lvl || 3)) <= 1);
  if (near.length >= k) p = near;
  if (p.length < k) p = BANK.filter((x) => x.id !== w.id && !areRelated(w, x));
  return shuffle(p).slice(0, k);
}

export function synonymOptions(w) {
  const own = synonymsOf(w),
    set = new Set(own.map(normalizeText).concat(normalizeText(w.mot))),
    t = wordClass(w.nat),
    good = own[(Math.random() * Math.min(2, own.length)) | 0],
    outs = [],
    dn = normalizeText(w.def);
  for (const x of shuffle(
    BANK.filter((o) => o.id !== w.id && wordClass(o.nat) === t && o.cat !== w.cat && !areRelated(w, o)),
  )) {
    const c = synonymsOf(x)[0];
    if (!c || set.has(normalizeText(c)) || dn.includes(normalizeText(c))) continue;
    set.add(normalizeText(c));
    outs.push(c);
    if (outs.length === 3) break;
  }
  return { good, outs };
}

/** Type de question d'une révision : plus la boîte est haute, plus on demande d'écrire le mot. */
export function pickReviewType(w) {
  const b = wordState(w.id).box || 0,
    c = exerciseFits(w, "cloze"),
    o = ["def2word", "word2def"];
  if (c) o.push("cloze");
  if (b >= 2) {
    if (c) o.push("cloze");
    o.push("type");
  }
  if (b >= 3) o.push("type");
  return pickOne(o);
}

export function pickSurvivalType(w) {
  const o = ["def2word", "word2def"];
  if (exerciseFits(w, "cloze")) o.push("cloze", "cloze");
  if (exerciseFits(w, "syn")) o.push("syn");
  return pickOne(o);
}
