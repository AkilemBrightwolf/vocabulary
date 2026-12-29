# Format des données

## La bibliothèque : `data/mots.json`

Une liste de fiches. Un champ facultatif vide est simplement absent.

| Champ | Obligatoire | Contenu |
|---|---|---|
| `mot` | oui | Forme de référence : infinitif, masculin singulier. Sert d'identifiant. |
| `api` | oui | Prononciation en alphabet phonétique, entre barres obliques. |
| `nature` | oui | `adj.`, `n.m.`, `n.f.`, `n.`, `v.`, `adv.`, `loc.`… Le début compte : il sert à choisir des leurres de même nature. |
| `niveau` | oui | 2 intermédiaire, 3 avancé, 4 expert, 5 rare. |
| `theme` | oui | Clé d'un thème de `THEMES` (`js/constantes.js`). |
| `definition` | oui | Sens séparés par un point-virgule, le plus courant d'abord. |
| `exemple` | oui | Phrase qui contient le mot : elle sert aussi aux phrases à trous. |
| `exemplePro` | non | Phrase en situation professionnelle. Sa présence active les situations de l'exercice « Écrire une phrase ». |
| `autreExemple` | non | Autre phrase. |
| `synonymes` | non | Liste, du plus proche au plus lointain. |
| `origine` | non | Étymologie brève. |
| `emploi` | non | Constructions et nuances. |
| `pieges` | non | Liste de clés de `TRAP_TYPES` : `par`, `hom`, `dbl`, `ang`, `prem`, `clas`, `contre`, `crit`. |
| `explicationPiege` | non | Texte de l'encadré « Le piège ». |
| `concept` | non | Explication longue, paragraphes séparés par `\n`. |
| `exemplesConcept` | non | Liste d'exemples supplémentaires. |
| `id` | non | Identifiant, s'il doit différer de `mot`. |

Renommer un mot lui fait perdre sa progression, puisque le mot est l'identifiant. Pour corriger une orthographe, garder l'ancienne forme dans `id` : `{ "id": "ancienne forme", "mot": "nouvelle forme", … }`.

`js/mots.js` traduit ces champs en noms courts (`def`, `ex`, `syn`, `cat`…), utilisés dans tout le code et dans les mots ajoutés.

## La progression

C'est le contenu de l'export, du fichier `progression.json` et de l'objet `state`. Les instants sont en millisecondes, les jours au format `AAAA-MM-JJ`, en heure locale.

```
{
  "v": 2,
  "updatedAt": 0,
  "onboarded": true,
  "seed": 123456,
  "settings": {
    "levels": [3, 4],
    "mix": [],
    "goalNew": 10,
    "goalDays": 5,
    "autoSpeak": false,
    "mist": true,
    "at": { "levels": 0 }
  },
  "w": { "<id du mot>": suivi },
  "custom": [ mot ajouté ],
  "days": { "2026-12-01": { "seen", "fav", "rev", "ok", "ses", "used" } },
  "useWk": { "wk": "<lundi>", "ids": [], "done": [] },
  "best": { "chrono": 0, "survie": 0 },
  "gone": { "<id>": instant },
  "resetAt": 0
}
```

Une progression venue de l'artefact contient aussi `appVer` et `lastBackup`. Ils ne servent plus et sont conservés sans effet.

### Suivi d'un mot (`w`)

| Champ | Sens |
|---|---|
| `t` | instant de la dernière modification, utilisé par la fusion |
| `seen` | première fois vu dans le fil |
| `fav`, `use`, `known`, `skip` | instant du geste : à apprendre, à employer, connu, écarté |
| `box`, `due` | boîte de révision (0 à 6) et prochaine échéance |
| `ok`, `ko`, `last` | bonnes réponses, erreurs, dernière réponse |
| `learned` | instant où le mot a été appris en révision |
| `used`, `usedAt` | nombre d'emplois déclarés, dernier emploi |
| `my` | phrases gardées : `[{ "s": texte, "t": instant }]` |

### Mot ajouté (`custom`)

Les champs courts d'une fiche (`mot`, `api`, `nat`, `def`, `ex`, `pro`, `ex2`, `syn`, `ori`, `emp`, `note`, `con`, `exs`), plus :

| Champ | Sens |
|---|---|
| `id` | identifiant commençant par `c` |
| `t` | instant de la dernière modification |
| `vrf` | mention de vérification manuelle ; absente tant que la fiche n'est pas vérifiée |

Les anciens champs `src` et `doute`, liés à la génération automatique, sont supprimés lors de la normalisation d'un export. Les autres champs sont conservés.

## Changer le format

Convertir les anciennes données dans `normalizeState()` (`js/etat.js`), par où passe toute progression lue. Ne pas supprimer un champ que d'anciens exports contiennent sans prévoir sa conversion.
