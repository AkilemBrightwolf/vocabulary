/**
 * Écran de bienvenue et sélecteurs de réglages partagés avec le profil.
 */
import { LEVELS } from "./constantes.js";
import { state } from "./etat.js";
import { openSheet } from "./feuille.js";
import { icon } from "./icones.js";

export const levelPickerHTML = () =>
  `<div class="seg pools" role="group" aria-label="Niveaux">${[2, 3, 4, 5].map((l) => `<button data-act="setlv" data-id="${l}" aria-pressed="${state.settings.levels.includes(l)}">${LEVELS[l]}</button>`).join("")}</div>`;

export const GOALS = { gn: ["goalNew", [10, 30, 50]], gd: ["goalDays", [3, 5, 7]] };
export const goalPickerHTML = (k) => {
  const [key, vals] = GOALS[k];
  return `<div class="seg" role="group">${vals.map((v) => `<button data-act="setgoal" data-id="${k}:${v}" aria-pressed="${state.settings[key] === v}">${v}</button>`).join("")}</div>`;
};

export function openOnboarding() {
  openSheet(
    (el) => {
      el.innerHTML = `<div class="onb">
      <p class="eyebrow">Bienvenue</p><h2 class="sheet-title">Vocabulaire</h2>
      <p>Fais défiler les mots et trie-les d’un geste :</p>
      <div class="howto">
        <p>${icon("fav")}<span><b>Signet</b> : un mot inconnu à apprendre. Il revient en quiz à 1, 3, 7, 16, 35 puis 90 jours.</span></p>
        <p>${icon("say")}<span><b>Bulle</b> : un mot que tu comprends mais n’emploies pas. Chaque semaine, trois d’entre eux te sont proposés à placer.</span></p>
        <p>${icon("check")}<span><b>Je connais</b> : le mot sort du fil.</span></p>
        <p>${icon("minus")}<span><b>Moins</b> : un mot qui ne t’intéresse pas. Il sort du fil sans être compté comme connu.</span></p>
      </div>
      <div class="field"><span class="fl">Niveaux</span>${levelPickerHTML()}<small>Expert et Avancé pour apprendre ; Intermédiaire et Avancé pour trouver des mots à employer. Les pièges de sens et le langage institutionnel s’affichent quel que soit le niveau.</small></div>
      <div class="field"><span class="fl">Nouveaux mots par semaine</span>${goalPickerHTML("gn")}</div>
      <div class="field"><span class="fl">Jours de pratique par semaine</span>${goalPickerHTML("gd")}<small>Un jour compte dès que tu termines une séance de quiz. Réglages modifiables dans le profil.</small></div>
      <button class="btn primary wide" data-act="onbdone">Commencer</button>
      <button class="link-btn" data-act="onbrestore">J’ai déjà une progression à reprendre</button>
    </div>`;
    },
    { locked: true, onb: true },
  );
}
