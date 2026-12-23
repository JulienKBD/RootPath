import 'server-only'
import { PHASES } from '@/contenu/phases'
import { PROJETS } from '@/contenu/projets'
import type { Jour } from '@/regles/dates'
import { base, Refus } from './base'

export async function marquerJalon(phase: string, atteint: boolean, le: Jour): Promise<void> {
  if (!PHASES.some(({ id }) => id === phase)) throw new Refus('Cette phase est inconnue.')
  if (!atteint) await base.jalon.deleteMany({ where: { phase } })
  else await base.jalon.upsert({ where: { phase }, create: { phase, atteintLe: le }, update: {} })
}

export async function marquerProjet(
  id: string,
  termine: boolean,
  preuve: string | null,
  le: Jour,
): Promise<void> {
  if (!PROJETS.some((projet) => projet.id === id)) throw new Refus('Ce projet est inconnu.')
  if (!termine) {
    await base.projet.deleteMany({ where: { id } })
    return
  }
  const texte = preuve?.trim()
  if (!texte)
    throw new Refus('Terminer un projet demande une preuve : le lien ou le chemin du livrable.')
  await base.projet.upsert({
    where: { id },
    create: { id, termineLe: le, preuve: texte },
    update: { preuve: texte },
  })
}
