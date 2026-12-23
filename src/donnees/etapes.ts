import 'server-only'
import { PHASES } from '@/contenu/phases'
import { PROJETS } from '@/contenu/projets'
import { CERTIFICATIONS } from '@/contenu/certifications'
import { estUnJour, type Jour } from '@/regles/dates'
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

/** obtenueLe à null : la retirer. */
export async function marquerCertification(
  id: string,
  obtenueLe: Jour | null,
  preuve: string | null,
  aujourdhui: Jour,
): Promise<void> {
  if (!CERTIFICATIONS.some((certification) => certification.id === id))
    throw new Refus('Cette certification est inconnue.')
  if (obtenueLe === null) {
    await base.certification.deleteMany({ where: { id } })
    return
  }
  if (!estUnJour(obtenueLe) || obtenueLe > aujourdhui)
    throw new Refus("Indique la date d'obtention, aujourd'hui au plus tard.")
  const texte = preuve?.trim()
  if (!texte) throw new Refus('Ajoute une preuve : le lien ou le chemin du certificat.')
  const etat = { obtenueLe, preuve: texte }
  await base.certification.upsert({ where: { id }, create: { id, ...etat }, update: etat })
}
