/**
 * Accès à la page et services du navigateur : sélection, message bref, voix.
 */

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let frenchVoice = null;
let toastTimer;

/** Affiche un message bref en bas de l'écran. */
export function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  t.classList.remove("show");
  void t.offsetWidth;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => {
      t.hidden = true;
    }, 250);
  }, 2300);
}

export function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    frenchVoice = vs.find((v) => /^fr[-_]FR/i.test(v.lang)) || vs.find((v) => /^fr/i.test(v.lang)) || null;
  } catch (e) {}
}

/** Prononce un texte avec la voix française de l'appareil. */
export function speak(text) {
  try {
    if (!("speechSynthesis" in window)) throw 0;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR";
    if (frenchVoice) u.voice = frenchVoice;
    u.rate = 0.88;
    speechSynthesis.speak(u);
  } catch (e) {
    toast("Lecture audio indisponible ici");
  }
}
