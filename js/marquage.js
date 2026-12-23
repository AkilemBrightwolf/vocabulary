/**
 * Les quatre gestes de tri d'un mot (à apprendre, à employer, connu, écarté) et le défi hebdomadaire d'emploi.
 */
import { weeklyNew } from "./compteurs.js";
import { dayKey, weekStart } from "./dates.js";
import { $$, toast } from "./dom.js";
import { state, today, touchWordState, wordState, wordsById } from "./etat.js";
import { paintSheet, sheetStack } from "./feuille.js";
import { setFeedDirty, slidePastCard } from "./fil.js";
import { refreshView, updateTopBar } from "./navigation.js";
import { commit } from "./synchro.js";

/** Met à jour tous les boutons affichés d'un mot après un geste de tri. */
function refreshWordButtons(id, popAct) {
  const s = wordState(id);
  $$('[data-id="' + CSS.escape(id) + '"]').forEach((b) => {
    const a = b.dataset.act;
    if (a === "use") b.setAttribute("aria-pressed", !!s.use);
    if (a === "fav") b.setAttribute("aria-pressed", !!s.fav);
    if (a === "known") b.setAttribute("aria-pressed", !!s.known);
    if (a === "skip") b.setAttribute("aria-pressed", !!s.skip);
    if (popAct && a === popAct) {
      b.classList.remove("pop");
      void b.offsetWidth;
      b.classList.add("pop");
    }
  });
  if (sheetStack.length) paintSheet(true);
  updateTopBar();
}

export function toggleUse(id) {
  const s = touchWordState(id);
  if (s.use) {
    delete s.use;
    toast("Retiré de tes mots à employer");
  } else {
    s.use = Date.now();
    delete s.skip;
    toast("Ajouté à tes mots à employer");
  }
  commit();
  refreshWordButtons(id, "use");
}

/* défi hebdomadaire : trois mots à placer dans un écrit ou une conversation */
const weekKey = () => dayKey(weekStart());
function wordsToUse() {
  return [...wordsById.keys()].filter(
    (id) => state.w[id] && state.w[id].use && !state.w[id].skip && (state.w[id].used || 0) < 3,
  );
}

function useCandidates(exclude) {
  return wordsToUse()
    .filter((id) => !exclude.includes(id))
    .sort((a, b) => (state.w[a].used || 0) - (state.w[b].used || 0) || state.w[a].use - state.w[b].use);
}

/** Les trois mots à employer cette semaine ; en choisit de nouveaux chaque lundi. */
export function weeklyUseChallenge() {
  const k = weekKey();
  let u = state.useWk,
    changed = false;
  if (!u || u.wk !== k) {
    u = state.useWk = { wk: k, ids: [], done: [] };
    changed = true;
  }
  if (!Array.isArray(u.done)) u.done = [];
  const before = u.ids.length;
  u.ids = u.ids.filter((id) => wordsById.has(id) && state.w[id] && state.w[id].use);
  if (u.ids.length !== before) changed = true;
  if (u.ids.length < 3) {
    const add = useCandidates(u.ids.concat(u.done)).slice(0, 3 - u.ids.length);
    if (add.length) {
      u.ids = u.ids.concat(add);
      changed = true;
    }
  }
  if (changed) commit();
  return u;
}

/** Compte un emploi du mot. Au troisième, il est considéré comme intégré. */
export function markUsed(id) {
  const s = touchWordState(id),
    u = weeklyUseChallenge();
  if (u.done.includes(id)) return;
  s.used = (s.used || 0) + 1;
  s.usedAt = Date.now();
  today().used = (today().used || 0) + 1;
  u.done.push(id);
  commit();
  toast(s.used >= 3 ? "Troisième emploi : mot intégré à ton vocabulaire actif" : `Employé ${s.used} fois sur 3`);
  refreshView();
}

export function swapUsedWord(id) {
  const u = weeklyUseChallenge(),
    next = useCandidates(u.ids.concat(u.done))[0];
  if (!next) {
    toast("Aucun autre mot à employer pour l’instant");
    return;
  }
  u.ids = u.ids.map((x) => (x === id ? next : x));
  commit();
  refreshView();
}

export function toggleFav(id) {
  const s = touchWordState(id);
  if (s.fav) {
    delete s.fav;
    toast("Retiré de tes mots à apprendre");
  } else {
    s.fav = Date.now();
    if (s.known) delete s.known;
    delete s.skip;
    delete s.learned;
    if (s.box == null) s.box = 0;
    if (!s.due || s.box === 0) s.due = Date.now();
    today().fav++;
    const n = weeklyNew(),
      g = state.settings.goalNew;
    toast(n === g ? `Objectif de la semaine atteint : ${n} mots` : "Ajouté à tes mots à apprendre");
  }
  commit();
  refreshWordButtons(id, "fav");
}

export function toggleKnown(id) {
  const s = touchWordState(id);
  if (s.known) {
    delete s.known;
    delete s.learned;
    toast("Retiré des mots connus");
    setFeedDirty(true);
  } else {
    s.known = Date.now();
    delete s.fav;
    delete s.skip;
    toast("Classé parmi les mots connus");
    slidePastCard(id);
  }
  commit();
  refreshWordButtons(id, "known");
}

export function toggleSkip(id) {
  const s = touchWordState(id);
  if (s.skip) {
    delete s.skip;
    toast("Mot réintégré au fil");
    setFeedDirty(true);
  } else {
    s.skip = Date.now();
    delete s.fav;
    delete s.use;
    delete s.known;
    delete s.learned;
    toast("Écarté : ce mot ne reviendra plus");
    slidePastCard(id);
  }
  commit();
  refreshWordButtons(id, "skip");
}
