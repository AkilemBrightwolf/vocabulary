# Mettre en ligne et utiliser

## 1. Publier sur GitHub Pages

GitHub Pages est l'hébergement de sites statiques de GitHub. Avec un compte gratuit, il exige un dépôt public pour ce type de site.

1. Créer un dépôt public sur [github.com/new](https://github.com/new), par exemple `vocabulaire`.
2. Dans le dépôt, choisir **Add file**, puis **Upload files**, et y glisser le contenu du dossier `vocabulaire-v1`, et non le dossier lui-même : `index.html` doit se trouver à la racine. Valider par **Commit changes**.
3. Vérifier que les éléments dont le nom commence par un point ont bien été envoyés : `.nojekyll`, `.gitignore`, `.github`. Le site marche sans eux, mais `.github` lance les tests à chaque modification.
4. Ouvrir **Settings**, puis **Pages**. Choisir **Deploy from a branch**, la branche `main`, le dossier `/ (root)`, puis **Save**.
5. Après une à deux minutes, le site est à l'adresse `https://<compte>.github.io/vocabulaire/`.

Chaque modification envoyée sur `main` est ensuite publiée automatiquement.

### Ce qui devient public

Le code et les fiches de `data/mots.json`. Rien d'autre : la progression, les mots ajoutés et le jeton GitHub restent dans le navigateur de chaque utilisateur.

Ne jamais déposer dans ce dépôt un fichier de sauvegarde (`mots-rares-….json` ou `progression….json`). `.gitignore` les bloque avec l'outil Git, mais pas lors d'un envoi par la page web.

## 2. Installer sur iPhone

Dans Safari, ouvrir l'adresse du site, toucher **Partager**, puis **Sur l'écran d'accueil**.

L'application installée et l'onglet Safari ont chacun leur propre stockage. Il faut donc installer d'abord, puis importer ou synchroniser depuis l'icône. Sur Windows, Chrome et Edge proposent d'installer l'application depuis la barre d'adresse. C'est facultatif.

## 3. Reprendre une progression existante

1. À l'accueil, toucher **J'ai déjà une progression à reprendre**, ou aller dans **Profil**, section Sauvegarde.
2. Toucher **Importer** et choisir le fichier JSON exporté.
3. Confirmer par **Remplacer**.

L'import remplace toute la progression présente. Les anciens exports se relisent ; les métadonnées de génération devenues sans objet sont abandonnées, tandis que les fiches, les phrases et la vérification manuelle sont conservées.

## 4. Synchroniser plusieurs appareils

La progression est écrite dans un second dépôt, privé, distinct de celui du site.

1. Créer un dépôt privé, par exemple `vocabulaire-donnees`. Il peut rester vide.
2. Créer un jeton d'accès sur [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new) :
   - **Repository access** : *Only select repositories*, puis ce seul dépôt ;
   - **Permissions**, *Repository permissions* : **Contents** en *Read and write* ;
   - **Expiration** : une date qu'on note, car il faudra alors refaire un jeton.
3. Dans l'application, **Profil**, **Synchroniser mes appareils** : saisir `compte/vocabulaire-donnees` et le jeton.
4. Répéter l'étape 3 sur chaque appareil, avec le même jeton.

Commencer par l'appareil qui contient la progression. L'application refuse un dépôt public.

L'envoi part huit secondes après le dernier geste et quand on quitte l'application. L'historique du fichier `progression.json` sur GitHub sert de sauvegarde : pour revenir en arrière, télécharger une ancienne version et l'importer.

## Sécurité

Le jeton GitHub est gardé en clair dans le stockage du navigateur, faute de serveur pour le protéger. Toutes les pages publiées sous `<compte>.github.io` partagent ce stockage. Ne pas y publier de code auquel on ne fait pas confiance et ne pas saisir le jeton sur un ordinateur partagé. En cas de perte d'un appareil, révoquer le jeton sur GitHub. Sa limitation à un seul dépôt borne les dégâts possibles.
