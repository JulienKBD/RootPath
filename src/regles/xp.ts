export const XP = { tache: 10, acquise: 50, expliquee: 30, projet: 200 } as const

type Faits = { taches: number; acquises: number; expliquees: number; projets: number }

/** Recalculée à chaque affichage : décocher une tâche retire ses points. */
export const totalXp = (faits: Faits): number =>
  faits.taches * XP.tache +
  faits.acquises * XP.acquise +
  faits.expliquees * XP.expliquee +
  faits.projets * XP.projet

export const NIVEAUX = [
  { nom: 'Novice', seuil: 0 },
  { nom: 'Curieux', seuil: 100 },
  { nom: 'Initié', seuil: 250 },
  { nom: 'Scout', seuil: 500 },
  { nom: 'Pisteur', seuil: 800 },
  { nom: 'Analyste', seuil: 1200 },
  { nom: 'Chasseur', seuil: 1700 },
  { nom: 'Opérateur', seuil: 2300 },
  { nom: 'Auditeur', seuil: 3000 },
  { nom: 'Pentester', seuil: 3800 },
  { nom: 'Expert', seuil: 4700 },
  { nom: 'Root', seuil: 5700 },
]

export type NiveauAtteint = { numero: number; nom: string; seuil: number; prochain: number | null }

export function niveauPour(xp: number): NiveauAtteint {
  const rang = NIVEAUX.findLastIndex((niveau) => xp >= niveau.seuil)
  const { nom, seuil } = NIVEAUX[rang]!
  return { numero: rang + 1, nom, seuil, prochain: NIVEAUX[rang + 1]?.seuil ?? null }
}
