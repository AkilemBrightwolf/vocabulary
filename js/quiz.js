/**
 * Déroulé d'une séance : question, réponse, note, bilan.
 * Tous les modes passent par ici : révision (srs), exercice (exo), Chrono et Sans faute (survie).
 */
import { dueIds } from "./compteurs.js";
import { INTERVALS, SESSION_SIZE } from "./constantes.js";
import { addDays, pad2, startOfDay } from "./dates.js";
import { $, $$, toast } from "./dom.js";
import { mySentences, state, today, touchWordState, wordState, wordsById } from "./etat.js";
import { pickOne, shuffle } from "./hasard.js";
import { icon } from "./icones.js";
import { currentTab, updateTopBar } from "./navigation.js";
import { phraseQuestion } from "./phrase.js";
import { CHALLENGES, EXERCISE_NAMES, EXERCISE_SIZE, currentPool, poolWordIds, renderPractice } from "./pratique.js";
import { renderProfile } from "./profil.js";
import {
  blankWord,
  clozeSentences,
  exerciseFits,
  maskWord,
  pickDistractors,
  pickReviewType,
  pickSurvivalType,
  synonymOptions,
  synonymsOf,
} from "./questions.js";
import { commit } from "./synchro.js";
import { escapeHTML, normalizeText, wordLength } from "./texte.js";

/** Séance en cours, ou null. items : questions ; i : position ; ok : bonnes réponses ; miss : mots manqués. */
export let quiz = null;

/** Ouvre l'écran de quiz avec une nouvelle séance. */
export function openQuiz(o) {
  stopTimer();
  quiz = { i: 0, ok: 0, miss: [], locked: false, ...o };
  $("#quiz").hidden = false;
  $("#quiz").dataset.mode = quiz.mode;
  renderQuestion();
}

export function startReview() {
  const ids = dueIds().slice(0, SESSION_SIZE);
  if (!ids.length) {
    toast("Rien à réviser pour l’instant");
    return;
  }
  openQuiz({
    mode: "srs",
    items: ids.map((id) => ({ id, type: pickReviewType(wordsById.get(id)), retry: false })),
    base: ids.length,
  });
}

export function startExercise(t) {
  const pk = currentPool();
  let ids = poolWordIds(pk);
  if (t !== "mix" && t !== "flash") ids = ids.filter((id) => exerciseFits(wordsById.get(id), t));
  if (!ids.length) {
    toast("Aucun mot adapté dans cette liste");
    return;
  }
  /* Les mots les moins réussis d'abord, puis un peu de hasard. */
  const sc = (id) => {
    const s = wordState(id);
    return (s.ok || 0) - (s.ko || 0) * 2 + Math.random() * 2;
  };
  ids = shuffle(ids)
    .sort((a, b) => sc(a) - sc(b))
    .slice(0, t === "phrase" ? 5 : EXERCISE_SIZE);
  openQuiz({
    mode: "exo",
    exo: t,
    pool: pk,
    items: shuffle(ids).map((id) => ({ id, type: t === "mix" ? pickReviewType(wordsById.get(id)) : t })),
    base: ids.length,
  });
}

function challengeItems(k) {
  const ids = shuffle(poolWordIds(currentPool()));
  return ids.map((id) => {
    const w = wordsById.get(id);
    return {
      id,
      type:
        k === "chrono" ? (exerciseFits(w, "cloze") && Math.random() < 0.3 ? "cloze" : "def2word") : pickSurvivalType(w),
    };
  });
}

export function startChallenge(k) {
  const items = challengeItems(k);
  if (items.length < 4) {
    toast("Il faut au moins 4 mots dans cette liste");
    return;
  }
  openQuiz({ mode: k, items, base: 0, end: k === "chrono" ? Date.now() + 60e3 : 0 });
  if (k === "chrono") quiz.timer = setInterval(tickChrono, 200);
}

function stopTimer() {
  if (quiz && quiz.timer) {
    clearInterval(quiz.timer);
    quiz.timer = null;
  }
}

function tickChrono() {
  if (!quiz || quiz.mode !== "chrono") return;
  const left = Math.max(0, quiz.end - Date.now());
  $("#qCount").textContent = "0:" + pad2(Math.ceil(left / 1000));
  $("#qBar").style.width = 100 - left / 600 + "%";
  if (!left) {
    stopTimer();
    quiz.locked = true;
    showResults();
  }
}

function refillChallenge() {
  if (quiz.i >= quiz.items.length) {
    const k = quiz.mode;
    quiz.items.push(
      ...challengeItems(k).filter((x, j, a) => a.length < 2 || x.id !== quiz.items[quiz.items.length - 1].id),
    );
  }
}

function paintQuizHeader() {
  if (quiz.mode === "chrono") return tickChrono();
  if (quiz.mode === "survie") {
    const b = (state.best || {}).survie || 0;
    $("#qCount").textContent = "Série " + quiz.ok;
    $("#qBar").style.width = Math.min(100, (quiz.ok / Math.max(10, b)) * 100) + "%";
    return;
  }
  $("#qCount").textContent = Math.min(quiz.i + 1, quiz.base) + "/" + quiz.base;
  $("#qBar").style.width = Math.min(100, (quiz.i / quiz.items.length) * 100) + "%";
}

const infoButtonHTML = (w) =>
  `<button class="round" data-act="open" data-id="${escapeHTML(w.id)}" aria-label="Fiche du mot ${escapeHTML(w.mot)}">${icon("info")}</button>`;

export const nextRowHTML = (w, last) =>
  `<div class="nextrow">${infoButtonHTML(w)}<button class="btn primary" data-act="qnext" id="qNext">${last ? "Voir le bilan" : "Suivant"}</button></div>`;

export function trapHTML(w) {
  return (
    (w.note ? `<p class="trap"><b>Le piège</b>${escapeHTML(w.note)}</p>` : "") +
    (w.emp ? `<p class="trap emp"><b>Emploi</b>${escapeHTML(w.emp)}</p>` : "")
  );
}

export function renderQuestion() {
  if (quiz.mode === "chrono" || quiz.mode === "survie") refillChallenge();
  const it = quiz.items[quiz.i],
    w = it && wordsById.get(it.id);
  if (!w) {
    quiz.i++;
    return quiz.i < quiz.items.length ? renderQuestion() : showResults();
  }
  quiz.locked = false;
  paintQuizHeader();
  $("#quiz").dataset.type = it.type;
  let prompt, main, body;
  if (it.type === "phrase") {
    const P = phraseQuestion(it, w);
    prompt = P.prompt;
    main = P.main;
    body = P.body;
  } else if (it.type === "flash") {
    prompt = "Carte mémoire" + (it.flip ? "" : " · te souviens-tu du sens ?");
    main = `<div class="flash"><p class="q-word" style="--len:${wordLength(w.mot)}">${escapeHTML(w.mot)}</p><button class="ipa" data-act="say" data-id="${escapeHTML(w.id)}" aria-label="Écouter la prononciation"><span>${escapeHTML(w.api || "écouter")}</span>${icon("speak")}</button>${
      it.flip
        ? `<p class="q-def">${w.nat ? `<span class="nat">${escapeHTML(w.nat)}</span>` : ""}${escapeHTML(w.def)}</p>${trapHTML(w)}${[
            w.ex,
            w.pro,
          ]
            .filter(Boolean)
            .map((t) => `<p class="ex">${escapeHTML(t)}</p>`)
            .join(
              "",
            )}${mySentences(w.id).length ? `<h3 class="lbl">Ta phrase</h3><p class="ex">${escapeHTML(mySentences(w.id).slice(-1)[0].s)}</p>` : ""}`
        : ""
    }</div>`;
    body = it.flip
      ? `<div class="nextrow">${infoButtonHTML(w)}<button class="btn" data-act="frate" data-id="0">Je ne savais pas</button><button class="btn primary" data-act="frate" data-id="1">Je savais</button></div>`
      : `<button class="btn primary wide" data-act="flip">Retourner la carte</button>`;
  } else if (it.type === "type") {
    const n = [...w.mot].length,
      multi = /[\s-]/.test(w.mot);
    prompt = "Écris le mot";
    main = `<p class="q-def">${w.nat ? `<span class="nat">${escapeHTML(w.nat)}</span>` : ""}${escapeHTML(maskWord(w, w.def))}</p>`;
    body = `<form class="q-type" id="qForm"><input id="qInput" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse" placeholder="${escapeHTML(w.mot[0])}… (${n} ${multi ? "caractères" : "lettres"})"><button class="btn primary" type="submit">Valider</button></form><button class="link-btn" data-act="qskip">Je ne sais pas</button>`;
  } else {
    let opts,
      long = false;
    if (it.type === "word2def") {
      prompt = "Que signifie ce mot ?";
      main = `<p class="q-word" style="--len:${wordLength(w.mot)}">${escapeHTML(w.mot)}</p>`;
      opts = shuffle([w, ...pickDistractors(w)]).map((x) => ({ id: x.id, label: maskWord(x, x.def) }));
      long = true;
    } else if (it.type === "cloze") {
      /* Une fois sur deux, l'exemple professionnel quand il existe ; leurres pris dans le même domaine. */
      if (!it.src) {
        const pr = clozeSentences(w, [w.pro]);
        it.src = pr.length && Math.random() < 0.5 ? pr[0] : pickOne(clozeSentences(w));
      }
      prompt = it.src === w.pro ? "Complète la phrase professionnelle" : "Complète la phrase";
      main = `<p class="q-ex">${escapeHTML(blankWord(w, it.src)).replace("＿＿＿＿", '<span class="gap">＿＿＿＿</span>')}</p>`;
      opts = shuffle([w, ...pickDistractors(w, 3, true)]).map((x) => ({ id: x.id, label: x.mot }));
    } else if (it.type === "syn") {
      const so = it.so || (it.so = synonymOptions(w));
      prompt = "Quel est le synonyme le plus proche ?";
      main = `<p class="q-word" style="--len:${wordLength(w.mot)}">${escapeHTML(w.mot)}</p>${w.nat ? `<p class="muted">${escapeHTML(w.nat)}</p>` : ""}`;
      opts = shuffle([{ id: w.id, label: so.good }, ...so.outs.map((x, j) => ({ id: "~" + j, label: x }))]);
    } else {
      prompt = "Quel mot correspond ?";
      main = `<p class="q-def">${w.nat ? `<span class="nat">${escapeHTML(w.nat)}</span>` : ""}${escapeHTML(maskWord(w, w.def))}</p>`;
      opts = shuffle([w, ...pickDistractors(w)]).map((x) => ({ id: x.id, label: x.mot }));
    }
    body = `<div class="opts${long ? " long" : ""}">${opts.map((o) => `<button class="opt" data-act="qpick" data-id="${escapeHTML(o.id)}">${escapeHTML(o.label)}</button>`).join("")}</div>`;
  }
  const tag =
    it.type === "flash" || (quiz.mode === "exo" && quiz.exo === "type" && it.type === "type")
      ? ""
      : quiz.mode === "exo"
        ? EXERCISE_NAMES[quiz.exo] + " · "
        : CHALLENGES[quiz.mode]
          ? CHALLENGES[quiz.mode][0] + " · "
          : "";
  $("#qBody").innerHTML =
    `<p class="eyebrow">${tag}${prompt}${it.retry ? " · deuxième chance" : ""}</p>${main}${body}<div id="qFb"></div>`;
  $("#qBody").scrollTop = 0;
  if (it.type === "type")
    setTimeout(() => {
      const i = $("#qInput");
      if (i) i.focus();
    }, 80);
}

/**
 * Enregistre une réponse. Seule la révision du jour (srs) déplace le mot dans le calendrier.
 * Renvoie true quand le mot vient d'être appris (réussi à la révision à 90 jours).
 */
export function gradeWord(id, ok, srs) {
  const s = touchWordState(id);
  s.last = Date.now();
  if (ok) s.ok = (s.ok || 0) + 1;
  else s.ko = (s.ko || 0) + 1;
  const d = today();
  d.rev++;
  if (ok) d.ok++;
  if (srs) {
    if (ok && (s.box || 0) >= 6) {
      s.learned = s.known = Date.now();
      delete s.fav;
      commit();
      return true;
    }
    s.box = ok ? Math.min(6, (s.box || 0) + 1) : 1;
    s.due = addDays(startOfDay(), INTERVALS[s.box]);
  }
  commit();
}

export function rateFlashcard(ok) {
  if (!quiz || quiz.locked) return;
  quiz.locked = true;
  const it = quiz.items[quiz.i];
  gradeWord(it.id, ok, false);
  if (ok) quiz.ok++;
  else if (!quiz.miss.includes(it.id)) quiz.miss.push(it.id);
  quiz.i++;
  if (quiz.i >= quiz.items.length) showResults();
  else renderQuestion();
  updateTopBar();
}

/** Traite la réponse à une question à choix ou à saisie : note, corrige et prépare la suite. */
export function answerQuestion(ok, picked, typed) {
  if (!quiz || quiz.locked) return;
  quiz.locked = true;
  const it = quiz.items[quiz.i],
    w = wordsById.get(it.id);
  $$("#qBody .opt").forEach((b) => {
    b.disabled = true;
    if (b.dataset.id === w.id) b.classList.add("good");
    else if (b.dataset.id === picked) b.classList.add("bad");
    else b.classList.add("dim");
  });
  const inp = $("#qInput");
  if (inp) inp.disabled = true;
  const grad = gradeWord(w.id, ok, quiz.mode === "srs" && !it.retry);
  if (ok && !it.retry) quiz.ok++;
  if (!ok && !quiz.miss.includes(w.id)) quiz.miss.push(w.id);
  if (quiz.mode === "chrono") {
    paintQuizHeader();
    setTimeout(
      () => {
        if (quiz && quiz.mode === "chrono" && quiz.timer) {
          quiz.i++;
          renderQuestion();
        }
      },
      ok ? 280 : 1100,
    );
    return;
  }
  if (!ok && quiz.mode === "srs" && !it.retry) quiz.items.push({ id: w.id, type: "def2word", retry: true });
  if (quiz.mode === "survie") {
    paintQuizHeader();
    if (!ok) quiz.over = true;
  }
  const accentNote =
    (typed && ok && normalizeText(typed) !== normalizeText(w.mot)
      ? ` · accord accepté, forme de référence : ${escapeHTML(w.mot)}`
      : typed && ok && typed.toLowerCase() !== w.mot.toLowerCase()
        ? ` · orthographe exacte : ${escapeHTML(w.mot)}`
        : "") + (grad ? " · mot appris, rangé dans tes mots connus" : "");
  const last = quiz.mode === "survie" ? quiz.over : quiz.i + 1 >= quiz.items.length;
  const ex = it.src || w.ex,
    syn =
      it.type === "syn" && synonymsOf(w).length
        ? `<p class="muted">Synonymes : ${escapeHTML(synonymsOf(w).join(", "))}</p>`
        : "";
  $("#qFb").innerHTML =
    `<div class="fb ${ok ? "ok" : "ko"}"><p class="fb-h">${icon(ok ? "check" : "x")}${ok ? "Juste" : "Faux"}${accentNote}</p><p><b>${escapeHTML(w.mot)}</b> <span class="nat">${escapeHTML(w.nat)}</span>${escapeHTML(w.def)}</p>${syn}${trapHTML(w)}${ex ? `<p class="ex">${escapeHTML(ex)}</p>` : ""}${nextRowHTML(w, last)}</div>`;
  const nb = $("#qNext");
  if (nb) {
    nb.focus({ preventScroll: true });
    nb.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  updateTopBar();
}

export function showResults() {
  stopTimer();
  const defi = !!CHALLENGES[quiz.mode];
  if (!defi) {
    $("#qBar").style.width = "100%";
    $("#qCount").textContent = quiz.base + "/" + quiz.base;
  }
  if (!quiz.counted) {
    quiz.counted = true;
    const d = today();
    d.ses = (d.ses || 0) + 1;
    commit();
  }
  let top,
    msg,
    again = "";
  if (defi) {
    const b = state.best || (state.best = {}),
      prev = b[quiz.mode] || 0,
      rec = quiz.ok > prev;
    if (rec) {
      b[quiz.mode] = quiz.ok;
      commit();
    }
    top = `<p class="q-score"><b>${quiz.ok}</b> ${quiz.mode === "chrono" ? (quiz.ok > 1 ? "bonnes réponses" : "bonne réponse") : quiz.ok > 1 ? "bonnes réponses d’affilée" : "bonne réponse"}</p>`;
    msg =
      rec && quiz.ok
        ? prev
          ? `Nouveau record, l’ancien était de ${prev}.`
          : "Premier record établi."
        : `Record : ${prev}.`;
    again = `<button class="btn" data-act="defi" data-id="${quiz.mode}">Rejouer</button>`;
  } else {
    const r = quiz.ok / quiz.base,
      more = quiz.mode === "srs" ? dueIds().length : 0;
    top = `<p class="q-score"><b>${quiz.ok}</b> / ${quiz.base}</p>`;
    msg =
      quiz.mode !== "srs"
        ? "Séance d’entraînement : ton calendrier de révision n’a pas bougé."
        : r >= 0.9
          ? "Excellent ancrage. Ces mots s’éloignent dans le calendrier."
          : r >= 0.6
            ? "Les mots manqués reviendront demain pour être consolidés."
            : "Les erreurs font partie de la méthode : ces mots reviennent dès demain.";
    if (quiz.mode === "exo" && quiz.exo === "phrase")
      msg = "Phrases justes du premier coup. Les phrases que tu as gardées sont sur la fiche de chaque mot.";
    if (more) again = `<button class="btn" data-act="qmore">Continuer (${more})</button>`;
    else if (quiz.mode === "exo")
      again = `<button class="btn" data-act="exo" data-id="${quiz.exo}">Recommencer</button>`;
  }
  const add = quiz.miss.filter((id) => {
    const s = wordState(id);
    return !s.fav && !s.known && !s.skip;
  });
  $("#qBody").innerHTML =
    `<div class="q-end"><p class="eyebrow">Bilan${quiz.mode === "exo" ? " · " + EXERCISE_NAMES[quiz.exo] : defi ? " · " + CHALLENGES[quiz.mode][0] : ""}</p>${top}<p class="muted">${msg}</p>${quiz.miss.length ? `<h3 class="lbl">À revoir</h3><div class="chips">${quiz.miss.map((id) => `<button class="chip link" data-act="open" data-id="${escapeHTML(id)}">${escapeHTML((wordsById.get(id) || {}).mot)}</button>`).join("")}</div>${add.length ? `<button class="btn" data-act="missfav">${icon("fav")}Ajouter ${add.length > 1 ? `ces ${add.length} mots` : "ce mot"} à apprendre</button>` : ""}` : ""}<div class="btnrow" style="margin-top:8px">${again}<button class="btn primary" data-act="qclose">Terminer</button></div></div>`;
}

/* Clavier ouvert : si le navigateur réduit la zone visible, le quiz s’y ajuste et garde le champ de saisie en vue. */
const visualViewport = window.visualViewport;

/** Clavier ouvert : si le navigateur réduit la zone visible, le quiz s'y ajuste et garde le champ de saisie en vue. */
function fitQuizToKeyboard() {
  const q = $("#quiz");
  if (!q) return;
  const kb =
    !!visualViewport &&
    !q.hidden &&
    Math.abs((visualViewport.scale || 1) - 1) < 0.01 &&
    window.innerHeight - visualViewport.height > 80;
  q.style.top = kb ? visualViewport.offsetTop + "px" : "";
  q.style.height = kb ? visualViewport.height + "px" : "";
  q.style.bottom = kb ? "auto" : "";
  if (kb) {
    const a = document.activeElement;
    if (a && a.closest && a.closest("#qBody")) a.scrollIntoView({ block: "nearest" });
  }
}

export function bindKeyboard() {
  if (visualViewport) {
    visualViewport.addEventListener("resize", fitQuizToKeyboard);
    visualViewport.addEventListener("scroll", fitQuizToKeyboard);
  }
}

export function closeQuiz() {
  stopTimer();
  {
    const it = quiz && quiz.items && quiz.items[quiz.i];
    if (it && it.ctl) it.ctl.abort();
  }
  $("#quiz").hidden = true;
  quiz = null;
  fitQuizToKeyboard();
  updateTopBar();
  if (currentTab === "practice") renderPractice();
  if (currentTab === "profile") renderProfile();
}
