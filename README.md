# rootpath

Mon intranet d'apprentissage du pentest : 52 semaines, 47 compétences, une séance à la fois.
Il ne lance aucun lab : il dit quoi faire aujourd'hui, garde la trace et renvoie vers les plateformes.

- **Tableau de bord** : la séance du jour, les révisions dues, le chemin parcouru, la maîtrise réelle et prévue.
- **Parcours** : l'arbre des compétences, notées de 0 à 3. Le niveau 3 demande une preuve.
- **Leçons et quiz** : une leçon courte par compétence, et un quiz qui valide les révisions. 28 écrites sur 47.
- **Progression** et **Badges** : courbe, heures, pratique, XP, 23 badges et les certifications, PT1 en tête.
- **Veille** : l'essentiel du CERT-FR, de la CISA et de PortSwigger, et tes résumés en cinq lignes.
- **Journal** : ce qui bloque, ce qui a débloqué, et une recherche. Les fiches longues restent dans un dépôt Git à part.
- **Tâches** : le programme de l'année, à cocher (« fait », « appris »), modifier ou reporter.

La conception et les règles (XP, série, révisions) sont dans [docs/superpowers/specs](docs/superpowers/specs).

## Sur mon ordinateur

Il faut Node 22 ou plus et pnpm.

```bash
pnpm install
pnpm mot-de-passe   # une seule fois
pnpm dev            # http://localhost:3000
```

La base est un simple fichier, `donnees/rootpath.db`, que git ignore.

## Mise en ligne

Gratuit pour un usage personnel : le site est chez [Vercel](https://vercel.com), la base chez [Turso](https://turso.tech).

1. **GitHub** : le code est dans le dépôt privé [JulienKBD/RootPath](https://github.com/JulienKBD/RootPath). Il doit le
   rester : la feuille de route contient des informations personnelles.
2. **Turso** : sur [app.turso.tech](https://app.turso.tech), créer une base `rootpath` à **Tokyo**, puis un jeton en lecture
   et écriture. Garder l'adresse (`libsql://…`) et le jeton.
3. **Vercel** : importer le dépôt et remplir ces quatre variables, pour l'environnement **Production** :

   | Variable             | Valeur                                                |
   | -------------------- | ----------------------------------------------------- |
   | `MOT_DE_PASSE_HACHE` | celle de `.env.local`, écrite par `pnpm mot-de-passe` |
   | `AUTH_SECRET`        | celle de `.env.local`                                 |
   | `TURSO_DATABASE_URL` | l'adresse donnée par Turso                            |
   | `TURSO_AUTH_TOKEN`   | le jeton donné par Turso                              |

4. Lancer le déploiement. La base se remplit toute seule la première fois.
5. Sur le téléphone, ouvrir l'adresse puis « Ajouter à l'écran d'accueil ».

Ensuite, chaque envoi sur `main` met le site à jour.

### Changer le mot de passe

`pnpm mot-de-passe`, recopier `MOT_DE_PASSE_HACHE` dans Vercel, redéployer. Tous les appareils sont déconnectés.

### Sauvegarder et restaurer

« Exporter mes données », dans le menu, télécharge toute la progression en JSON. À faire de temps en temps : l'offre gratuite de
Turso ne revient en arrière que sur un jour.

```bash
pnpm restaurer rootpath-2027-06-10.json --remplacer
```

La commande agit sur la base de `.env.local`. Pour viser celle en ligne, mettre devant
`TURSO_DATABASE_URL=… TURSO_AUTH_TOKEN=…`.

### Au retour à Paris

Site et base sont à Tokyo, près de Taïwan. Depuis Paris, tout marche, avec environ un quart de seconde de plus par action.
Pour les rapprocher : exporter, créer une base Turso à Francfort, `pnpm migrer` puis `pnpm restaurer` dessus, changer les deux
variables `TURSO_…` dans Vercel, et remplacer `hnd1` par `fra1` dans `vercel.json`.

### La veille

Le site va chercher les titres tout seul quand on l'ouvre, au plus toutes les 3 heures. Rien à régler. Les sources sont dans
`src/contenu/flux.ts`. Si l'une change d'adresse ou bloque Vercel, la page Veille le dit et les autres continuent.

## Développement

| Commande        | Effet                                                             |
| --------------- | ----------------------------------------------------------------- |
| `pnpm verifier` | Types, règles de code, format et tests, en parallèle              |
| `pnpm e2e`      | Tests dans un vrai navigateur, chacun avec son serveur et sa base |
| `pnpm liens`    | Contrôle chaque adresse proposée dans les tâches                  |
| `pnpm demo`     | Base d'exemple en semaine 6, dans `donnees/demo.db`               |

La première fois, `pnpm e2e` demande `pnpm exec playwright install chromium`, et sur Linux
`sudo pnpm exec playwright install-deps chromium`.

**Écrire une leçon** : ajouter un module dans `src/contenu/modules/`, puis l'inscrire dans `index.ts`. Les tests vérifient sa
longueur, ses dix questions au moins, et que la bonne réponse ne se devine pas à sa taille.

**Modifier la base** : changer `prisma/schema.prisma`, puis écrire la migration dans un nouveau dossier.

```bash
pnpm exec prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --script
```

`pnpm migrer` l'applique, sur l'ordinateur comme en ligne : `prisma migrate` ne sait pas parler à Turso.

**Vérifier avec une base distante** : lancer un vrai serveur libSQL, puis les tests dessus, un fichier à la fois.

```bash
docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/tursodatabase/libsql-server
BASE_DE_TEST=http://127.0.0.1:8080 pnpm vitest run --project integration taches
```
