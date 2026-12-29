# Maintenir et faire évoluer

Après chaque modification : `npm test`, puis un essai avec `npm start`, sur écran large et en mode téléphone des outils du navigateur.

## Recettes

**Ajouter ou corriger un mot.** Modifier `data/mots.json` (format dans [DONNEES.md](DONNEES.md)). Les tests signalent un champ manquant, un thème inconnu ou un doublon. Vérifier le sens dans un dictionnaire et le reformuler : ne pas recopier une définition, ces textes sont protégés.

**Ajouter un thème.** Ajouter une ligne à `THEMES` (`js/constantes.js`), puis utiliser sa clé dans les fiches.

**Changer les intervalles de révision.** Modifier `INTERVALS` et `BOX_LABELS` ensemble (`js/constantes.js`). Le nombre de boîtes (six) est aussi écrit dans `gradeWord`, `renderPractice` et `srsHTML`, et les durées sont citées dans les textes de l'accueil et de la pratique.

**Changer les couleurs ou les polices.** Modifier les variables en tête de `css/style.css`, pour le thème clair puis pour le thème sombre. Le paysage reprend ces couleurs.

**Ajouter un bouton.** Écrire son HTML avec `data-act="monaction"`, puis ajouter `monaction` à la table `ACTIONS` (`js/actions.js`).

**Ajouter un réglage.** L'ajouter à `defaultState` (`etat.js`), à `SETTING_KEYS` (`fusion.js`) pour qu'il se synchronise, et à `renderProfile` (`profil.js`). Appeler `stampSetting()` quand l'utilisateur le change.

**Ajouter un exercice.** L'ajouter à `EXERCISES` et à la grille de `renderPractice` (`pratique.js`), dire quels mots il accepte dans `exerciseFits` (`questions.js`), puis dessiner la question dans `renderQuestion` (`quiz.js`).

**Ajouter un fichier.** Le déclarer dans la liste `FILES` de `sw.js`. Les tests le rappellent.

**Améliorer la recherche par idée.** Compléter `IDEA_LEXICON` (`js/recherche.js`). Elle reste locale et déterministe.

**Ajouter un service distant.** Ce n'est pas un réglage anodin : il faut modifier la Content-Security-Policy, documenter les données envoyées et ajouter un contrôle explicite. La V1 est conçue pour fonctionner sans service génératif.

## Dépannage

| Symptôme | Cause probable et remède |
|---|---|
| Page vide, aucun mot | Ouverture par double-clic : utiliser `npm start`. En ligne : la console du navigateur (F12) dit quel fichier manque. |
| « La bibliothèque de mots n'a pas pu être chargée » | `data/mots.json` est mal formé, souvent une virgule en trop. `npm test` le confirme. |
| La mise à jour n'apparaît pas | Vérifier l'onglet **Actions** du dépôt, puis fermer et rouvrir l'application. |
| « GitHub refuse ce jeton » | Jeton expiré : en créer un autre, puis **Arrêter sur cet appareil** et reconnecter. |
| « Le fichier progression.json du dépôt est illisible » | Restaurer une version antérieure depuis son historique sur GitHub. |
| Progression absente sur iPhone | L'onglet Safari et l'application installée ont des stockages séparés. Importer ou synchroniser depuis l'icône. |
| Pas de son | Mode silencieux du téléphone, ou aucune voix française installée. |

## Limites connues

Les anomalies, c'est-à-dire les écarts entre la règle et le code, se notent dans [FONCTIONNEL.md](FONCTIONNEL.md#anomalies-connues).

- La fusion compare des horloges : un appareil mal réglé peut faire gagner une modification plus ancienne.
- Deux appareils qui révisent le même jour hors connexion : les compteurs du jour prennent le maximum, pas la somme.
- L'accord accepté dans « Écrire le mot » suit des règles générales, sans dictionnaire de formes : une forme irrégulière peut être refusée.
- On ne peut pas modifier la fiche d'un mot ajouté, seulement la supprimer et la recréer.
- L'auto-évaluation d'une phrase ne vérifie pas automatiquement le sens, la grammaire ou le registre.

## Pistes

- **Mots voisins** : la tuile « Bientôt » de l'onglet Pratique attend un exercice qui ferait distinguer des mots proches (arbitrer, trancher, statuer).
- **Modifier un mot ajouté** : le formulaire existe dans `ajout.js`, il manque l'ouverture sur une fiche existante.
