/**
 * Fiche détaillée d'un mot.
 */
import { BOX_LABELS, TRAP_TYPES } from "./constantes.js";
import { longDate, relativeDay } from "./dates.js";
import { findWord, mySentences, wordState, wordsById } from "./etat.js";
import { trapPillsHTML, wordTag } from "./filtres.js";
import { icon } from "./icones.js";
import { quiz } from "./quiz.js";
import { dictionarySlug, escapeHTML, plural, wordLength } from "./texte.js";

function srsHTML(s) {
  const box = s.box || 0,
    cells = [1, 2, 3, 4, 5, 6].map((i) => `<i class="${box >= i ? "on" : ""}"></i>`).join("");
  let txt;
  if (s.learned) txt = `Appris ${longDate(s.learned)} : réussi à la révision à 90 jours, rangé dans tes mots connus.`;
  else if (s.skip) txt = "Écarté : ce mot ne revient plus dans le fil. Touche « Écarté » pour le réintégrer.";
  else if (!s.fav)
    txt = box
      ? `Hors révision. Dernier niveau atteint : ${BOX_LABELS[box]}.`
      : "Hors révision : touche le signet pour l’apprendre.";
  else if ((s.due || 0) <= Date.now()) txt = "À réviser maintenant.";
  else txt = `Niveau ${BOX_LABELS[box]} · prochaine révision ${relativeDay(s.due)}.`;
  const sc =
    s.ok || s.ko ? ` ${plural(s.ok || 0, "bonne réponse", "bonnes réponses")}, ${plural(s.ko || 0, "erreur")}.` : "";
  const emp = s.use
    ? `<h3 class="lbl">Emploi</h3><p class="muted">Mot à employer : utilisé ${s.used || 0} fois sur 3${(s.used || 0) >= 3 ? ", intégré à ton vocabulaire actif" : ""}.</p>`
    : "";
  return `<h3 class="lbl">Mémorisation</h3><div class="srs"><div class="srs-cells" aria-hidden="true">${cells}</div><p class="muted">${txt}${sc}</p></div>${emp}`;
}

const allExamples = (w) => [w.ex, w.ex2, ...(w.exs || [])].filter(Boolean);
export function renderDetail(el, id) {
  const w = wordsById.get(id);
  if (!w) {
    el.innerHTML = '<p class="empty-msg">Ce mot n’existe plus.</p>';
    return;
  }
  const s = wordState(id),
    tag = wordTag(w);
  const trapSec =
    w.types && w.types.length
      ? `<h3 class="lbl">Le piège</h3>${trapPillsHTML(w, "tpills left")}${w.note ? `<p class="trap-txt">${escapeHTML(w.note)}</p>` : ""}<ul class="tdefs">${w.types
          .filter((t) => TRAP_TYPES[t])
          .map((t) => `<li><b>${escapeHTML(TRAP_TYPES[t][0])}</b> : ${escapeHTML(TRAP_TYPES[t][1])}</li>`)
          .join("")}</ul>`
      : w.note
        ? `<h3 class="lbl">Le piège</h3><p class="trap-txt">${escapeHTML(w.note)}</p>`
        : "";
  const syn = synonymsHTML(w);
  el.innerHTML = `<div class="detail">
    <p class="eyebrow">${escapeHTML(tag)}</p>
    <h2 class="word" style="--len:${wordLength(w.mot)}">${escapeHTML(w.mot)}</h2>
    <button class="ipa" data-act="say" data-id="${escapeHTML(w.id)}" aria-label="Écouter la prononciation"><span>${escapeHTML(w.api || "écouter")}</span>${icon("speak")}</button>
    <p class="def">${w.nat ? `<span class="nat">${escapeHTML(w.nat)}</span>` : ""}${escapeHTML(w.def)}</p>
    ${
      w.con
        ? `<h3 class="lbl">Le concept</h3><div class="concept">${w.con
            .split(/\n+/)
            .filter(Boolean)
            .map((t) => `<p>${escapeHTML(t)}</p>`)
            .join("")}</div>`
        : ""
    }
    ${trapSec}
    ${w.emp ? `<h3 class="lbl">Emploi</h3><p class="trap-txt">${escapeHTML(w.emp)}</p>` : ""}
    ${
      allExamples(w).length
        ? `<h3 class="lbl">${allExamples(w).length > 1 ? "Exemples" : "Exemple"}</h3><div class="exl">${allExamples(w)
            .map((t) => `<p class="ex">${escapeHTML(t)}</p>`)
            .join("")}</div>`
        : ""
    }
    ${w.pro ? `<h3 class="lbl">En situation professionnelle</h3><p class="ex pro">${escapeHTML(w.pro)}</p>` : ""}
    ${
      quiz && !mySentences(w.id).length
        ? ""
        : `<h3 class="lbl">Mes phrases</h3>${
            mySentences(w.id).length
              ? `<div class="myl">${mySentences(w.id)
                  .map((p, i) => {
                    const k = w.id + "|" + i;
                    return `<div class="myp"><p class="ex">${escapeHTML(p.s)}</p><button class="chipbtn ghost${sentenceDeleteArmed === k ? " danger" : ""}" data-act="delmy" data-id="${escapeHTML(k)}" aria-label="Supprimer cette phrase">${sentenceDeleteArmed === k ? "Supprimer ?" : icon("x")}</button></div>`;
                  })
                  .join("")}</div>`
              : ""
          }${quiz ? "" : `<button class="chipbtn wr" data-act="writeone" data-id="${escapeHTML(w.id)}">${icon("doc")}Écrire une phrase avec ce mot</button>`}`
    }
    ${syn}
    ${w.ori ? `<h3 class="lbl">Origine</h3><p>${escapeHTML(w.ori)}</p>` : ""}
    ${w.cat === "mine" ? verificationHTML(w) : ""}
    ${srsHTML(s)}
    <div class="detail-actions">
      <button class="dact skip" data-act="skip" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.skip}">${icon("minus")}${s.skip ? "Écarté" : "Écarter"}</button>
      <button class="dact known" data-act="known" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.known}">${icon("check")}${s.learned ? "Appris" : "Je connais"}</button>
      <button class="dact use" data-act="use" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.use}">${icon("say")}À employer</button>
      <button class="dact fav" data-act="fav" data-id="${escapeHTML(w.id)}" aria-pressed="${!!s.fav}">${icon("fav")}À apprendre</button>
    </div>
    ${w.cat === "mine" ? `<button class="btn danger wide" data-act="delcustom" data-id="${escapeHTML(w.id)}" style="margin-top:6px">${deleteArmed === w.id ? "Confirmer la suppression" : "Supprimer ce mot"}</button>` : ""}
  </div>`;
}

export let deleteArmed = null;
export function setDeleteArmed(value) {
  deleteArmed = value;
  return value;
}

/** Synonymes cochés dans la fiche ouverte. */
export let synonymSelection = { id: null, set: new Set() };
function synonymsHTML(w) {
  if (!w.syn.length) return "";
  if (synonymSelection.id !== w.id) synonymSelection = { id: w.id, set: new Set() };
  const cand = [];
  let lk = 0;
  const chips = w.syn
    .map((x) => {
      const e = findWord(x);
      if (e && e.id !== w.id) {
        lk++;
        return `<button class="chip link" data-act="open" data-id="${escapeHTML(e.id)}" aria-label="Ouvrir la fiche de ${escapeHTML(x)}">${escapeHTML(x)}${icon("chev")}</button>`;
      }
      cand.push(x);
      const on = synonymSelection.set.has(x);
      return `<button class="chip pick" data-act="synpick" data-id="${escapeHTML(x)}" aria-pressed="${on}">${on ? icon("check") : icon("plus")}${escapeHTML(x)}</button>`;
    })
    .join("");
  const n = synonymSelection.set.size;
  const leg = [
    lk ? "En couleur : déjà dans ta bibliothèque, touche pour ouvrir sa fiche." : "",
    cand.length
      ? n
        ? `${plural(n, "synonyme sélectionné", "synonymes sélectionnés")}.`
        : "Avec + : pas encore dans ta bibliothèque, touche pour le sélectionner."
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const foot =
    (leg
      ? `<p class="syn-h muted">${leg}${cand.length > 1 && n < cand.length ? ` <button class="link-btn" data-act="synall">Tout sélectionner</button>` : ""}</p>`
      : "") +
    (n
      ? `<button class="btn primary wide" data-act="synadd">${icon("plus")}Ajouter à la main (${n})</button>`
      : "");
  return `<h3 class="lbl">Synonymes</h3><div class="chips">${chips}</div>${foot}`;
}

function verificationHTML(w) {
  const links = `<div class="vrf-l"><a class="chipbtn" href="https://dictionnaire.lerobert.com/definition/${dictionarySlug(w.mot)}" target="_blank" rel="noopener">Le Robert</a><a class="chipbtn" href="https://www.larousse.fr/dictionnaires/francais/${encodeURIComponent(w.mot.replace(/^(se |s’|s')/i, ""))}" target="_blank" rel="noopener">Larousse</a></div>`;
  if (w.vrf)
    return `<h3 class="lbl">Vérification</h3><p class="vrf ok">${icon("check")}Fiche vérifiée : ${escapeHTML(w.vrf)}.</p>${links}`;
  return `<h3 class="lbl">Vérification</h3><p class="vrf">Fiche personnelle pas encore vérifiée dans un dictionnaire. Compare-la aux dictionnaires ci-dessous, puis marque-la comme vérifiée.</p>${links}<button class="chipbtn wr" data-act="vrfok" data-id="${escapeHTML(w.id)}" style="align-self:flex-start">${icon("check")}J’ai vérifié cette fiche</button>`;
}

export let sentenceDeleteArmed = null;
export function setSentenceDeleteArmed(value) {
  sentenceDeleteArmed = value;
  return value;
}
