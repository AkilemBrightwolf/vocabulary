/**
 * Feuille : le panneau qui monte du bas de l'écran. Les feuilles s'empilent (une fiche ouverte depuis une liste).
 */
import { $ } from "./dom.js";
import { setDeleteArmed, setSentenceDeleteArmed, synonymSelection } from "./fiche.js";
import { buildQueue, feedDirty, renderFeed, setFeedDirty } from "./fil.js";
import { icon } from "./icones.js";
import { currentTab } from "./navigation.js";

export const sheetStack = [];

/** Ouvre une feuille. render(el) dessine son contenu et sera rappelée à chaque rafraîchissement ; locked empêche de la fermer. */
export function openSheet(fn, opts = {}) {
  sheetStack.push({ fn, opts });
  paintSheet(false);
}

/** Redessine la feuille du dessus ; keep conserve la position de défilement. */
export function paintSheet(keep) {
  const wrap = $("#sheetWrap"),
    sh = $("#sheet"),
    top = sheetStack[sheetStack.length - 1];
  if (!top) {
    wrap.hidden = true;
    return;
  }
  const y = sh.scrollTop;
  wrap.hidden = false;
  $("#sheetHead").innerHTML =
    `<span class="grab"></span>${sheetStack.length > 1 ? `<button class="round sm" data-act="sheetback" aria-label="Retour">${icon("back")}</button>` : "<span></span>"}${top.opts.locked ? "" : `<button class="round sm" data-act="sheetclose" aria-label="Fermer">${icon("x")}</button>`}`;
  top.fn($("#sheetBody"));
  sh.scrollTop = keep ? y : 0;
}

export function closeSheet() {
  sheetStack.length = 0;
  setDeleteArmed(null);
  setSentenceDeleteArmed(null);
  synonymSelection.set.clear();
  paintSheet(false);
  if (feedDirty && currentTab === "feed") {
    setFeedDirty(false);
    buildQueue();
    renderFeed();
  }
}

export function backSheet() {
  sheetStack.pop();
  paintSheet(false);
}
