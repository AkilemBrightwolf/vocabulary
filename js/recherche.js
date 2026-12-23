/**
 * Recherche locale par idée, sans service externe.
 * La requête est découpée, ramenée à des radicaux, puis comparée au mot, à ses synonymes, à sa définition
 * et à son encadré « Emploi ». Le lexique EXPR relie des formulations courantes aux mots plus précis du corpus.
 */
import { allWords, wordsById } from "./etat.js";
import { normalizeText } from "./texte.js";

/* Un mot cherché par son sens : la requête est découpée, ramenée à des radicaux, puis comparée
   au mot, à ses synonymes, à sa définition et à son encadré « Emploi ». Un petit lexique relie
   des formulations courantes de la vie de bureau aux mots plus précis du corpus. */
const STOP_WORDS = new Set(
  "le la les l un une des de du d a au aux et ou en dans par pour sur avec sans sous se s sa son ses leur leurs qui que qu quoi ne n pas plus tres bien quelque chose quelqu on il elle ils elles je j tu nous vous ce c cet cette ces mot mots terme faire fait etre avoir est sont dont y lui me m te t moi toi mon ma mes ton ta tes comme quand si tout tous toute toutes autre autres meme".split(
    " ",
  ),
);

/** Radical approché d'un mot : retire les terminaisons courantes. Volontairement simple. */
const stem = (t) => {
  if (t.length <= 4) return t;
  const s = t.replace(
    /(issements?|ements?|ations?|ateurs?|atrices?|euses?|eurs?|ives?|ifs?|antes?|ants?|ees?|ies?|es|er|ir|re|e|s|x)$/,
    "",
  );
  return s.length >= 4 ? s : t.slice(0, 4);
};

const tokens = (s) =>
  normalizeText(s)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

/** Idée courante : mots plus précis à proposer. Compléter ici quand une recherche naturelle ne donne rien. */
const IDEA_LEXICON = {
  retarder: "différer reporter ajourner temporiser atermoyer surseoir dilatoire",
  reporter: "différer ajourner surseoir atermoyer",
  critiquer: "blâmer reprocher condamner fustiger désapprouver vitupérer",
  refuser: "décliner rejeter récuser débouter",
  valider: "approuver ratifier entériner homologuer acter",
  approuver: "ratifier entériner valider homologuer",
  confirmer: "corroborer étayer attester prouver",
  prouver: "étayer corroborer démontrer justifier attester probant",
  éviter: "éluder esquiver contourner obvier prévenir",
  décider: "trancher arbitrer statuer",
  lancer: "initier engager amorcer",
  améliorer: "perfectionner affiner",
  gérer: "piloter administrer conduire",
  problème: "difficulté obstacle écueil achoppement",
  important: "majeur essentiel structurant déterminant",
  préciser: "détailler circonstancié",
  résumer: "synthèse concis laconique compendieux",
  flatter: "flagorner obséquieux thuriféraire louange",
  mensonge: "controuvé apocryphe fallacieux spécieux",
  faux: "controuvé apocryphe spécieux",
  colère: "courroux irascible fureur vitupérer",
  prudent: "circonspect mesuré réservé",
  peur: "pusillanime pleutre couard lâche",
  gaspillage: "gabegie dispendieux",
  incompétence: "impéritie incurie",
  négligence: "incurie impéritie",
  prolonger: "proroger pérenniser",
  annuler: "abroger infirmer caduc",
  partager: "mutualiser répartir ventiler",
  répartir: "ventiler échelonner",
  calmer: "lénifiant apaiser",
  répéter: "rebattre antienne ressasser réitérer itérer",
  confus: "galimatias abscons sibyllin embrouillé obscur",
  obscur: "abscons sibyllin cryptique",
  bavard: "prolixe logorrhée verbeux faconde",
  vanter: "forfanterie hâbleur jactance fanfaron rodomontade",
  hésiter: "tergiverser atermoyer velléitaire",
  moquer: "persifler brocarder railler",
  crier: "vociférer hurler tempêter",
  naïf: "jobard crédule",
  banal: "prosaïque poncif truisme lapalissade",
  orgueil: "morgue hubris superbe outrecuidant",
  arrogant: "outrecuidant altier morgue",
  courage: "impavide intrépide",
  limiter: "circonscrire restreindre",
  condition: "subordonner préalable assortir",
  délai: "surseoir proroger échelonner",
  vérifier: "contrôler examiner instruire",
  examiner: "instruire compulser",
  désaccord: "dissensus controverse différend",
  dépenses: "dispendieux somptuaire obérer grever",
  dette: "obérer grever",
  argent: "pécuniaire numéraire émoluments",
  rapide: "célérité diligent prestesse",
  lent: "lambiner atermoyer",
  ancien: "suranné caduc obsolescence",
  inutile: "oiseux vain",
  pompeux: "grandiloquent pontifiant emphatique ampoulé",
  sévère: "drastique draconien",
  solide: "probant consistant étayer",
  officiel: "officieux entériner ratifier",
  secret: "subreptice occulte",
  hasard: "sérendipité fortuit",
  soutien: "portage appui",
  prétentieux: "pontifiant sentencieux outrecuidant pédant cuistre fat suffisant",
  hautain: "altier morgue condescendant",
  responsabilité: "redevabilité imputable",
  rendre: "redevabilité",
  compte: "redevabilité",
};

let lexiconIndex = null;
let wordIndex = null;
let wordIndexSize = -1;
function buildLexiconIndex() {
  lexiconIndex = new Map();
  for (const [k, v] of Object.entries(IDEA_LEXICON)) {
    const ks = stem(normalizeText(k)),
      a = lexiconIndex.get(ks) || [];
    tokens(v).forEach((t) => a.push(stem(t)));
    lexiconIndex.set(ks, a);
  }
}

function buildWordIndex() {
  const all = allWords();
  wordIndexSize = all.length;
  wordIndex = all.map((w) => ({
    w,
    f: [
      [tokens(w.mot), 5],
      [w.syn.flatMap(tokens), 3],
      [tokens(w.def), 2],
      [tokens(w.emp || ""), 1],
      [tokens(w.con || ""), 1],
    ],
  }));
}

const tokenMatches = (tk, s) => (s.length <= 3 ? tk === s : tk.startsWith(s));

/** Renvoie au plus 15 mots, les plus proches de la requête d'abord. */
export function ideaSearch(q) {
  if (!lexiconIndex) buildLexiconIndex();
  if (!wordIndex || wordIndexSize !== wordsById.size) buildWordIndex();
  const qt = [...new Set(tokens(q).map(stem))];
  if (!qt.length) return [];
  const nq = normalizeText(q),
    out = [];
  for (const { w, f } of wordIndex) {
    let n = 0,
      sc = 0;
    for (const s of qt) {
      let best = 0;
      for (const [arr, wt] of f) if (wt > best && arr.some((t) => tokenMatches(t, s))) best = wt;
      if (!best) {
        const ex = lexiconIndex.get(s);
        if (ex)
          for (const [arr, wt] of f) {
            const v = wt * 0.6;
            if (v > best && arr.some((t) => ex.some((e) => tokenMatches(t, e)))) best = v;
          }
      }
      if (best) {
        n++;
        sc += best;
      }
    }
    const nm = normalizeText(w.mot),
      direct = nm === nq ? 3 : nm.startsWith(nq) ? 2 : nm.includes(nq) && nq.length >= 3 ? 1 : 0;
    if (n || direct) out.push({ w, n: n + (direct ? qt.length : 0), sc: sc + direct * 20 });
  }
  out.sort((a, b) => b.n - a.n || b.sc - a.sc);
  const top = out.length ? out[0].n : 0,
    full = out.filter((r) => r.n >= top);
  const res = full.length >= 3 || top < 2 ? full : out.filter((r) => r.n >= top - 1);
  return res.slice(0, 15).map((r) => r.w);
}
