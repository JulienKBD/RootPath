import 'server-only'
import { cache } from 'react'
import type { Competence, Tache } from '@/prisma/client'
import type { Jour } from '@/regles/dates'
import type { Releve } from '@/regles/maitrise'
import { base } from './base'

export type Etat = {
  taches: Tache[]
  competences: Record<string, Competence>
  releves: Releve[]
  /** Jour d'obtention, par phase. */
  jalons: Record<string, Jour>
  projets: Record<string, { termineLe: Jour; preuve: string }>
  certifications: Record<string, { obtenueLe: Jour; preuve: string }>
}

/** Tout l'état, en un aller-retour groupé avec la base. Lu une seule fois par page. */
export const lireEtat = cache(async (): Promise<Etat> => {
  const [taches, competences, releves, jalons, projets, certifications] = await base.$transaction([
    base.tache.findMany({ orderBy: [{ semaine: 'asc' }, { jour: 'asc' }, { id: 'asc' }] }),
    base.competence.findMany(),
    base.releve.findMany({ orderBy: { id: 'asc' } }),
    base.jalon.findMany(),
    base.projet.findMany(),
    base.certification.findMany(),
  ])
  return {
    taches,
    competences: Object.fromEntries(competences.map((ligne) => [ligne.code, ligne])),
    releves,
    jalons: Object.fromEntries(jalons.map(({ phase, atteintLe }) => [phase, atteintLe])),
    projets: Object.fromEntries(
      projets.map(({ id, termineLe, preuve }) => [id, { termineLe, preuve }]),
    ),
    certifications: Object.fromEntries(
      certifications.map(({ id, obtenueLe, preuve }) => [id, { obtenueLe, preuve }]),
    ),
  }
})
