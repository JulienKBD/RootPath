# rootpath, étape 1 : plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** le tableau de bord, le parcours et les tâches de rootpath, derrière un mot de passe, prêts à être mis en ligne.

**Architecture:** le contenu (phases, compétences, projets, semaines) est du TypeScript versionné ; la base ne garde que
l'état et les tâches, modifiables. Toutes les règles sont des fonctions pures sur des jours locaux. Les pages sont
rendues par le serveur ; chaque modification passe par une action serveur qui vérifie la session.

**Tech Stack:** Next.js 16.5, React 19, TypeScript 6.0, Tailwind 4.3, Prisma 7.10 (adaptateur libSQL), Auth.js 5 bêta,
Zod 4, Vitest 5, Playwright 1.63 (Chromium déjà installé).

**Spec:** `docs/superpowers/specs/2026-12-23-rootpath-etape-1-design.md`, et la section 7 de `.claude/CLAUDE.md`.

## Global Constraints

- Noms en français ; Prettier : `semi: false`, `singleQuote`, `trailingComma: all`, `printWidth: 100`.
- TypeScript `strict` et `noUncheckedIndexedAccess`. Versions exactes dans `package.json`.
- `typescript` < 6.1 (limite d'`eslint-config-next`) ; `prisma` à la même version que `@prisma/client` (7.10.1).
- Un jour est une chaîne `AAAA-MM-JJ` dans le fuseau de l'appareil. Jamais de `Date` hors de `regles/dates.ts`.
- Une action reçoit la valeur voulue (`fait: true`), jamais « inverse ».
- Police à chasse fixe réservée aux étiquettes et aux chiffres. Vert réservé aux actions et à la progression.
- Aucun secret, aucune donnée personnelle dans le dépôt. Aucun chiffre inventé à l'écran.

## Review Focus

1. **Fuseau** : lundi 7 h à Taipei est encore dimanche en UTC ; l'application doit afficher lundi. (tâche 2)
2. **Hors calendrier** : avant le 4 janvier 2027 et après la semaine 52, chaque page s'affiche et reste utile. (tâches 2 et 7)
3. **Deux appareils** : recocher une tâche déjà cochée ailleurs ne change ni sa date ni l'XP. (tâche 4)
4. **Session expirée ou réseau coupé** en cochant : la case revient à son état et un message le dit. (tâches 5 et 7)
5. **Lien piégé ou titre très long** dans une tâche ajoutée : `javascript:` refusé, aucun débordement à 360 px. (tâches 4 et 9)

---

### Task 1 : Socle

**Files:** `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `eslint.config.mjs`, `.prettierrc.json`,
`next.config.ts`, `postcss.config.mjs`, `vitest.config.mts`, `playwright.config.ts`, `.env.example`, `src/app/layout.tsx`

**Produces:** `pnpm verifier` (types, lint, format, tests en parallèle), `pnpm dev`, `pnpm build`, `pnpm e2e`.

- [ ] Installer les dépendances, écrire les réglages, une page vide.
- [ ] `pnpm verifier && pnpm build` : tout passe.
- [ ] Commit.

### Task 2 : Règles

**Files:** `src/regles/{dates,xp,serie,revisions,maitrise,phases,badges}.ts`, tests dans `tests/unitaires/`.

**Produces:**

```ts
type Jour = string
ajouterJours(jour: Jour, n: number): Jour
ecart(de: Jour, a: Jour): number
semaineDe(jour: Jour): number            // 1 = 4 au 10 janvier 2027 ; ≤ 0 avant ; > 52 après
semaineAffichee(jour: Jour): number      // bornée à 1..52
joursDeLaSemaine(semaine: number): Jour[]
aujourdhui(fuseau: string, maintenant?: Date): Jour
totalXp(f: { taches: number; acquises: number; expliquees: number; projets: number }): number
niveauPour(xp: number): { numero: number; nom: string; seuil: number; prochain: number | null }
serie(minutes: Map<number, number>, semaine: number): { actuelle: number; meilleure: number }
type Revision = { etape: 0 | 1 | 2 | 3; reviserLe: Jour | null; expliqueeLe: Jour | null }
demarrer(r: Revision, le: Jour): Revision
repondre(r: Revision, reussi: boolean, le: Jour): Revision
part(niveaux: Niveaux, codes: string[]): number          // 0..1
courbePrevue(): number[]                                  // 53 valeurs, semaines 0 à 52, de 0 à 100
courbeReelle(releves: Releve[], semaine: number): number[]
etatsDesPhases(e: { niveaux: Niveaux; jalons: Set<string>; semaine: number }): Record<PhaseId, EtatPhase>
```

- [ ] Tests d'abord, avec ces valeurs :

```ts
aujourdhui('Asia/Taipei', new Date('2027-02-07T23:00:00Z')) // '2027-02-08', un lundi
semaineDe('2027-01-04') // 1    semaineDe('2027-01-03') // 0    semaineDe('2028-01-02') // 52
semaineAffichee('2026-12-23') // 1    semaineAffichee('2028-03-01') // 52
totalXp({ taches: 3, acquises: 2, expliquees: 1, projets: 1 }) // 360
niveauPour(620) // { numero: 4, nom: 'Scout', seuil: 500, prochain: 800 }
serie(new Map([[4, 180], [5, 300]]), 6).actuelle // 2 : la semaine en cours ne casse rien
serie(new Map([[20, 200], [25, 200]]), 25).actuelle // 2 : les semaines 21 à 24 sont neutres
// appris le 1er février : J+1, J+7, J+30
demarrer(vide, '2027-02-01').reviserLe // '2027-02-02'
repondre(etape1, true, '2027-02-02').reviserLe // '2027-02-08'
repondre(etape2, true, '2027-02-08').reviserLe // '2027-03-03'
repondre(etape3, true, '2027-03-03').expliqueeLe // '2027-03-03'
repondre(etape2, false, '2027-02-08') // { etape: 1, reviserLe: '2027-02-09', expliqueeLe: null }
courbePrevue()[0] // 0    courbePrevue()[47] // 100    [21] === [24]
```

- [ ] Vérifier l'échec, écrire les fonctions, vérifier la réussite, commit.

### Task 3 : Contenu

**Files:** `src/contenu/{phases,competences,projets,liens}.ts`, `src/contenu/semaines/*.ts`, `scripts/verifier-liens.ts`.

**Produces:** `PHASES`, `COMPETENCES` (47, avec `code`, `titre`, `critere`, `phase`, `branche`), `BRANCHES`, `PROJETS` (4),
`SEMAINES` (52 : `numero`, `mission`, `taches[]`), `LIENS`.

- [ ] Tests : 47 codes uniques ; 52 semaines ; chaque code et chaque lien cité existe ; chaque compétence a au moins
      deux tâches ; heures par phase à 5 % près de 10, 60, 110, 80, 70, 50, 20 ; aucune tâche en semaines 21 à 24 ;
      au moins 60 % de pratique.
- [ ] Écrire le contenu, `pnpm liens` : toutes les adresses répondent. Commit.

### Task 4 : Base et services

**Files:** `prisma/schema.prisma`, `prisma.config.ts`, `prisma/migrations/0001_socle/migration.sql`, `scripts/migrer.ts`,
`src/donnees/{base,taches,competences,etapes,lecture}.ts`, tests dans `tests/integration/` sur une base neuve par fichier.

**Produces:**

```ts
marquerFait(id: number, fait: boolean, le: Jour): Promise<void>
marquerAppris(id: number, appris: boolean, le: Jour): Promise<void>
ajouterTache(t: SaisieTache): Promise<number>   modifierTache(id, t)   supprimerTache(id)   reporterTache(id)
noterCompetence(code: string, niveau: 0 | 1 | 2 | 3, preuve: string | null, le: Jour): Promise<void>
demarrerRevision(code, le)   repondreRevision(code, reussi, le)   repondreExercice(code, reussi, le)
marquerJalon(phase, atteint, le)   marquerProjet(id, termine, preuve, le)
lireEtat(): Promise<Etat>    // tout ce qu'affichent les pages, en une fois
```

- [ ] Tests : recocher ne change pas la date ; niveau 3 sans preuve refusé ; `javascript:` refusé ; décocher « appris »
      le jour même annule la révision lancée, pas une révision déjà avancée ; exercice raté : niveau 2 et relevé ajouté ;
      migrer deux fois ne recrée pas une tâche supprimée.
- [ ] Vérifier l'échec, écrire, vérifier la réussite, commit.

### Task 5 : Accès

**Files:** `src/acces/{config,mot-de-passe,tentatives,session}.ts`, `src/proxy.ts`, `src/app/connexion/*`,
`src/app/api/auth/[...nextauth]/route.ts`, `scripts/mot-de-passe.ts`.

**Produces:** `exigerSession(): Promise<void>` (renvoie vers `/connexion`), `hacher(mdp)`, `verifier(mdp, empreinte)`.

- [ ] Tests : bon et mauvais mot de passe ; empreinte abîmée refusée sans erreur ; 6e essai bloqué, débloqué après
      15 minutes. Bout en bout : toute page renvoie à la connexion sans session ; une action sans session est refusée.
- [ ] CSP avec nonce, en-têtes de sécurité. Commit.

### Task 6 : Coquille

**Files:** `src/app/globals.css`, `src/app/(intranet)/layout.tsx`, `src/composants/{navigation,case,niveau,icones}.tsx`.

- [ ] Couleurs et polices de la maquette en variables, thèmes sombre et clair par cookie, menu à gauche puis en bas sur
      téléphone. Contrastes AA mesurés dans les deux thèmes. Commit.

### Task 7 : Tableau de bord

**Files:** `src/app/(intranet)/page.tsx`, `src/composants/tableau/*`, `scripts/demo.ts` (base d'exemple en semaine 6).

- [ ] Bout en bout : cocher « fait » ajoute 10 XP et survit au rechargement ; « appris » fait apparaître la révision le
      lendemain ; réseau coupé, la case revient et un message s'affiche ; page correcte le 23 décembre 2026 et en 2028.
- [ ] Comparer à la maquette sur captures, sombre et clair, 1440 et 390 px. Commit.

### Task 8 : Parcours

**Files:** `src/app/(intranet)/parcours/page.tsx`, `src/composants/parcours/*`.

- [ ] Bout en bout : `/parcours?c=NET-1` ouvre le panneau ; le niveau 3 demande une preuve ; il ajoute 50 XP ; le jalon et
      les projets se cochent ; tout se fait au clavier. Commit.

### Task 9 : Tâches

**Files:** `src/app/(intranet)/taches/page.tsx`, `src/composants/taches/*`.

- [ ] Bout en bout : changer de semaine ; ajouter, modifier, reporter, supprimer ; titre de 200 caractères sans
      débordement à 360 px. Commit.

### Task 10 : Téléphone, export, mise en ligne

**Files:** `src/app/manifest.ts`, icônes, `src/app/api/export/route.ts`, `vercel.json`, `README.md`, `.github/workflows/ci.yml`.

- [ ] Installable sur l'écran d'accueil ; export JSON réservé à la session ; axe sans erreur sur chaque page et thème.
- [ ] Construction de production, suite complète, relecture finale, commit.
- [ ] Mise en ligne : comptes de Julien requis (GitHub, Vercel, Turso).
