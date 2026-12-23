import 'server-only'
import { competence as trouver } from '@/contenu/competences'
import type { Jour } from '@/regles/dates'
import { demarrer, exerciceDu, repondre, type Etape, type Revision } from '@/regles/revisions'
import { base, Refus } from './base'

export type Niveau = 0 | 1 | 2 | 3

function verifierCode(code: string) {
  if (!trouver(code)) throw new Refus('Cette compétence est inconnue.')
}

async function lire(code: string) {
  verifierCode(code)
  return base.competence.findUnique({ where: { code } })
}

/** Renvoie vrai si la compétence vient d'atteindre le niveau 3. */
export async function noterCompetence(
  code: string,
  niveau: Niveau,
  preuve: string | null,
  le: Jour,
): Promise<boolean> {
  const avant = await lire(code)
  const texte = preuve?.trim() || null
  if (niveau === 3 && !texte)
    throw new Refus('Le niveau 3 demande une preuve : une note, un script ou une capture.')

  if ((avant?.niveau ?? 0) === niveau) {
    if (avant && texte) await base.competence.update({ where: { code }, data: { preuve: texte } })
    return false
  }
  const etat = {
    niveau,
    acquiseLe: niveau === 3 ? le : null,
    confirmeeLe: null,
    ...(texte && { preuve: texte }),
  }
  await base.$transaction([
    base.competence.upsert({ where: { code }, create: { code, ...etat }, update: etat }),
    base.releve.create({ data: { competence: code, niveau, le } }),
  ])
  return niveau === 3
}

/** Renvoie la révision telle qu'elle est après la règle. */
async function appliquer(
  code: string,
  regle: (revision: Revision) => Revision,
): Promise<Revision> {
  const ligne = await lire(code)
  const avant: Revision = {
    etape: (ligne?.etape ?? 0) as Etape,
    reviserLe: ligne?.reviserLe ?? null,
    expliqueeLe: ligne?.expliqueeLe ?? null,
  }
  const apres = regle(avant)
  if (apres === avant) return avant
  if (!ligne)
    await base.competence.upsert({ where: { code }, create: { code, ...apres }, update: {} })
  // Sur l'état lu : la seconde réponse d'un double clic ne trouve plus rien à modifier.
  else await base.competence.updateMany({ where: { code, ...avant }, data: apres })
  return apres
}

export const demarrerRevision = (code: string, le: Jour): Promise<Revision> =>
  appliquer(code, (revision) => demarrer(revision, le))

export const repondreRevision = (code: string, reussi: boolean, le: Jour): Promise<Revision> =>
  appliquer(code, (revision) => repondre(revision, reussi, le))

/** Un quiz ne compte que si une révision est due. null : c'était un entraînement. */
export async function passerQuiz(
  code: string,
  reussi: boolean,
  le: Jour,
): Promise<Revision | null> {
  const due = (await lire(code))?.reviserLe
  if (!due || due > le) return null
  return repondreRevision(code, reussi, le)
}

/** Annule un premier rendez-vous jamais honoré, quand la tâche qui l'a lancé est décochée. */
export async function annulerRevisionLancee(code: string, reviserLe: Jour): Promise<void> {
  await base.competence.updateMany({
    where: { code, etape: 1, reviserLe },
    data: { etape: 0, reviserLe: null },
  })
}

export async function repondreExercice(code: string, reussi: boolean, le: Jour): Promise<void> {
  const ligne = await lire(code)
  const du = ligne && exerciceDu(ligne)
  if (!du || du > le) return
  if (reussi) await base.competence.update({ where: { code }, data: { confirmeeLe: le } })
  else await noterCompetence(code, 2, null, le)
}
