/** Feuille de connexion facultative à un dépôt GitHub privé pour la synchronisation. */
import { $, toast } from "./dom.js";
import { closeSheet } from "./feuille.js";
import { parseRepo } from "./github.js";
import { refreshView } from "./navigation.js";
import { connectRemote, remoteRepo, syncText } from "./synchro.js";
import { escapeHTML } from "./texte.js";

export function renderSyncSheet(el) {
  const repo = remoteRepo();
  el.innerHTML = `<h2 class="sheet-title">Synchroniser</h2>
  <p class="muted" style="margin:4px 0 14px">La progression est enregistrée dans un dépôt GitHub privé, à toi. Fais ce réglage une fois sur chaque appareil.</p>
  ${
    repo
      ? `<p class="note" data-sync>${escapeHTML(syncText())}</p><p>Dépôt : <b>${escapeHTML(repo)}</b></p><button class="btn danger wide" data-act="syncoff">Arrêter sur cet appareil</button><p class="note" style="margin-top:10px">La progression reste sur l’appareil et dans le dépôt.</p>`
      : `<form class="form" id="syncForm">
    <label for="s-repo">Dépôt privé<input id="s-repo" required autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="compte/vocabulaire-donnees"></label>
    <label for="s-token">Jeton d’accès GitHub<input id="s-token" type="password" required autocomplete="off" placeholder="github_pat_…"></label>
    <p class="form-msg" id="syncMsg" role="status"></p>
    <button class="btn primary wide" type="submit">Connecter</button>
  </form>
  <p class="note" style="margin-top:12px">Le jeton reste sur cet appareil. Crée-le limité à ce seul dépôt, avec le droit « Contents : Read and write ». <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Créer un jeton</a></p>`
  }`;
}

async function submitConnection(form, msgId, busy, run, done) {
  const btn = $('button[type="submit"]', form),
    msg = $("#" + msgId);
  btn.disabled = true;
  msg.textContent = busy;
  try {
    await run();
    closeSheet();
    refreshView();
    toast(done);
  } catch (e) {
    msg.textContent = (e && e.message) || "La connexion a échoué.";
    btn.disabled = false;
  }
}

export function submitSync(form) {
  const repo = parseRepo($("#s-repo").value),
    token = $("#s-token").value.trim();
  if (!repo) {
    $("#syncMsg").textContent = "Écris le dépôt sous la forme compte/depot.";
    return;
  }
  return submitConnection(
    form,
    "syncMsg",
    "Connexion à GitHub…",
    () => connectRemote({ repo, token }),
    "Synchronisation activée",
  );
}
