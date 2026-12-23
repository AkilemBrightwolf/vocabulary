/**
 * Dates en heure locale. Les jours sont désignés par une clé « AAAA-MM-JJ », les instants par un nombre de millisecondes.
 */
import { DAY_MS } from "./constantes.js";

export const pad2 = (n) => String(n).padStart(2, "0");
export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
};

/** Minuit du jour donné, en heure locale. */
export const startOfDay = (t = Date.now()) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export const addDays = (t, n) => {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
};

/** Lundi 0 h de la semaine donnée. */
export const weekStart = (t = Date.now()) => {
  const d = new Date(startOfDay(t));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
};

/** « aujourd'hui », « demain » ou « dans n jours ». */
export function relativeDay(t) {
  if (!t || t === Infinity) return "";
  const d = Math.round((startOfDay(t) - startOfDay()) / DAY_MS);
  if (d <= 0) return "aujourd’hui";
  if (d === 1) return "demain";
  return "dans " + d + " jours";
}

export function longDate(t) {
  const d = new Date(t);
  return "le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}
