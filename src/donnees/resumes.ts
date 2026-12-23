import 'server-only'
import { semaineAffichee, type Jour } from '@/regles/dates'
import { base, Refus } from './base'
import type { SaisieResume } from './saisie'
import { marquerLus } from './veille'

/** La tâche de veille de la semaine, si elle reste à faire. */
async function cocherLaVeille(le: Jour): Promise<boolean> {
  const tache = await base.tache.findFirst({
    where: { semaine: semaineAffichee(le), genre: 'veille', faitLe: null },
    orderBy: { id: 'asc' },
  })
  if (!tache) return false
  await base.tache.update({ where: { id: tache.id }, data: { faitLe: le } })
  return true
}

/** id null : un nouveau résumé, qui marque son article comme lu et coche la veille de la semaine. */
export async function enregistrerResume(
  id: number | null,
  saisie: SaisieResume,
  article: number | null,
  le: Jour,
): Promise<{ id: number; tacheCochee: boolean }> {
  if (id !== null) {
    const { count } = await base.resume.updateMany({ where: { id }, data: saisie })
    if (count === 0) throw new Refus("Ce résumé n'existe plus : il a été supprimé ailleurs.")
    return { id, tacheCochee: false }
  }
  const cree = await base.resume.create({ data: { ...saisie, ecritLe: le } })
  if (article !== null) await marquerLus([article], le)
  return { id: cree.id, tacheCochee: await cocherLaVeille(le) }
}

export async function supprimerResume(id: number): Promise<void> {
  await base.resume.deleteMany({ where: { id } })
}
