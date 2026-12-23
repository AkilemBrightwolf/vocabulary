/**
 * Onglet « Profil » : objectifs, graphique, réglages, export et import.
 */
import { goalPickerHTML, levelPickerHTML } from "./accueil.js";
import { learningIds, streak, weeklyDays, weeklyNew } from "./compteurs.js";
import { addDays, dayKey, weekStart } from "./dates.js";
import { $, toast } from "./dom.js";
import { state, wordsById } from "./etat.js";
import { ANY_LEVEL_THEMES } from "./filtres.js";
import { icon } from "./icones.js";
import { BANK } from "./mots.js";
import { remoteRepo, syncText } from "./synchro.js";
import { escapeHTML, plural } from "./texte.js";

function ringHTML(v, g, label) {
  const r = 29,
    c = 2 * Math.PI * r,
    p = Math.min(1, g ? v / g : 0);
  return `<div class="meter"><svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="${r}" class="m-track"/><circle cx="34" cy="34" r="${r}" class="m-val" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 34 34)"/></svg><div><b>${v}<small>/${g}</small></b><span>${label}</span></div></div>`;
}

function chartSVG() {
  const W = 320,
    H = 150,
    pl = 6,
    pr = 6,
    pt = 20,
    pb = 24,
    w0 = weekStart(),
    favs = learningIds(),
    vals = [];
  for (let k = 7; k >= 0; k--) {
    const a = addDays(w0, -7 * k),
      b = addDays(a, 7);
    vals.push(
      favs.filter((id) => {
        const t = state.w[id].fav;
        return t >= a && t < b;
      }).length,
    );
  }
  const g = state.settings.goalNew,
    max = Math.max(g, ...vals) * 1.18,
    ih = H - pt - pb,
    bw = (W - pl - pr) / 8,
    y = (v) => H - pb - (v / max) * ih;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mots ajoutés par semaine sur les huit dernières semaines">`;
  s += `<line class="c-axis" x1="${pl}" x2="${W - pr}" y1="${H - pb}" y2="${H - pb}"/>`;
  vals.forEach((v, i) => {
    const x = pl + i * bw + bw * 0.2,
      wd = bw * 0.6,
      h = Math.max(v ? 2 : 0, (v / max) * ih);
    s += `<rect class="c-bar${i === 7 ? " now" : ""}" x="${x.toFixed(1)}" y="${(H - pb - h).toFixed(1)}" width="${wd.toFixed(1)}" height="${h.toFixed(1)}" rx="3"/>`;
    if (v)
      s += `<text class="c-val" x="${(x + wd / 2).toFixed(1)}" y="${(H - pb - h - 5).toFixed(1)}" text-anchor="middle">${v}</text>`;
    s += `<text class="c-txt" x="${(x + wd / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${i === 7 ? "Cette sem." : "S-" + (7 - i)}</text>`;
  });
  s += `<line class="c-goal" x1="${pl}" x2="${W - pr}" y1="${y(g).toFixed(1)}" y2="${y(g).toFixed(1)}"/><text class="c-gl" x="${W - pr}" y="${(y(g) - 5).toFixed(1)}" text-anchor="end">objectif ${g}</text></svg>`;
  return s;
}

let resetArmed = false;
export function setResetArmed(value) {
  resetArmed = value;
  return value;
}
export let pendingImport = null;
export function setPendingImport(value) {
  pendingImport = value;
  return value;
}
export function renderProfile() {
  const n = weeklyNew(),
    wr = weeklyDays(),
    sk = streak(),
    favs = learningIds();
  const c = (k) => [...wordsById.keys()].filter((id) => state.w[id] && state.w[id][k]).length;
  const acquired = favs.filter((id) => (state.w[id].box || 0) >= 5).length + c("learned");
  const lvN = (l) => BANK.filter((w) => w.lvl === l && !ANY_LEVEL_THEMES.has(w.cat)).length,
    faN = BANK.filter((w) => w.cat === "fauxamis").length,
    inN = BANK.filter((w) => w.cat === "instit").length;
  $("#profile").innerHTML = `
    <header class="ph"><h1>Progression</h1><p data-sync>${escapeHTML(syncText())}</p></header>
    <section class="hero" aria-label="Cette semaine">
      <div class="meters">${ringHTML(n, state.settings.goalNew, "nouveaux mots cette semaine")}${ringHTML(wr, state.settings.goalDays, "jours de pratique cette semaine")}</div>
      <p class="streak">${icon("flame")}${sk ? `${plural(sk, "jour")} d’affilée` : "Aucune série en cours"}</p>
    </section>
    <div class="stats">
      <div class="stat"><b>${c("seen")}</b><span>vus</span></div>
      <div class="stat"><b>${favs.length}</b><span>à apprendre</span></div>
      <div class="stat"><b>${acquired}</b><span>acquis</span></div>
      <div class="stat"><b>${c("use")}</b><span>à employer</span></div>
    </div>
    <h2 class="sec">Mots ajoutés, 8 dernières semaines</h2>
    ${chartSVG()}
    <h2 class="sec">Réglages</h2>
    <div>
      <div class="field"><span>Niveaux</span>${levelPickerHTML()}<small>Rare : mots de lecture très peu fréquents (sérac, simonie…). Ils restent dans leur thème, hors du fil tant que ce niveau n’est pas coché ; ceux que tu révises déjà continuent d’apparaître dans tes révisions.</small></div>
      <div class="field"><span>Nouveaux mots par semaine</span>${goalPickerHTML("gn")}</div>
      <div class="field"><span>Jours de pratique par semaine</span>${goalPickerHTML("gd")}<small>Un jour compte dès que tu termines une séance de quiz.</small></div>
      <label class="toggle" for="setSpeak"><span>Prononcer chaque mot à l’affichage</span><input type="checkbox" id="setSpeak" ${state.settings.autoSpeak ? "checked" : ""}></label>
      <label class="toggle" for="setMist"><span>Brume animée</span><input type="checkbox" id="setMist" ${state.settings.mist ? "checked" : ""}></label>
    </div>
    <h2 class="sec">Mes mots</h2>
    <p class="note">Ajoute un mot croisé dans un livre ou en réunion : il rejoint ton fil et tes révisions.</p>
    <button class="btn" data-act="addword">${icon("plus")}Ajouter un mot</button>
    <h2 class="sec" id="sauvegarde">Sauvegarde</h2>
    <p class="note" data-sync>${escapeHTML(syncText())}</p>
    <div class="btnrow"><button class="btn" data-act="exp">${icon("down")}Exporter</button><label class="btn" for="impFile">${icon("up")}Importer</label></div>
    <button class="btn" data-act="opensync">${icon("mix")}${remoteRepo() ? "Synchronisation active" : "Synchroniser mes appareils"}</button>
    <input type="file" id="impFile" accept="application/json,.json" hidden>
    ${pendingImport ? `<div class="confirm"><p>Remplacer ta progression actuelle par ce fichier (${plural(Object.keys(pendingImport.w || {}).length, "mot suivi", "mots suivis")}) ?</p><div class="btnrow"><button class="btn primary" data-act="impyes">Remplacer</button><button class="btn" data-act="impno">Annuler</button></div></div>` : ""}
    <h2 class="sec">Zone sensible</h2>
    ${resetArmed ? `<div class="confirm"><p>Effacer tout l’historique, les favoris et les révisions ? Tes réglages et tes mots ajoutés sont conservés.</p><div class="btnrow"><button class="btn danger" data-act="resetyes">Tout effacer</button><button class="btn" data-act="resetno">Annuler</button></div></div>` : `<button class="btn danger" data-act="reset">Réinitialiser ma progression</button>`}
    <p class="note" style="margin-top:10px">${BANK.length} mots dans la bibliothèque : ${faN} pièges de sens, ${inN} mots de langage institutionnel, ${lvN(2)} intermédiaires, ${lvN(3)} avancés, ${lvN(4)} experts, ${lvN(5)} rares. Niveaux calibrés sur le taux de connaissance mesuré par la base Lexique quand il existe.</p>`;
}

/** Exporte la progression dans un fichier JSON, réimportable sur un autre appareil. */
export function exportData() {
  const data = JSON.stringify(state, null, 1),
    name = "mots-rares-" + dayKey() + ".json";
  const file = new File([data], name, { type: "application/json" });
  /* Sur iPhone, la feuille de partage permet « Enregistrer dans Fichiers » ; ailleurs, téléchargement classique. */
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator
      .share({ files: [file] })
      .then(() => toast("Sauvegarde exportée"))
      .catch((e) => {
        if (e.name !== "AbortError") downloadFile(file);
      });
  } else downloadFile(file);
}

function downloadFile(file) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(file);
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60e3);
  toast("Sauvegarde exportée");
}
