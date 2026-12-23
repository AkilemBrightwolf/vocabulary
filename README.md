# Vocabulaire

Application web pour apprendre des mots français précis et les employer. Elle présente un fil de mots, un mot par écran, puis les fait réviser à intervalles croissants par répétition espacée.

Elle s'utilise sur téléphone et sur ordinateur, s'installe sur l'écran d'accueil et fonctionne hors connexion. C'est un site statique : des fichiers HTML, CSS et JavaScript servis tels quels, sans backend, sans base de données, sans service génératif et sans étape de construction.

## Essayer sur son ordinateur

Il faut [Node.js](https://nodejs.org) 20 ou plus récent. Il n'y a aucune dépendance à installer.

```
npm start      # puis ouvrir http://localhost:8080
npm test       # lance les contrôles
```

Ouvrir `index.html` par un double-clic ne marche pas : le navigateur refuse de charger des modules JavaScript hors d'un serveur.

## Ce que fait l'application

| Onglet | Contenu |
|---|---|
| Mots | Le fil. Quatre gestes par mot : à apprendre, à employer, connu, écarté. |
| Thèmes | Choix des thèmes, recherche locale par mot ou par idée, collections, pièges de sens. |
| Pratique | Révision du jour, huit exercices, deux défis, trois mots à employer chaque semaine. |
| Profil | Objectifs, graphique, réglages, ajout manuel de mots, export, import et synchronisation facultative. |

Les fiches ajoutées sont saisies à la main. L'exercice « Écrire une phrase » compare la production à des phrases modèles, puis laisse l'utilisateur s'auto-évaluer.

La progression reste dans le stockage local du navigateur. Elle peut être exportée dans un fichier JSON. Une synchronisation facultative entre appareils utilise un second dépôt GitHub privé et un jeton personnel ; elle n'est nécessaire ni pour utiliser l'application ni pour la publier.

## Documentation

| Fichier | À lire pour |
|---|---|
| [docs/MISE-EN-LIGNE.md](docs/MISE-EN-LIGNE.md) | Publier sur GitHub Pages, installer sur iPhone, reprendre une progression, synchroniser. |
| [docs/FONCTIONNEL.md](docs/FONCTIONNEL.md) | Connaître les règles de l'application, écran par écran. |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Comprendre le code : modules, circulation des données, choix techniques. |
| [docs/DONNEES.md](docs/DONNEES.md) | Connaître le format des mots et de la progression. |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Savoir pourquoi un choix a été fait et ce qui a été écarté. |
| [docs/EVOLUER.md](docs/EVOLUER.md) | Modifier l'application : recettes, pièges, dépannage, pistes. |

## Crédits

- Polices Cormorant Garamond, Figtree et Gentium Book Plus, sous licence SIL Open Font License (textes dans `fonts/`).
- Le niveau des mots s'appuie, quand la mesure existe, sur la base [Lexique](http://www.lexique.org).

Application à usage personnel, sans licence.
