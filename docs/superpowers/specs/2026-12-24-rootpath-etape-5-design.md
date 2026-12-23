# rootpath, étape 5 : journal

Validée par Julien le 24 décembre 2026 (« ça me va ta recommandation »).

## Pourquoi

Garder ce qui a bloqué et ce qui a débloqué, pour le relire en révisant, avant l'examen blanc (semaine 45) et avant un
entretien. Les fiches longues, avec captures, restent dans le dépôt Git de notes créé en semaine 1.

## Ce qu'on écrit

| Type    | Champs                                                                                           |
| ------- | ------------------------------------------------------------------------------------------------ |
| Blocage | Sur quoi, compétence, où ça coince, déjà essayé (facultatif), ce qui a débloqué (vide : il est ouvert) |
| Note    | Titre, compétence, texte                                                                         |

## Règles

- Un blocage est ouvert tant que « ce qui a débloqué » est vide. Le remplir le ferme, le vider le rouvre. La date de
  résolution est celle de la première solution.
- **Noter** : « Blocage ? », à côté des cases d'une tâche, ouvre un formulaire où le titre et la compétence sont déjà
  remplis. Depuis une fiche, la compétence.
- **Résoudre** : « J'ai trouvé » ouvre un champ sur place, sans changer de page.
- **Tableau de bord** : les trois derniers blocages ouverts. Rien ne s'affiche s'il n'y en a pas.
- **Relire** : la fiche d'une compétence et ses révisions mènent au journal filtré. Pour une révision, le lien dit
  « ensuite » : on explique d'abord sans notes.
- **Page Journal** : blocages ouverts, puis le reste par semaine. Un blocage résolu est rangé à la semaine de sa solution.
  Les quatre dernières semaines sont affichées, les autres repliées, sauf pendant une recherche. La recherche ignore les
  accents et les majuscules, et regarde partout ; tous les mots doivent y être.
- Un texte fait 4 000 caractères au plus : au-delà, c'est une fiche. Le brouillon reste dans le navigateur tant qu'il
  n'est pas enregistré, comme pour un résumé de veille. Supprimer une note efface aussi son brouillon.
- Pas d'XP : le cahier des charges n'en prévoit pas, et cela pousserait à remplir pour remplir.
- Une table s'ajoute (`Note`), aucune autre ne change. La sauvegarde passe en version 4 et relit les précédentes.
  `pnpm restaurer` demande `--remplacer` dès que la base contient un texte du journal ou de la veille.

## Affichage du texte

- `Commande` entre accents graves, et blocs entre deux lignes de trois accents graves, avec un bouton Copier. Tout le reste
  est affiché tel quel : ni HTML, ni lien fabriqué.
- Aucune espace insécable ajoutée et des fins de ligne simples : une commande copiée depuis le journal doit marcher dans un
  terminal.

## Sécurité

Le journal est chez Turso, en clair. Le formulaire rappelle de n'y mettre ni vrai mot de passe ni donnée réelle, avec la
même convention que la leçon REP-1 : `<masqué>`.

Tant que la page charge, « Enregistrer » est inactif : le navigateur enverrait lui-même le formulaire, et le texte
finirait dans l'adresse, donc dans l'historique et les journaux de l'hébergeur.

## Approches écartées

- **Toutes les notes dans le site** : doublerait le dépôt Git, qui apprend aussi Git et sert de portfolio.
- **Une zone de texte par jour** : les blocages s'y perdent, et rien ne rappelle ceux qui restent ouverts.
