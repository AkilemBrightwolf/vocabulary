/**
 * Tirages au sort et ordre stable du fil.
 */
import { state } from "./etat.js";

/** Empreinte d'un mot, propre à l'utilisateur (state.seed) : elle fixe l'ordre d'arrivée des mots nouveaux. */
export function seededHash(str) {
  let h = (2166136261 ^ state.seed) >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Générateur pseudo-aléatoire à graine fixe : le paysage est identique à chaque affichage. */
export function seededRandom(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pickOne = (a) => a[(Math.random() * a.length) | 0];
