/**
 * Fusion de deux versions de la progression, quand deux appareils ont avancé chacun de leur côté.
 * Principe : aucune version n'écrase l'autre en bloc. Chaque mot, chaque jour et chaque réglage
 * garde sa modification la plus récente. Fonctions pures, couvertes par tests/fusion.test.js.
 */

/** Champs d'un mot qui portent un instant : le plus récent dit quand le mot a changé pour la dernière fois. */
const TIME_FIELDS = ["t", "seen", "fav", "known", "skip", "use", "last", "learned", "usedAt"];
export const SETTING_KEYS = ["levels", "mix", "goalNew", "goalDays", "autoSpeak", "mist"];
function lastTouched(x) {
  if (!x) return 0;
  let m = 0;
  for (const f of TIME_FIELDS) {
    const v = x[f];
    if (typeof v === "number" && v > m && v < 1e13) m = v;
  }
  return m;
}

/**
 * Fusionne deux progressions et renvoie le résultat, sans modifier les originaux.
 * resetAt et gone gardent la trace des remises à zéro et des suppressions, pour que l'autre appareil ne les annule pas.
 */
export function mergeStates(A, B) {
  if (!A) return B;
  if (!B) return A;
  const nA = A.updatedAt || 0,
    nB = B.updatedAt || 0,
    newer = nA >= nB ? A : B,
    older = newer === A ? B : A;
  const o = JSON.parse(JSON.stringify(newer));
  o.w = o.w || {};
  o.days = o.days || {};
  o.custom = o.custom || [];
  o.gone = o.gone || {};
  o.resetAt = Math.max(A.resetAt || 0, B.resetAt || 0);
  o.onboarded = !!(A.onboarded || B.onboarded);
  Object.assign(o.gone, older.gone || {});
  for (const [k, v] of Object.entries(older.w || {})) {
    const c = o.w[k];
    if (!c || lastTouched(v) > lastTouched(c)) o.w[k] = JSON.parse(JSON.stringify(v));
  }
  for (const k of Object.keys(o.w)) {
    if (lastTouched(o.w[k]) <= o.resetAt || o.gone[k]) delete o.w[k];
  }
  if ((older.updatedAt || 0) > o.resetAt) {
    for (const [k, v] of Object.entries(older.days || {})) {
      const d = o.days[k] || (o.days[k] = {});
      for (const f in v) {
        if (typeof v[f] === "number") d[f] = Math.max(d[f] || 0, v[f]);
      }
    }
  }
  const oc = new Map((older.custom || []).filter((c) => c && c.id).map((c) => [c.id, c]));
  o.custom = o.custom.map((c) => {
    const x = c && oc.get(c.id);
    return x && (x.t || 0) > (c.t || 0) ? JSON.parse(JSON.stringify(x)) : c;
  });
  const ids = new Set(o.custom.map((c) => c.id));
  (older.custom || []).forEach((c) => {
    if (c && !ids.has(c.id) && !o.gone[c.id]) o.custom.push(c);
  });
  o.custom = o.custom.filter((c) => c && !o.gone[c.id]);
  if (!o.useWk && older.useWk) o.useWk = older.useWk;
  /* Réglages : chaque réglage garde sa dernière modification explicite (settings.at). Sans horodatage, l'état le plus récent l'emporte comme avant. */
  {
    const so = (o.settings = o.settings || {}),
      ol = older.settings || {},
      oat = ol.at && typeof ol.at === "object" ? ol.at : {},
      nat = so.at && typeof so.at === "object" ? so.at : {};
    so.at = { ...nat };
    for (const k of SETTING_KEYS) {
      if ((oat[k] || 0) > (nat[k] || 0) && ol[k] !== undefined) {
        so[k] = JSON.parse(JSON.stringify(ol[k]));
        so.at[k] = oat[k];
      }
    }
  }
  o.best = { ...(older.best || {}), ...(o.best || {}) };
  for (const k in older.best || {}) o.best[k] = Math.max(o.best[k] || 0, older.best[k] || 0);
  o.updatedAt = Math.max(nA, nB);
  return o;
}

/** Empreinte du contenu utile : deux progressions de même signature n'ont pas besoin d'être réécrites. */
export const signature = (s) =>
  JSON.stringify([s.w, s.days, s.custom, s.settings, s.useWk, s.onboarded, s.best || {}, s.resetAt || 0, s.gone || {}]);
