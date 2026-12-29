# Décisions

Ce document garde la raison des choix, pour qu'un repreneur sache ce qu'il peut défaire et ce qu'il casserait en le faisant.

Le statut dit ce que vaut chaque raison :

- **Connue** : raison établie, soit au moment de la reprise en site GitHub (décembre 2026), soit par une décision explicite du propriétaire.
- **Déduite** : le choix vient de l'artefact d'origine, aucune trace de sa raison n'a été retrouvée. L'explication est une lecture du code, à prendre comme une hypothèse.

## Hébergement et données

| Choix | Raison | Écarté | Statut |
|---|---|---|---|
| Site statique, sans bibliothèque ni étape de construction | L'application doit tenir sur une page GitHub et pouvoir être reprise par quelqu'un d'autre. | Un framework et son outil de construction | Connue |
| Aucun backend ni service génératif | Le propriétaire veut une application déterministe, sans clé de service génératif ni consommation de crédits. | Génération de fiches ou correction automatique | Connue |
| Progression enregistrée sur l'appareil | GitHub Pages ne sert que des fichiers. L'application marche ainsi sans compte et hors connexion. | Un serveur et une base | Connue |
| Exports JSON manuels | Ils permettent une sauvegarde et une reprise sans exposer la progression dans le dépôt public. | Sauvegarde automatique sur un service tiers | Connue |
| Synchronisation facultative par un second dépôt GitHub privé | L'enregistrement local sépare le téléphone et l'ordinateur. Un dépôt privé est gratuit, et son historique sert de sauvegarde. | Un dépôt public ou aucun moyen de reprise entre appareils | Connue |
| Refus de synchroniser vers un dépôt public | La progression est une donnée personnelle. | Un simple avertissement | Connue |
| Attente de 8 secondes avant l'envoi | Chaque envoi crée une entrée dans l'historique du dépôt. L'attente regroupe les gestes rapprochés. | Un envoi à chaque geste | Connue |
| Fusion mot par mot, la modification la plus récente l'emporte | Aucune version ne doit en écraser une autre quand deux appareils ont avancé chacun de leur côté. | Le dernier appareil enregistré remplace tout | Connue |
| Date enregistrée pour chaque réglage | Un appareil où rien n'a été choisi ne doit pas écraser un réglage choisi ailleurs. | Une date unique pour l'ensemble | Connue |
| Même format de progression que l'artefact | Les anciens exports restent importables. | Un format neuf, avec une conversion | Connue |
| Bibliothèque dans `data/mots.json`, avec des champs nommés | On corrige une fiche sans toucher au code. | Garder les mots dans le code | Connue |

## Saisie et évaluation

| Choix | Raison | Écarté | Statut |
|---|---|---|---|
| Fiches ajoutées saisies à la main | Le propriétaire relit et maîtrise chaque contenu ; aucune clé n'est nécessaire. | Génération automatique, même facultative | Connue |
| Synonymes saisis un par un | Le parcours manuel existant est conservé sans service distant. | Génération groupée des fiches | Connue |
| Phrases comparées à des modèles puis auto-évaluées | L'exercice reste utilisable hors connexion et ne prétend pas corriger automatiquement la langue. | Correction automatique | Connue |
| Bouton « J'ai vérifié cette fiche » | La vérification repose sur la comparaison aux dictionnaires par l'utilisateur. | Une mention automatique de fiabilité | Connue |
| Anciennes métadonnées de génération abandonnées à la lecture | Les exports restent importables sans conserver de champs devenus sans objet. | Conserver une information trompeuse sur l'origine des fiches | Connue |

## Technique

| Choix | Raison | Écarté | Statut |
|---|---|---|---|
| Le réseau d'abord, la copie locale ensuite | Une mise à jour arrive sans numéro de version à changer. | La copie locale d'abord, plus rapide mais facile à laisser périmée | Connue |
| Polices hébergées avec le site | Elles fonctionnent hors connexion et aucune requête ne part vers un service de polices. | Polices distantes | Connue |
| Code découpé en modules, un par sujet | L'artefact tenait en un seul fichier, difficile à reprendre. | Garder un fichier unique | Connue |
| Recherche par le sens locale | Réponse immédiate, gratuite et utilisable hors connexion. | Service distant | Connue |
| Contrôle statique de l'absence de service génératif | Une réintroduction accidentelle doit faire échouer la vérification GitHub. | Repose sur une revue manuelle | Connue |
| Champ de saisie en bas et quiz redimensionné | Sur iPhone, le clavier décale l'écran et cacherait la saisie. | Non documenté | Connue |
| Paysage en fond, brume animée désactivable | Donner une atmosphère, sans l'imposer. | Non documenté | Déduite |

## Méthode d'apprentissage

Tous ces choix viennent de l'artefact d'origine.

| Choix | Raison | Statut |
|---|---|---|
| Répétition espacée : chaque mot revient juste avant l'oubli | Écrite dans l'onglet Pratique de l'application | Connue |
| Intervalles de 1, 3, 7, 16, 35 et 90 jours | Chaque intervalle vaut deux à trois fois le précédent. Aucune source n'est citée pour ces valeurs. | Déduite |
| Une erreur ramène à J+1, quel que soit le niveau | Règle classique des boîtes de Leitner | Déduite |
| Exercices et défis sans effet sur le calendrier | S'entraîner dix fois le même jour ferait avancer un mot sans prouver qu'il est retenu dans la durée. | Déduite |
| Reconnaître d'abord, écrire ensuite | La difficulté suit la progression. | Déduite |
| Mots les moins réussis en premier dans les exercices | L'effort va là où il sert. | Choix connu, raison déduite |
| Mots voisins jamais opposés dans une question | Deux réponses pourraient être justes. | Choix connu, raison déduite |
| Séparer « à apprendre » et « à employer » | Mémoriser et placer un mot sont deux efforts différents. | Choix connu, raison déduite |
| « Écarter » distinct de « je connais » | Le mot sort du fil sans être compté comme connu. | Connue |
| Seuils : 15 questions par révision, 10 mots par exercice, 3 mots par semaine, 3 emplois | Des séances de quelques minutes et un objectif tenable. | Déduite |
| Pièges de sens et langage institutionnel affichés à tous les niveaux | Leur intérêt tient au piège ou au contexte de travail, pas à la rareté du mot. | Déduite |
| Niveau Rare hors du fil par défaut | Ce sont des mots de lecture très peu fréquents. | Connue |
| Niveaux calibrés sur la base Lexique quand la mesure existe | Préférer une mesure à une impression. | Choix connu, raison déduite |

## Périmètre

| Choix | Raison | Statut |
|---|---|---|
| Application pour un seul utilisateur : ni comptes, ni partage | Précision du propriétaire : l'application est pour son usage personnel. | Connue |
| Pas de faux identifiant de sécurité | Un contrôle uniquement côté navigateur dans un site statique public ne constitue pas une authentification. | Connue |
| Pas de licence | Application personnelle. La question de la réutilisation du code ne se pose pas. | Connue |

## Ajouter une décision

Ajouter une ligne quand un choix aurait pu être autre et qu'un repreneur risque de se demander pourquoi. Indiquer la raison réelle, l'option écartée et la date. Si une décision en remplace une autre, garder la trace de ce remplacement.
