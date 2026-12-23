import { COMPETENCES } from '@/contenu/competences'
import { aUneLecon } from '@/contenu/modules'
import type { Etat } from '@/donnees/lecture'
import type { Note } from '@/prisma/client'
import type { Jour } from './dates'
import { estOuvert, recentesDAbord } from './journal'
import { AUCUNE_REVISION, exerciceDu, type Etape } from './revisions'

/** Tout ce que montre le panneau d'une compétence. */
export type Fiche = {
  code: string
  titre: string
  critere: string
  /** Une leçon et un quiz existent pour cette compétence. */
  lecon: boolean
  niveau: number
  preuve: string | null
  etape: Etape
  reviserLe: Jour | null
  expliqueeLe: Jour | null
  /** Jour où refaire un exercice pour garder le niveau 3. */
  exerciceLe: Jour | null
  confirmeeLe: Jour | null
  historique: { niveau: number; le: Jour }[]
  taches: { id: number; titre: string; semaine: number; faite: boolean }[]
  journal: { id: number; titre: string; etat: 'ouvert' | 'résolu' | 'note' }[]
}

export function dresserFiches(etat: Etat, notes: readonly Note[]): Fiche[] {
  const journal = notes.toSorted(recentesDAbord)
  return COMPETENCES.map(({ code, titre, critere }) => {
    const ligne = etat.competences[code]
    return {
      code,
      titre,
      critere,
      lecon: aUneLecon(code),
      niveau: ligne?.niveau ?? 0,
      preuve: ligne?.preuve ?? null,
      etape: (ligne?.etape ?? AUCUNE_REVISION.etape) as Etape,
      reviserLe: ligne?.reviserLe ?? null,
      expliqueeLe: ligne?.expliqueeLe ?? null,
      exerciceLe: ligne ? exerciceDu(ligne) : null,
      confirmeeLe: ligne?.confirmeeLe ?? null,
      historique: etat.releves
        .filter((releve) => releve.competence === code)
        .map(({ niveau, le }) => ({ niveau, le }))
        .reverse(),
      taches: etat.taches
        .filter((tache) => tache.competence === code)
        .map(({ id, titre, semaine, faitLe }) => ({ id, titre, semaine, faite: faitLe !== null })),
      journal: journal
        .filter((note) => note.competence === code)
        .map((note) => ({
          id: note.id,
          titre: note.titre,
          etat: note.genre === 'note' ? 'note' : estOuvert(note) ? 'ouvert' : 'résolu',
        })),
    }
  })
}
