# rootpath, étape 1 : conception

Validée le 23 décembre 2026. Source : `.claude/CLAUDE.md` (section 7) et `.claude/maquette.png`.

## Pourquoi

Julien suit sa feuille de route pentest pendant 52 semaines, à partir du 4 janvier 2027. rootpath est l'outil
qu'il ouvre **chaque jour**, sur ordinateur et sur téléphone, pour savoir quoi faire, le cocher, et voir où il
en est vraiment. Un seul utilisateur, accessible de partout.

## Objectifs

1. Ouvrir l'application et savoir en 5 secondes quoi faire **aujourd'hui** : la séance et les révisions dues.
2. Voir une progression honnête : niveau, XP, série et courbe viennent des actions, jamais d'une saisie à la main.
3. Faire respecter la feuille de route : une compétence n'est au niveau 3 qu'avec une preuve.

**Pas maintenant** : leçons et quiz (étape 2), pages Badges et Progression (étape 3), veille automatique (étape 4),
journal, plusieurs comptes, mode hors ligne.

**Échec même si ça marche** : des chiffres inventés à l'écran ; un tableau de bord qui demande plus d'entretien que
de travail ; un outil lent ou pénible sur téléphone ; une donnée de progression perdue.

## Contraintes

- Gratuit. Rien de sensible dans le dépôt. Connexion obligatoire sur toutes les pages.
- Julien change de fuseau (Taïwan jusqu'au 7 juin 2027, puis Paris) : « aujourd'hui » suit son appareil, et les
  dates enregistrées sont des jours locaux (`AAAA-MM-JJ`), pour qu'un voyage ne réécrive pas l'historique.
- Conventions de ses autres projets : noms en français, TypeScript strict, pnpm, Prettier sans points-virgules.

## Approches d'hébergement

| Approche | Pour | Contre |
|---|---|---|
| **Vercel + Turso (retenue)** | Gratuit en usage perso, SQLite comme prévu, Tokyo puis Europe | Turso est racheté par Supabase : d'où l'export des données |
| Cloudflare Workers + D1 (comme ACGym) | Déjà connu | Environ 5 $ par mois : l'offre gratuite coupe à 10 ms de calcul |
| Serveur personnel | Aucun tiers | Système, HTTPS et sauvegardes à maintenir |

La pile (Next.js, TypeScript, Tailwind, Prisma, SQLite, Auth.js) a été validée par Julien. L'hébergeur est mon choix.

## Règles du jeu

- **XP**, recalculée à partir de l'état : tâche faite 10, compétence au niveau 3 50, « je sais l'expliquer » 30,
  projet terminé 200. Décocher retire les points.
- **Niveaux** : 0, 100, 250, 500, 800, 1200, 1700, 2300, 3000, 3800, 4700, 5700 XP. Le 4 est « Scout », comme sur
  la maquette ; le 12, « Root ».
- **Série** : une semaine compte dès 3 h de tâches faites. La semaine en cours ne casse jamais la série. Les
  semaines 21 à 24 (marge et déménagement) sont neutres. Le travail fait avant le 4 janvier compte en semaine 1.
- **« Appris »** lance les révisions de la compétence : J+1, J+7, J+30. Trois réussites donnent « je sais
  l'expliquer ». Un échec repart à J+1.
- **Niveau 3** : preuve obligatoire. Après 28 jours, l'exercice est à refaire ; un blocage redescend au niveau 2.
- **Phase** : finie quand toutes ses compétences sont au niveau 3 et son jalon coché. Ouverte quand la précédente est
  finie ou que sa semaine est arrivée. Verrouillée sinon : le verrou informe, il n'empêche pas de se noter, car le
  diagnostic de la semaine 1 porte sur toutes les compétences.
- **Courbe** : part de maîtrise (somme des niveaux sur le maximum). Le prévu monte phase par phase jusqu'à la
  semaine 47, à plat pendant les pauses.

## Écrans

1. **Tableau de bord** : mission, niveau, XP, série ; la semaine avec la séance du jour mise en avant et « fait » /
   « appris » ; « à revoir aujourd'hui » ; le chemin des 7 phases ; courbe et domaines ; badges calculés ; liens de veille.
2. **Parcours** : l'arbre, un tronc par phase et une branche par famille ; un panneau par compétence (critère, niveau,
   preuve, révisions, tâches liées) ; jalons et 4 projets.
3. **Tâches** : 52 semaines pré-remplies, à parcourir par semaine ; ajouter, modifier, reporter, supprimer.
4. **Connexion** : un mot de passe.

Changements par rapport à la maquette : les 7 phases tiennent sur une ligne et « fini » se distingue de « en
cours » ; la courbe a des axes et des unités ; les cases vides ne sont plus blanches ; « à revoir » est ajouté ; le
menu ne montre que ce qui existe ; sur téléphone, il passe en bas de l'écran.

## Sécurité

Mot de passe haché (scrypt) dans une variable d'environnement, 5 essais par quart d'heure et par adresse, session
vérifiée dans chaque page **et** chaque action, cookies `HttpOnly`, politique de contenu stricte (CSP), adresses de
tâches limitées à http(s), entrées validées côté serveur.

## Décisions prises en construisant

- **Hors connexion**, une case cochée attend le réseau et part toute seule à son retour, tant que la page reste ouverte.
  C'est une option encore expérimentale de Next (`useOffline`), couverte par un test.
- **Restauration** : l'export se relit avec `pnpm restaurer`, ce qui sert aussi à déménager la base vers l'Europe.
- La **veille** du dimanche est une tâche à part (20 min), à côté de la fiche (40 min).

## Laissé au développeur

Découpage des fichiers, libellés, contenu des 52 semaines (à partir des sections 2 à 5 de la feuille de route, liens
vérifiés), détails visuels dans l'esprit de la maquette.
