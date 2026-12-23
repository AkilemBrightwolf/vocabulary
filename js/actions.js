/**
 * Table des actions et écoute des événements.
 * Au clic, un élément qui porte l'attribut data-act déclenche l'action du même nom, avec son data-id : pour ajouter un bouton,
 * écrire son HTML avec data-act, puis ajouter une ligne ici.
 */
import { GOALS } from "./accueil.js";
import { openSynonymSheet, renderAdd, saveNewWord, setAddForm } from "./ajout.js";
import { weeklyNew } from "./compteurs.js";
import { renderSyncSheet, submitSync } from "./connexions.js";
import { TRAP_TYPES } from "./constantes.js";
import { longDate } from "./dates.js";
import { $, speak, toast } from "./dom.js";
import {
  findWord,
  mySentences,
  reindexWords,
  saveLocal,
  stampSetting,
  state,
  touchWordState,
  wordState,
  wordsById,
} from "./etat.js";
import { backSheet, closeSheet, openSheet, paintSheet, sheetStack } from "./feuille.js";
import {
  deleteArmed,
  renderDetail,
  sentenceDeleteArmed,
  setDeleteArmed,
  setSentenceDeleteArmed,
  synonymSelection,
} from "./fiche.js";
import { buildQueue, feedDirty, renderFeed, setFeedDirty, setUserTapped } from "./fil.js";
import { SETTING_KEYS } from "./fusion.js";
import { markUsed, swapUsedWord, toggleFav, toggleKnown, toggleSkip, toggleUse } from "./marquage.js";
import { applyMist, rebuildAll, refreshView, showTab, updateTopBar } from "./navigation.js";
import { keepPhrase, modelPhrase, ratePhrase, rewritePhrase, writeSentenceFor } from "./phrase.js";
import { POOL_KEY, renderPractice, setPool } from "./pratique.js";
import { exportData, pendingImport, renderProfile, setPendingImport, setResetArmed } from "./profil.js";
import {
  answerQuestion,
  closeQuiz,
  quiz,
  rateFlashcard,
  renderQuestion,
  showResults,
  startChallenge,
  startExercise,
  startReview,
} from "./quiz.js";
import { commit, disconnectRemote, refreshRemote, replaceState, syncNow } from "./synchro.js";
import { sameWord } from "./texte.js";
import { renderCollection, renderSearch, renderThemes, renderTrapList } from "./themes.js";

const ACTIONS = {
  say: (id) => {
    const w = wordsById.get(id);
    if (w) speak(w.mot);
  },
  open: (id) => {
    if (wordsById.has(id)) openSheet((el) => renderDetail(el, id));
  },
  use: (id) => toggleUse(id),
  fav: (id) => toggleFav(id),
  known: (id) => toggleKnown(id),
  skip: (id) => toggleSkip(id),
  used: (id) => markUsed(id),
  swap: (id) => swapUsedWord(id),
  go: (id) => {
    if (sheetStack.length && !sheetStack[0].opts.locked) closeSheet();
    showTab(id);
  },
  goalinfo: () =>
    toast(
      `Depuis lundi : ${weeklyNew()} mots ajoutés à apprendre sur ${state.settings.goalNew}. Le compteur repart à zéro chaque lundi.`,
    ),
  mix: (k) => {
    const m = state.settings.mix;
    state.settings.mix = m.includes(k) ? m.filter((x) => x !== k) : [...m, k];
    stampSetting("mix");
    setFeedDirty(true);
    commit();
    renderThemes();
    updateTopBar();
  },
  mixall: () => {
    state.settings.mix = [];
    stampSetting("mix");
    setFeedDirty(true);
    commit();
    renderThemes();
    updateTopBar();
  },
  coll: (k) => openSheet((el) => renderCollection(el, k)),
  trap: (k) => {
    if (TRAP_TYPES[k]) openSheet((el) => renderTrapList(el, k));
  },
  setlv: (l) => {
    l = +l;
    let lv = state.settings.levels;
    if (lv.includes(l)) {
      if (lv.length === 1) {
        toast("Garde au moins un niveau");
        return;
      }
      lv = lv.filter((x) => x !== l);
    } else lv = [...lv, l].sort();
    state.settings.levels = lv;
    stampSetting("levels");
    setFeedDirty(true);
    commit();
    refreshView();
  },
  setgoal: (v) => {
    const [k, n] = v.split(":");
    if (!GOALS[k]) return;
    state.settings[GOALS[k][0]] = +n;
    stampSetting(GOALS[k][0]);
    commit();
    refreshView();
  },
  onbdone: () => {
    state.onboarded = true;
    commit();
    closeSheet();
    if (feedDirty) {
      setFeedDirty(false);
      buildQueue();
      renderFeed();
    }
    toast("Fais défiler vers le haut pour découvrir les mots");
  },
  review: () => startReview(),
  pool: (k) => {
    setPool(k);
    try {
      localStorage.setItem(POOL_KEY, k);
    } catch (e) {}
    renderPractice();
  },
  exo: (t) => startExercise(t),
  defi: (k) => startChallenge(k),
  pmodel: () => modelPhrase(),
  prate: (v) => ratePhrase(v === "1"),
  pkeep: () => keepPhrase(),
  prew: () => rewritePhrase(),
  writeone: (id) => writeSentenceFor(id),
  pskip: () => {
    if (!quiz) return;
    quiz.i++;
    if (quiz.i >= quiz.items.length) showResults();
    else renderQuestion();
  },
  delmy: (k) => {
    if (sentenceDeleteArmed !== k) {
      setSentenceDeleteArmed(k);
      paintSheet(true);
      return;
    }
    setSentenceDeleteArmed(null);
    const j = k.lastIndexOf("|"),
      id = k.slice(0, j),
      i = +k.slice(j + 1),
      m = mySentences(id).slice();
    if (i >= 0 && i < m.length) {
      m.splice(i, 1);
      const s = touchWordState(id);
      if (m.length) s.my = m;
      else delete s.my;
      commit();
      toast("Phrase supprimée");
    }
    paintSheet(true);
  },
  qsug: (v) => {
    const q = $("#q");
    q.value = v;
    renderSearch();
  },
  flip: () => {
    if (quiz && quiz.items[quiz.i]) {
      quiz.items[quiz.i].flip = true;
      renderQuestion();
    }
  },
  frate: (v) => rateFlashcard(v === "1"),
  missfav: () => {
    if (!quiz) return;
    const a = quiz.miss.filter((id) => {
      const s = wordState(id);
      return !s.fav && !s.known && !s.skip;
    });
    a.forEach((id) => toggleFav(id));
    if (a.length)
      toast(a.length > 1 ? `${a.length} mots ajoutés à tes mots à apprendre` : "Ajouté à tes mots à apprendre");
    const b = $('[data-act="missfav"]');
    if (b) b.remove();
  },
  qpick: (id) => {
    if (quiz) answerQuestion(id === quiz.items[quiz.i].id, id);
  },
  qskip: () => answerQuestion(false, null),
  qnext: () => {
    if (!quiz) return;
    if (quiz.over) {
      showResults();
      return;
    }
    quiz.i++;
    if (quiz.i >= quiz.items.length) showResults();
    else renderQuestion();
  },
  qmore: () => startReview(),
  qclose: () => closeQuiz(),
  addword: () => {
    setAddForm(null);
    openSheet(renderAdd);
  },
  synpick: (x) => {
    if (synonymSelection.set.has(x)) synonymSelection.set.delete(x);
    else synonymSelection.set.add(x);
    paintSheet(true);
  },
  synall: () => {
    const w = wordsById.get(synonymSelection.id);
    if (!w) return;
    w.syn.forEach((x) => {
      const e = findWord(x);
      if (!e || e.id === w.id) synonymSelection.set.add(x);
    });
    paintSheet(true);
  },
  synadd: () => {
    const w = wordsById.get(synonymSelection.id);
    if (w) openSynonymSheet(w);
  },
  exp: () => exportData(),
  impyes: () => {
    const d = pendingImport;
    setPendingImport(null);
    if (d) {
      const now = Date.now(),
        x = JSON.parse(JSON.stringify(d));
      for (const k in x.w || {}) x.w[k].t = now + 1;
      x.onboarded = true;
      x.settings.at = { ...x.settings.at };
      for (const k of SETTING_KEYS) x.settings.at[k] = now + 1;
      replaceState({ ...x, resetAt: now, updatedAt: now + 1 });
      commit();
      toast("Progression importée");
    }
    renderProfile();
  },
  impno: () => {
    setPendingImport(null);
    renderProfile();
  },
  reset: () => {
    setResetArmed(true);
    renderProfile();
  },
  resetno: () => {
    setResetArmed(false);
    renderProfile();
  },
  resetyes: () => {
    setResetArmed(false);
    state.w = {};
    state.days = {};
    state.useWk = null;
    state.resetAt = Date.now();
    commit();
    rebuildAll();
    toast("Progression réinitialisée");
  },
  delcustom: (id) => {
    if (deleteArmed !== id) {
      setDeleteArmed(id);
      paintSheet(true);
      return;
    }
    setDeleteArmed(null);
    state.custom = state.custom.filter((c) => c.id !== id);
    delete state.w[id];
    state.gone[id] = Date.now();
    commit();
    reindexWords();
    setFeedDirty(true);
    backSheet();
    if (!sheetStack.length) closeSheet();
    refreshView();
    toast("Mot supprimé");
  },
  vrfok: (id) => {
    const c = state.custom.find((x) => x.id === id);
    if (!c) return;
    c.vrf = "comparée aux dictionnaires " + longDate(Date.now());
    c.t = Date.now();
    commit();
    reindexWords();
    refreshView();
  },
  opensync: () => openSheet(renderSyncSheet),
  syncoff: () => {
    disconnectRemote();
    paintSheet(true);
    refreshView();
  },
  onbrestore: () => {
    state.onboarded = true;
    saveLocal();
    closeSheet();
    showTab("profile");
    $("#sauvegarde").scrollIntoView();
  },
  sheetclose: () => closeSheet(),
  sheetback: () => backSheet(),
  backdrop: () => {
    const t = sheetStack[sheetStack.length - 1];
    if (t && !t.opts.locked) closeSheet();
  },
};

export function bindEvents() {
  document.addEventListener(
    "pointerdown",
    () => {
      setUserTapped(true);
    },
    { once: true, capture: true },
  );
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const f = ACTIONS[b.dataset.act];
    if (f) {
      e.preventDefault();
      f(b.dataset.id, b);
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id === "qForm") {
      e.preventDefault();
      if (!quiz) return;
      const v = ($("#qInput").value || "").trim();
      if (!v) return;
      const w = wordsById.get(quiz.items[quiz.i].id);
      answerQuestion(sameWord(v, w.mot), null, v);
    }
    if (e.target.id === "addForm") {
      e.preventDefault();
      saveNewWord();
    }
    if (e.target.id === "syncForm") {
      e.preventDefault();
      submitSync(e.target);
    }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "setSpeak") {
      state.settings.autoSpeak = t.checked;
      stampSetting("autoSpeak");
      commit();
    }
    if (t.id === "setMist") {
      state.settings.mist = t.checked;
      stampSetting("mist");
      applyMist();
      commit();
    }
    if (t.id === "impFile" && t.files && t.files[0]) {
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result);
          if (!d || typeof d !== "object" || !d.w || !d.settings) throw 0;
          setPendingImport(d);
          renderProfile();
        } catch (err) {
          toast("Ce fichier n’est pas une sauvegarde de l’appli Vocabulaire");
        }
      };
      r.readAsText(t.files[0]);
    }
  });
  $("#q").addEventListener("input", renderSearch);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (sheetStack.length) {
        const t = sheetStack[sheetStack.length - 1];
        if (!t.opts.locked) closeSheet();
      } else if (quiz) closeQuiz();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") syncNow();
    else refreshRemote();
  });
  window.addEventListener("pagehide", () => {
    saveLocal();
    syncNow();
  });
  window.addEventListener("online", () => syncNow());
}
