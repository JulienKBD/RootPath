import 'server-only'
import { SEMAINES_NEUTRES } from '@/contenu/phases'
import { ajouterJours, NB_SEMAINES, type Jour } from '@/regles/dates'
import { base, Refus } from './base'
import { annulerRevisionLancee, demarrerRevision } from './competences'
import type { SaisieTache } from './saisie'

const DISPARUE = "Cette tâche n'existe plus : elle a été supprimée sur un autre appareil."

async function lire(id: number) {
  const tache = await base.tache.findUnique({ where: { id } })
  if (!tache) throw new Refus(DISPARUE)
  return tache
}

/** Renvoie faux si rien n'a changé : cochée sur un autre appareil, la première date reste la bonne. */
export async function marquerFait(id: number, fait: boolean, le: Jour): Promise<boolean> {
  const { faitLe } = await lire(id)
  if (fait === Boolean(faitLe)) return false
  await base.tache.update({ where: { id }, data: { faitLe: fait ? le : null } })
  return true
}

/** Renvoie le code de la compétence si une première révision vient d'être programmée. */
export async function marquerAppris(
  id: number,
  appris: boolean,
  le: Jour,
): Promise<string | undefined> {
  const { apprisLe, competence } = await lire(id)
  if (appris === Boolean(apprisLe)) return
  await base.tache.update({ where: { id }, data: { apprisLe: appris ? le : null } })
  if (!competence) return
  if (appris) {
    const { etape, reviserLe } = await demarrerRevision(competence, le)
    return etape === 1 && reviserLe === ajouterJours(le, 1) ? competence : undefined
  }

  const memeJour = await base.tache.count({ where: { competence, apprisLe } })
  if (memeJour === 0) await annulerRevisionLancee(competence, ajouterJours(apprisLe!, 1))
}

export async function ajouterTache(saisie: SaisieTache): Promise<number> {
  const { id } = await base.tache.create({ data: saisie })
  return id
}

export async function modifierTache(id: number, saisie: SaisieTache): Promise<void> {
  const { count } = await base.tache.updateMany({ where: { id }, data: saisie })
  if (count === 0) throw new Refus(DISPARUE)
}

export async function supprimerTache(id: number): Promise<void> {
  await base.tache.deleteMany({ where: { id } })
}

/** Déplace à la prochaine semaine de travail et renvoie son numéro. */
export async function reporterTache(id: number): Promise<number> {
  const tache = await lire(id)
  let semaine = tache.semaine + 1
  while (SEMAINES_NEUTRES.has(semaine)) semaine++
  if (semaine > NB_SEMAINES) throw new Refus('Impossible de reporter : c’est la dernière semaine.')
  await base.tache.update({ where: { id }, data: { semaine } })
  return semaine
}
