/**
 * Onglet « Pratique » : révision du jour, choix de la liste de mots, exercices et défis.
 */
import { dueIds, learningIds, nextDue, weeklyDays } from "./compteurs.js";
import { BOX_LABELS, SESSION_SIZE } from "./constantes.js";
import { relativeDay } from "./dates.js";
import { $ } from "./dom.js";
import { state, wordState, wordsById } from "./etat.js";
import { levelMatches } from "./filtres.js";
import { icon } from "./icones.js";
import { weeklyUseChallenge } from "./marquage.js";
import { exerciseFits } from "./questions.js";
import { escapeHTML, plural } from "./texte.js";

function useCardHTML(id, u) {
  const w = wordsById.get(id);
  if (!w) return "";
  const s = wordState(id),
    done = u.done.includes(id);
  return `<div class="usecard${done ? " done" : ""}">
    <button class="uc-main" data-act="open" data-id="${escapeHTML(id)}"><b class="rw">${escapeHTML(w.mot)}</b><small>${escapeHTML(w.def)}</small></button>
    <div class="uc-acts">
      <button class="chipbtn${done ? " on" : ""}" data-act="used" data-id="${escapeHTML(id)}" ${done ? "disabled" : ""}>${icon("check")}${done ? "Employé cette semaine" : "Je l’ai employé"}</button>
      <button class="chipbtn" data-act="writeone" data-id="${escapeHTML(id)}">${icon("doc")}Écrire</button>
      ${done ? "" : `<button class="chipbtn ghost" data-act="swap" data-id="${escapeHTML(id)}">Changer</button>`}
      <span class="uc-count">${s.used || 0}/3</span>
    </div>
  </div>`;
}

/** Exercices : [clé, icône, titre, description, tuile large]. Le tirage se fait dans la liste choisie (POOLS). */
const EXERCISES = [
  ["flash", "cards", "Cartes mémoire", "Le mot d’abord, puis son sens : tu te notes toi-même.", 1],
  ["mix", "mix", "Mélange", "Tous les types de questions, selon ton avancement.", 1],
  ["def2word", "search", "Retrouver le mot", "À partir de la définition."],
  ["word2def", "book", "Retrouver le sens", "La bonne définition parmi quatre."],
  ["cloze", "blank", "Phrase à trous", "Exemples courants et professionnels, entre mots du même domaine."],
  ["syn", "syn", "Synonymes", "L’équivalent le plus proche."],
  ["type", "pen", "Écrire le mot", "Sans propositions : le rappel le plus exigeant.", 1],
  ["phrase", "doc", "Écrire une phrase", "Une phrase en situation, comparée à un modèle puis auto-évaluée.", 1],
];

const EXERCISE_BY_KEY = Object.fromEntries(EXERCISES.map((e) => [e[0], e]));
export const EXERCISE_NAMES = Object.fromEntries(EXERCISES.map((e) => [e[0], e[2]]));
export const CHALLENGES = {
  chrono: ["Chrono", "60 secondes : un maximum de bonnes réponses."],
  survie: ["Sans faute", "La série s’arrête à la première erreur."],
};

/** Listes de mots sur lesquelles s'entraîner. */
const POOLS = [
  ["fav", "À apprendre"],
  ["use", "À employer"],
  ["seen", "Déjà vus"],
  ["all", "Tous"],
];

export const POOL_KEY = "mots-rares.pool";
export const EXERCISE_SIZE = 10;
let pool = (() => {
  try {
    return localStorage.getItem(POOL_KEY) || "";
  } catch (e) {
    return "";
  }
})();
export function setPool(value) {
  pool = value;
  return value;
}
export function poolWordIds(k) {
  const ids = [...wordsById.keys()];
  if (k === "fav") return learningIds();
  if (k === "use") return ids.filter((id) => state.w[id] && state.w[id].use && !state.w[id].skip);
  if (k === "seen") return ids.filter((id) => state.w[id] && state.w[id].seen && !state.w[id].skip);
  return ids.filter((id) => {
    const w = wordsById.get(id);
    return (w.cat === "mine" || levelMatches(w)) && !wordState(id).skip;
  });
}

/** Liste choisie, ou la première qui contient des mots. */
export function currentPool() {
  if (!POOLS.some((p) => p[0] === pool) || (pool !== "all" && !poolWordIds(pool).length))
    pool = learningIds().length ? "fav" : poolWordIds("seen").length >= 4 ? "seen" : "all";
  return pool;
}

const poolCountText = (n, k) =>
  plural(n, "mot") +
  (k === "fav"
    ? " à apprendre"
    : k === "use"
      ? " à employer"
      : k === "seen"
        ? " déjà vu" + (n > 1 ? "s" : "")
        : " de tes niveaux");

function exerciseTileHTML(e, ids, pk) {
  const n =
    e[0] === "mix" || e[0] === "flash" ? ids.length : ids.filter((id) => exerciseFits(wordsById.get(id), e[0])).length;
  return `<button class="exo${e[4] ? " wide" : ""}" data-act="exo" data-id="${e[0]}" ${n ? "" : "disabled"}>${icon(e[1])}<b>${e[2]}</b><small>${e[3]}</small><span class="n">${n ? poolCountText(n, pk) : "Aucun mot adapté dans cette liste"}</span></button>`;
}

function challengeTileHTML(k, ids) {
  const best = (state.best || {})[k] || 0,
    ok = ids.length >= 4;
  return `<button class="exo defi" data-act="defi" data-id="${k}" ${ok ? "" : "disabled"}>${icon(k === "chrono" ? "clock" : "heart")}<b>${CHALLENGES[k][0]}</b><small>${CHALLENGES[k][1]}</small><span class="n">${ok ? (best ? `Record : ${best}` : "Pas encore de record") : "Moins de 4 mots dans cette liste"}</span></button>`;
}

export function renderPractice() {
  const due = dueIds(),
    favs = learningIds(),
    nd = nextDue(),
    wr = weeklyDays(),
    gr = state.settings.goalDays,
    u = weeklyUseChallenge();
  const counts = [0, 0, 0, 0, 0, 0, 0];
  favs.forEach((id) => {
    counts[Math.min(6, state.w[id].box || 0)]++;
  });
  const mx = Math.max(1, ...counts),
    n = Math.min(due.length, SESSION_SIZE),
    pk = currentPool(),
    ids = poolWordIds(pk);
  $("#practice").innerHTML = `
    <header class="ph"><h1>Pratique</h1><p>Rappel actif et répétition espacée : chaque mot revient juste avant que tu l’oublies.</p></header>
    <section class="hero" aria-label="Révisions du jour">
      <p class="big"><b>${due.length}</b><span>${due.length > 1 ? "mots à réviser" : "mot à réviser"}</span></p>
      <p class="muted">${due.length ? `Session de ${plural(n, "question")}, environ ${Math.max(1, Math.round((n * 15) / 60))} min.` : favs.length ? `Rien à réviser pour l’instant. Prochaine révision ${relativeDay(nd)}.` : "Ajoute des mots avec le signet pour lancer tes révisions."}</p>
      <button class="btn primary wide" data-act="review" ${due.length ? "" : "disabled"}>Commencer la révision</button>
    </section>
    <h2 class="sec">S’entraîner</h2>
    <p class="note">Des séances à la demande, en plus de la révision du jour. Elles ne modifient pas ton calendrier de révision.</p>
    <p class="step"><b>1</b>Choisis les mots</p>
    <div class="seg pools" role="group" aria-label="Mots à travailler">${POOLS.map((p) => `<button data-act="pool" data-id="${p[0]}" aria-pressed="${p[0] === pk}">${p[1]}</button>`).join("")}</div>
    <p class="step"><b>2</b>Lance une activité sur ces mots</p>
    <div class="exgrid">${exerciseTileHTML(EXERCISES[0], ids, pk)}</div>
    <h3 class="lbl">Défis</h3>
    <div class="exgrid">${challengeTileHTML("chrono", ids)}${challengeTileHTML("survie", ids)}</div>
    <h3 class="lbl">Exercices</h3>
    <div class="exgrid">${["mix", "def2word", "word2def", "cloze", "syn"].map((k) => exerciseTileHTML(EXERCISE_BY_KEY[k], ids, pk)).join("")}</div>
    <h3 class="lbl">Vers l’emploi</h3>
    <div class="exgrid">${["type", "phrase"].map((k) => exerciseTileHTML(EXERCISE_BY_KEY[k], ids, pk)).join("")}<button class="exo wide soon" disabled>${icon("syn")}<b>Mots voisins</b><small>Distinguer arbitrer, trancher et statuer, pallier et remédier.</small><span class="n">Bientôt</span></button></div>
    <h2 class="sec">À employer cette semaine</h2>
    ${u.ids.length ? `<div class="uselist">${u.ids.map((id) => useCardHTML(id, u)).join("")}</div><p class="note">Place ces mots dans un écrit ou une conversation, puis coche-les. Au troisième emploi, un mot est considéré comme intégré.</p>` : `<p class="note">Touche la bulle sur un mot que tu comprends mais n’utilises jamais : il entrera dans tes défis de la semaine.</p>`}
    <h2 class="sec">Cette semaine</h2>
    <div class="wk"><span>${wr}/${gr} jours de pratique</span><span class="bar"><i style="width:${Math.min(100, (wr / gr) * 100)}%"></i></span></div>
    <h2 class="sec">Boîtes de Leitner</h2>
    <div class="boxes" role="img" aria-label="Répartition de tes mots par intervalle de révision">${counts.map((c, i) => `<div class="bx"><b>${c}</b><i style="height:${Math.round((c / mx) * 78)}%;opacity:${(0.35 + i * 0.11).toFixed(2)}"></i><span>${BOX_LABELS[i]}</span></div>`).join("")}</div>
    <p class="note">Une bonne réponse fait passer le mot à la boîte suivante (1, 3, 7, 16, 35 puis 90 jours). Une erreur le ramène à J+1. Réussi à la révision à 90 jours, le mot est appris : il rejoint tes mots connus.</p>`;
}
