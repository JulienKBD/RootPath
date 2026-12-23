import { ajouterJours, type Jour } from './dates'

export type Etape = 0 | 1 | 2 | 3

export type Revision = {
  /** Révision en attente : 0 aucune, 1 = J+1, 2 = J+7, 3 = J+30. */
  etape: Etape
  reviserLe: Jour | null
  /** Jour où la troisième révision a été réussie : « je sais l'expliquer ». */
  expliqueeLe: Jour | null
}

export const AUCUNE_REVISION: Revision = { etape: 0, reviserLe: null, expliqueeLe: null }

export const LIBELLES_ETAPES = ['', 'J+1', 'J+7', 'J+30'] as const

/** De J+1 à J+7 il y a 6 jours, de J+7 à J+30 il y en a 23. */
const JOURS_APRES_REUSSITE = { 1: 6, 2: 23 } as const

const JOURS_AVANT_EXERCICE = 28

export function demarrer(revision: Revision, le: Jour): Revision {
  if (revision.etape !== 0 || revision.expliqueeLe) return revision
  return { etape: 1, reviserLe: ajouterJours(le, 1), expliqueeLe: null }
}

export function repondre(revision: Revision, reussi: boolean, le: Jour): Revision {
  const { etape, reviserLe } = revision
  // Pas encore due : c'est un double clic, ou la réponse d'un autre appareil déjà enregistrée.
  if (etape === 0 || !reviserLe || reviserLe > le) return revision
  if (!reussi) return { etape: 1, reviserLe: ajouterJours(le, 1), expliqueeLe: null }
  if (etape === 3) return { etape: 0, reviserLe: null, expliqueeLe: le }
  return {
    etape: etape === 1 ? 2 : 3,
    reviserLe: ajouterJours(le, JOURS_APRES_REUSSITE[etape]),
    expliqueeLe: null,
  }
}

/** Jour où refaire un exercice pour garder le niveau 3, ou null s'il n'y a rien à refaire. */
export function exerciceDu(competence: {
  niveau: number
  acquiseLe: Jour | null
  confirmeeLe: Jour | null
}): Jour | null {
  const { niveau, acquiseLe, confirmeeLe } = competence
  if (niveau !== 3 || !acquiseLe || confirmeeLe) return null
  return ajouterJours(acquiseLe, JOURS_AVANT_EXERCICE)
}
