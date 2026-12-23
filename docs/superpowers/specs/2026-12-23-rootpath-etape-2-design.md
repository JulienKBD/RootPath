# rootpath, étape 2 : modules, leçons et quiz

Validée par Julien le 23 décembre 2026 (« leçons courtes, on fait comme tu proposes »).

## Pourquoi

Avoir la leçon et de quoi vérifier au même endroit que le planning, et ne plus se croire sur parole : une révision se
gagne avec un quiz.

## Règles

- Une page par compétence, `/modules/NET-1` : leçon courte (10 à 15 min avec les commandes à essayer), astuces,
  liens, tâches liées. Le quiz est sur sa propre page, sans la leçon sous les yeux.
- **Quiz** : 5 questions tirées d'une réserve d'au moins 10, explication après chaque réponse, réussi à 4 sur 5. Le
  serveur corrige.
- **Révision due** : réussi, étape suivante ; raté, retour à J+1. Hors échéance, le quiz est un entraînement sans effet.
- Le quiz ne rapporte pas d'XP : le barème n'en prévoit pas.
- Compétence sans leçon : la révision garde les boutons « Pas encore » et « Je sais ».

## Contenu

Premier lot : les 12 compétences de P1, plus PEN-1, REP-1 et VEI-1. Ensuite P2, avant mars 2027.
Les rooms TryHackMe refusent les robots : seules celles retrouvées dans l'index d'un moteur de recherche sont citées.

## Approches

| Approche | Pour | Contre |
|---|---|---|
| **Contenu en TypeScript (retenue)** | Vérifié par les types et les tests, rien à installer, compatible avec la CSP | Modifier une leçon demande un envoi |
| Fichiers Markdown | Plus agréable à écrire | Un analyseur à ajouter, quiz à part |
| Contenu en base | Modifiable dans le site | Un éditeur à construire, migration de la base en ligne |

## Étapes

1. Règles du quiz, format des leçons, action serveur (tests d'abord).
2. Pages module et quiz, liens depuis parcours, tâches et révisions.
3. Les 15 modules. Commandes et calculs vérifiés en les exécutant.
