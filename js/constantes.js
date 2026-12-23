/**
 * Réglages de fond de l'application : calendrier de révision, niveaux, thèmes, types de pièges.
 * C'est le premier fichier à ouvrir pour ajuster le comportement sans toucher à la logique.
 */

export const DAY_MS = 864e5;

/** Jours avant la prochaine révision, selon la boîte (0 à 6). Une bonne réponse avance d'une boîte, une erreur ramène à la boîte 1. */
export const INTERVALS = [0, 1, 3, 7, 16, 35, 90];

/** Libellés des boîtes, dans le même ordre que INTERVALS. */
export const BOX_LABELS = ["Nouveau", "J+1", "J+3", "J+7", "J+16", "J+35", "Acquis"];

/** Nombre maximal de questions dans une révision. */
export const SESSION_SIZE = 15;

/** Niveaux de difficulté. La clé est le champ « niveau » de data/mots.json. */
export const LEVELS = { 2: "Intermédiaire", 3: "Avancé", 4: "Expert", 5: "Rare" };

/** Thèmes [clé, libellé]. La clé est le champ « theme » de data/mots.json ; l'ordre est celui de l'affichage. */
export const THEMES = [
  ["fauxamis", "Pièges de sens"],
  ["instit", "Langage institutionnel"],
  ["liaisons", "Locutions & liaisons"],
  ["parole", "Parole & rhétorique"],
  ["pensee", "Pensée & jugement"],
  ["caractere", "Caractère"],
  ["portrait", "Portrait & manières"],
  ["emotions", "États d’âme"],
  ["lettres", "Lettres & arts"],
  ["societe", "Pouvoir & politique"],
  ["droit", "Droit & institutions"],
  ["eco", "Économie & gestion"],
  ["sciences", "Sciences & médecine"],
  ["histoire", "Histoire, mythes & religions"],
  ["sens", "Sensations & ambiances"],
  ["nature", "Nature & paysages"],
  ["temps", "Temps & action"],
];

export const THEME_NAMES = Object.fromEntries(THEMES);
THEME_NAMES.mine = "Mes mots";

/** Types de pièges de sens : clé du champ « pieges », libellé, explication. */
export const TRAP_TYPES = {
  par: ["Paronyme", "Mot de forme ou de son très proche d’un autre, mais de sens différent."],
  hom: ["Homonyme", "Même forme qu’un autre mot, sans aucun lien de sens."],
  dbl: ["Double sens", "À côté du sens courant, un autre sens, moins connu, qui trompe à la lecture."],
  ang: ["Anglicisme", "Sens importé d’un mot anglais voisin, souvent jugé fautif."],
  prem: ["Sens premier", "Le sens d’origine, oublié, diffère du sens courant."],
  clas: ["Sens classique", "Chez les auteurs du XVIIe siècle, le mot a un sens plus fort ou différent."],
  contre: ["Contresens courant", "Mot souvent compris de travers, voire à l’envers."],
  crit: ["Emploi critiqué", "Usage répandu que les dictionnaires ou l’Académie déconseillent."],
};
