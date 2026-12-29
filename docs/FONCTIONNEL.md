# Règles de l'application

Ce document décrit ce que l'application doit faire, écran par écran. Il sert à trancher une question précise : un comportement surprenant est-il un bug ou une règle voulue ? S'il est décrit ici, il est voulu. S'il contredit ce document, c'est un bug, ou le document n'a pas suivi une évolution.

Les règles sont relevées dans le code. Les raisons de ces règles sont dans [DECISIONS.md](DECISIONS.md), les écarts connus sont listés [en fin de page](#anomalies-connues).

## Les états d'un mot

Quatre gestes trient un mot. Ils sont disponibles sur sa carte et sur sa fiche.

| Geste | Sens | Effet sur les autres marques | Le mot reste-t-il dans le fil ? |
|---|---|---|---|
| Signet, « à apprendre » | Mot inconnu, à réviser | Retire « connu », « appris » et « écarté » | Oui |
| Bulle, « à employer » | Mot compris, mais jamais utilisé | Retire « écarté » | Oui |
| Coche, « je connais » | Mot déjà maîtrisé | Retire « à apprendre » et « écarté », garde « à employer » | Non |
| Moins, « écarter » | Mot sans intérêt | Retire les trois autres marques | Non |

Un second appui annule le geste. Il ne rétablit pas les marques que le premier avait retirées.

Un mot « appris » est un mot connu qui l'est devenu par la révision. Il quitte alors « à apprendre ». Les collections distinguent les mots appris des mots connus d'emblée.

Retirer le signet conserve le niveau atteint dans la révision. Remettre le signet reprend donc à ce niveau et à la même date. Un mot jamais réussi est à réviser tout de suite. Un mot déjà appris revient au dernier niveau : il est à réviser immédiatement, et une seule bonne réponse suffit à le reclasser comme appris.

## Onglet Mots

- Un mot par écran. Les mots jamais vus passent d'abord, dans un ordre mélangé, propre à chaque progression et stable d'un jour à l'autre. Viennent ensuite les mots déjà vus, du plus anciennement découvert au plus récent.
- Un mot est « vu » quand sa carte occupe au moins 60 % de l'écran. Seule la première fois est datée.
- Le fil contient les mots des niveaux et des thèmes choisis, sauf les connus et les écartés.
- Trois groupes s'affichent quel que soit le niveau choisi : « Pièges de sens », « Langage institutionnel » et « Mes mots ».
- « Je connais » et « Écarter » font passer à la carte suivante.
- L'exemple n'apparaît sur la carte que si l'ensemble des textes reste sous 340 caractères. Il est toujours sur la fiche.
- La lecture automatique, si elle est activée, ne démarre qu'après un premier appui sur l'écran.
- Au bout de la sélection, une carte propose de réviser ou de changer de thèmes.

## Fiche d'un mot

- Elle montre tout ce que la bibliothèque contient sur le mot, l'état de sa révision et les phrases gardées (huit au plus, les plus récentes).
- Un synonyme déjà présent dans la bibliothèque ouvre sa fiche. Les autres se cochent pour être ajoutés : le formulaire manuel s'ouvre pour chacun à la suite.
- Pendant une séance, on ne peut pas lancer « Écrire une phrase » depuis la fiche.

## Onglet Thèmes

- Choisir un ou plusieurs thèmes restreint le fil, et seulement lui. Aucun thème choisi signifie tous les thèmes. L'onglet Pratique n'en tient pas compte.
- La recherche démarre à deux caractères. Elle porte sur les mots et sur leur sens, à tous les niveaux et dans tous les états, et donne quinze résultats au plus. Elle est entièrement locale.
- Les collections sont : à apprendre, à employer, mes mots, connus et appris, écartés, historique (les 200 derniers mots découverts).
- Les pièges de sens se consultent aussi par type : paronyme, homonyme, anglicisme, etc.

## Onglet Pratique

### Révision du jour

C'est la seule activité qui déplace un mot dans le calendrier.

- Elle prend les mots « à apprendre » dont la date est atteinte, les plus en retard d'abord, quinze au plus. S'il en reste, le bilan propose de continuer.
- Elle suit les boîtes de Leitner, une méthode où l'intervalle s'allonge à chaque réussite : 1, 3, 7, 16, 35 puis 90 jours. L'intervalle se compte à partir de minuit, donc un mot vu le soir revient bien le lendemain.

| Réponse | Effet |
|---|---|
| Juste | Le mot passe à la boîte suivante. |
| Fausse | Le mot revient à J+1, quel que soit son niveau. Il est reposé une fois en fin de séance. |
| Juste ou fausse à la seconde chance | Ni le score ni le calendrier ne changent. |
| Juste à la révision à 90 jours | Le mot est appris et rejoint les mots connus. |

Le type de question dépend de la boîte. Au début, il s'agit de reconnaître : retrouver le mot, retrouver le sens, compléter une phrase. À partir de J+3, il peut falloir écrire le mot, et cette question devient plus fréquente à partir de J+7.

### Choisir les mots des exercices

| Liste | Contenu |
|---|---|
| À apprendre | Les mots en révision |
| À employer | Les mots marqués de la bulle |
| Déjà vus | Les mots vus dans le fil, y compris les connus |
| Tous | Les mots des niveaux choisis et des trois groupes toujours affichés, y compris les connus |

Les mots écartés n'y figurent jamais. Sans choix préalable, ou si la liste choisie s'est vidée, l'application prend « À apprendre », à défaut « Déjà vus » à partir de quatre mots, à défaut « Tous ». Ce choix est propre à chaque appareil.

### Les huit exercices

Un exercice ne modifie jamais le calendrier de révision, mais il compte dans les bonnes réponses et les erreurs du mot. Il porte sur dix mots, cinq pour « Écrire une phrase ». Les mots les moins bien réussis sont pris en priorité, avec une part de hasard. Un exercice est grisé si aucun mot de la liste ne s'y prête.

| Exercice | Règle |
|---|---|
| Cartes mémoire | Le mot, puis sa définition. L'utilisateur se note lui-même. |
| Mélange | Les mêmes types de questions que la révision, selon la boîte du mot. |
| Retrouver le mot | Une définition, quatre mots. |
| Retrouver le sens | Un mot, quatre définitions. |
| Phrase à trous | Une phrase, quatre mots, du même thème si possible. La phrase est professionnelle une fois sur deux quand le mot en a une. |
| Synonymes | La bonne réponse est l'un des deux premiers synonymes de la fiche. |
| Écrire le mot | Une définition, la première lettre et la longueur. « Je ne sais pas » compte comme une erreur. |
| Écrire une phrase | Une situation tirée parmi dix si le mot a un exemple professionnel, sinon une phrase libre. |

Règles communes aux questions à choix :

- Les mauvaises réponses viennent de la bibliothèque, jamais des mots ajoutés. Elles sont si possible de même nature grammaticale et de niveau proche.
- Deux mots voisins, c'est-à-dire qui se citent comme synonymes ou en partagent un, ne sont jamais opposés.
- Le mot cherché est masqué dans sa propre définition.

« Écrire le mot » ignore les accents et les majuscules et accepte le féminin et le pluriel. La réponse est alors juste, et l'orthographe de référence est rappelée.

« Écrire une phrase » suit des règles propres :

- La phrase fait entre 8 et 400 caractères.
- L'application montre les phrases modèles de la fiche. L'utilisateur compare le sens, la construction et le registre, puis choisit « Ma phrase tient » ou « À retravailler ».
- Seul « Ma phrase tient » compte comme une bonne réponse. Cette auto-évaluation ne constitue pas une correction automatique.
- La première note est définitive. Réécrire la phrase permet de s'améliorer, pas de changer le score.
- « Passer » ne note rien.
- Une phrase notée positivement peut être gardée dans la fiche du mot.

### Les deux défis

Ils demandent au moins quatre mots dans la liste choisie et tirent des mots sans fin.

| Défi | Règle |
|---|---|
| Chrono | 60 secondes. Retrouver le mot, ou compléter une phrase dans 30 % des cas possibles. Pas d'écran de correction : la bonne réponse s'affiche brièvement. |
| Sans faute | La partie s'arrête à la première erreur. |

Le record est conservé, y compris après une réinitialisation. Comme les exercices, les défis ne touchent pas au calendrier.

### Bilan

Il liste les mots manqués et propose d'ajouter à « à apprendre » ceux qui ne sont ni déjà à apprendre, ni connus, ni écartés.

### À employer cette semaine

- Chaque semaine, trois mots « à employer » sont proposés : les moins employés d'abord, puis les plus anciennement marqués.
- La liste est renouvelée le lundi. Un mot dont on retire la marque est remplacé.
- « Je l'ai employé » compte une fois par mot et par semaine. Au troisième emploi, le mot est considéré comme intégré et n'est plus proposé les semaines suivantes.
- « Changer » remplace le mot par le candidat suivant.

## Objectifs et statistiques

| Mesure | Définition |
|---|---|
| Nouveaux mots de la semaine | Mots marqués du signet depuis lundi et toujours « à apprendre ». Retirer le signet fait donc baisser le compteur. Objectif : 10, 30 ou 50. |
| Jours de pratique de la semaine | Jours où au moins une séance est allée jusqu'au bilan, quelle qu'elle soit. Objectif : 3, 5 ou 7. |
| Jours d'affilée | Jours consécutifs avec une activité quelconque : mot découvert, réponse, signet ou emploi. La journée en cours ne casse pas la série. |
| Acquis | Mots « à apprendre » arrivés à J+35 ou au-delà, plus les mots appris. |

Deux conséquences sont voulues. Faire défiler des mots nouveaux entretient la série, mais ne fait pas un jour de pratique. Quitter une séance avant la fin conserve les réponses données, mais ne fait pas non plus un jour de pratique.

## Mes mots

- Un mot ajouté entre aussitôt dans « à apprendre ».
- La fiche est entièrement saisie à la main. Seuls le mot et la définition sont obligatoires.
- Un mot déjà présent dans la bibliothèque est refusé, sans tenir compte des accents ni des majuscules, et l'application propose d'ouvrir sa fiche.
- Chaque fiche personnelle peut être comparée au Robert et au Larousse depuis des liens, puis marquée « J'ai vérifié cette fiche ».
- Un mot ajouté ne se modifie pas : il faut le supprimer (deux appuis) et le recréer.

## Profil et sauvegarde

- Au moins un niveau reste coché. Par défaut : Avancé et Expert. Le niveau Rare n'apparaît dans le fil que s'il est coché.
- Décocher un niveau ne retire pas de la révision les mots déjà marqués.
- L'export contient toute la progression, mais pas le jeton GitHub.
- L'import remplace toute la progression, après confirmation. Il ne fusionne pas. Si la synchronisation est active, le suivi des mots, les jours et les réglages importés remplacent aussi ceux des autres appareils. En revanche, les fiches ajoutées et les records déjà synchronisés reviennent à la synchronisation suivante.
- La réinitialisation efface le suivi des mots, les jours et le défi de la semaine. Elle garde les réglages, les records et les fiches ajoutées, qui ne sont plus « à apprendre ».
- L'activité de plus de 400 jours est supprimée. Le suivi des mots n'est pas concerné.
- L'écran de bienvenue s'affiche jusqu'à ce que l'on touche « Commencer » ou « J'ai déjà une progression à reprendre ».

La synchronisation et la fusion entre appareils sont décrites dans [ARCHITECTURE.md](ARCHITECTURE.md#synchronisation).

## Anomalies connues

Aucune à ce jour. La tuile « Mots voisins », marquée « Bientôt », n'est pas une anomalie : l'exercice n'existe pas encore.
