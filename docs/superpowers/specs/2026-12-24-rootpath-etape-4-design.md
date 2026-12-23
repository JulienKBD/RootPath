# rootpath, étape 4 : veille

Validée par Julien le 24 décembre 2026 (« avec le résumé dans le site »).

## Pourquoi

Faire la veille du dimanche en 20 minutes : savoir quoi lire, lire à la source, écrire cinq lignes, les retrouver avant
un entretien.

## Ce qu'on lit

| Source | Essentiel, dans « À lire » | Ailleurs |
|---|---|---|
| CERT-FR | Alertes, menaces, actualités | Avis : dans « Tout » |
| CISA | Alertes, failles exploitées (KEV) | Matériel industriel et médical : ignoré |
| PortSwigger Research | Tout | |

Relevé du 24 décembre 2026 : 26 titres en 7 jours, dont 7 essentiels. Depuis le 17 décembre, le CERT-FR ne publie
d'avis que pour les failles à risque significatif et met ses publications à jour plus souvent.

## Règles

- On garde le titre, un résumé de 240 caractères au plus (la liste des failles pour la CISA) et le lien. Jamais l'article.
- Ouvrir un titre le marque comme lu ; on peut le remettre à lire. Un titre quitte « À lire » après 30 jours et la base
  après 60. Une **alerte** mise à jour redevient à lire.
- La recherche part quand une page de veille ou le tableau de bord s'ouvre, si la dernière réussite a plus de 3 h. Elle
  passe par une route à part et non par une action serveur : Next exécute les actions une par une, et une case cochée
  attendrait la fin du téléchargement.
- Une source en panne n'empêche pas les autres ; la page le dit, et on réessaie après 10 minutes. Si aucune n'a encore
  répondu, elle le dit aussi, au lieu de promettre des titres.
- « À lire » montre huit titres et replie les autres : il y en a une vingtaine au premier jour. « Tout » et « Lus
  aujourd'hui » se passent du résumé de la source, pour se parcourir vite.
- **Résumé** : cinq lignes obligatoires (quoi, comment, impact, qui, que faire), sur un article ou libre. Le premier de la
  semaine coche la tâche de veille. Le brouillon reste dans le navigateur tant qu'il n'est pas enregistré.
- Trois tables s'ajoutent (`Article`, `Flux`, `Resume`), aucune autre ne change. Les résumés sont dans la sauvegarde
  (version 3), pas les titres : ils se retéléchargent.

## Sécurité : un flux est un contenu étranger

- Lecture sans analyseur XML général : ni entité externe, ni DTD. Le texte est affiché comme du texte.
- Liens en https vers les sites de la source seulement. Redirections suivies seulement vers ces mêmes sites.
- Réponse limitée à 10 Mo et 10 s, 60 titres au plus par source.

## Approches écartées

- **Tâche planifiée de Vercel** : une fois par jour au mieux en offre gratuite, une route publique et un secret à régler.
- **Bibliothèque d'analyse XML** : une dépendance de plus, exposée à un contenu étranger, pour lire quatre champs.
- **Traduire** les titres anglais : service à payer, et l'anglais est un objectif (REP-4).
