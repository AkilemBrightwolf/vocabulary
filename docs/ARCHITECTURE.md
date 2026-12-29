# Architecture

## Vue d'ensemble

```
index.html            squelette : quatre onglets, quiz, feuille, message bref
css/style.css         mise en forme ; couleurs et polices en tête de fichier
css/polices.css       déclaration des polices de fonts/
data/mots.json        la bibliothèque de mots (format : DONNEES.md)
js/                   le code, un module par sujet
sw.js                 service worker : fonctionnement hors connexion
manifest.webmanifest  nom et icônes de l'application installée
outils/serveur.js     serveur local pour le développement
tests/                contrôles automatiques
```

Il n'y a ni bibliothèque externe ni étape de construction : le navigateur charge les modules JavaScript natifs (`import` / `export`). Un fichier modifié est un fichier publié.

## Les modules

| Rôle | Modules |
|---|---|
| Démarrage et événements | `main`, `actions`, `navigation` |
| Données | `mots` (bibliothèque), `etat` (progression), `fusion`, `synchro`, `github`, `compteurs` |
| Réglages de fond | `constantes` |
| Onglets | `fil` et `marquage` (Mots), `themes` et `recherche` (Thèmes), `pratique` (Pratique), `profil` (Profil) |
| Écrans superposés | `feuille` (mécanisme), `fiche`, `ajout`, `connexions`, `accueil` |
| Quiz | `quiz` (déroulé), `questions` (fabrication), `phrase` (écrire une phrase) |
| Outils | `texte`, `dates`, `hasard`, `dom`, `icones`, `filtres`, `paysage` |

Chaque fichier commence par un commentaire qui dit son rôle.

## Comment circule une action

1. Un bouton porte `data-act="fav"` et `data-id="abscons"`.
2. Un seul écouteur de clic, dans `actions.js`, appelle `ACTIONS.fav("abscons")`.
3. L'action modifie `state`, puis appelle `commit()`.
4. `commit()` enregistre sur l'appareil et programme la synchronisation si elle est configurée.
5. L'action redessine ce qui a changé : `refreshWordButtons()` pour un mot, `refreshView()` pour l'écran entier.

L'affichage est produit par des fonctions qui renvoient du HTML sous forme de texte. Toute valeur qui vient des données ou de l'utilisateur passe par `escapeHTML()`. C'est la seule protection contre l'injection de code : ne pas l'oublier dans un nouvel écran.

## La progression

L'objet `state` (`etat.js`) contient toute la progression. Il est enregistré en entier dans le `localStorage` du navigateur, sous la clé `mots-rares.v1`.

| Clé du `localStorage` | Contenu |
|---|---|
| `mots-rares.v1` | la progression |
| `mots-rares.pool` | dernière liste choisie dans Pratique |
| `vocabulaire.github` | dépôt et jeton de synchronisation |

La dernière clé n'est ni exportée ni synchronisée. Les exports JSON contiennent la progression et les fiches ajoutées, jamais le jeton.

### Synchronisation

`syncNow()` lit `progression.json` dans le dépôt privé, le fusionne avec la version locale, puis réécrit le résultat s'il a changé. GitHub refuse une écriture faite à partir d'une version périmée : l'application relit, refusionne et recommence.

La fusion (`fusion.js`) prend, élément par élément, la modification la plus récente. Elle repose sur les horodatages : modifier un mot sans passer par `touchWordState()`, ou un réglage sans `stampSetting()`, expose à perdre la modification au profit d'un autre appareil. Elle suppose aussi que les horloges des appareils sont à l'heure.

### Révision

La méthode est celle des boîtes de Leitner : une bonne réponse fait passer le mot à la boîte suivante, une erreur le ramène à la première. Les intervalles sont dans `INTERVALS` (1, 3, 7, 16, 35 et 90 jours). Un mot réussi à la révision à 90 jours est « appris » et rejoint les mots connus. Les exercices et les défis ne déplacent pas les mots dans ce calendrier.

## Hors connexion et réseau

`sw.js` sert la version du réseau quand elle est disponible et la copie locale sinon. Il n'y a pas de numéro de version à changer. En revanche, un fichier ajouté au site doit être ajouté à la liste `FILES`.

Hors synchronisation GitHub facultative, l'application ne contacte aucun service externe. Le chargement de `data/mots.json`, la recherche par idée, les exercices, l'ajout manuel et l'auto-évaluation sont locaux. La règle Content-Security-Policy de `index.html` n'autorise comme destination distante que `https://api.github.com`.

## Origine du projet

L'application vient d'un artefact écrit en un seul fichier. La reprise a séparé les modules, déplacé la progression vers le stockage local, ajouté les exports JSON et l'installation hors connexion, puis retiré toute génération automatique de contenu. Les fiches ajoutées sont désormais saisies et vérifiées manuellement.
