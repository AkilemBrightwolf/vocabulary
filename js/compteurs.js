/**
 * Compteurs calculés à partir de la progression : mots dus, objectifs de la semaine, série de jours.
 */
import { addDays, dayKey, startOfDay, weekStart } from "./dates.js";
import { state, wordsById } from "./etat.js";

/** Mots marqués « à apprendre », encore en révision. */
export const learningIds = () =>
  [...wordsById.keys()].filter((id) => state.w[id] && state.w[id].fav && !state.w[id].known && !state.w[id].skip);

/** Mots à réviser maintenant, les plus en retard d'abord. */
export const dueIds = () => {
  const now = Date.now();
  return learningIds()
    .filter((id) => (state.w[id].due || 0) <= now)
    .sort((a, b) => (state.w[a].due || 0) - (state.w[b].due || 0));
};

/** Date de la prochaine révision à venir. */
export function nextDue() {
  let m = Infinity;
  const now = Date.now();
  learningIds().forEach((id) => {
    const d = state.w[id].due || 0;
    if (d > now && d < m) m = d;
  });
  return m;
}

export function weeklyNew() {
  const w0 = weekStart();
  let n = 0;
  for (const k in state.w) {
    const s = state.w[k];
    if (s.fav && s.fav >= w0 && !s.known && wordsById.has(k)) n++;
  }
  return n;
}

export function weeklyDays() {
  const w0 = weekStart();
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const d = state.days[dayKey(addDays(w0, i))];
    if (d && d.ses) n++;
  }
  return n;
}

/** Nombre de jours d'affilée avec une activité ; la journée en cours ne casse pas la série. */
export function streak() {
  const act = (k) => {
    const d = state.days[k];
    return d && (d.seen || 0) + (d.rev || 0) + (d.fav || 0) + (d.used || 0) > 0;
  };
  let t = startOfDay();
  if (!act(dayKey(t))) t = startOfDay(t - 1);
  let n = 0;
  while (act(dayKey(t))) {
    n++;
    t = startOfDay(t - 1);
  }
  return n;
}
