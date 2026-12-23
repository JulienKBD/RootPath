import 'server-only'
import { cache } from 'react'
import type { Note } from '@/prisma/client'
import type { Jour } from '@/regles/dates'
import { base, Refus } from './base'
import type { SaisieNote } from './saisie'

/** Tout le journal. Lu une seule fois par page. */
export const lireNotes = cache((): Promise<Note[]> => base.note.findMany())

/** id null : une nouvelle note. Renvoie son numéro. */
export async function enregistrerNote(
  id: number | null,
  saisie: SaisieNote,
  le: Jour,
): Promise<number> {
  if (id === null) {
    const note = { ...saisie, ecritLe: le, resoluLe: saisie.solution && le }
    return (await base.note.create({ data: note })).id
  }
  const [{ count }] = await base.$transaction([
    // Vider la solution rouvre le blocage.
    base.note.updateMany({
      where: { id },
      data: { ...saisie, ...(!saisie.solution && { resoluLe: null }) },
    }),
    base.note.updateMany({
      where: { id, solution: { not: null }, resoluLe: null },
      data: { resoluLe: le },
    }),
  ])
  if (count === 0) throw new Refus("Cette note n'existe plus : elle a été supprimée ailleurs.")
  return id
}

export async function resoudre(id: number, solution: string, le: Jour): Promise<void> {
  const { count } = await base.note.updateMany({
    where: { id, genre: 'blocage', solution: null },
    data: { solution, resoluLe: le },
  })
  if (count === 0) throw new Refus('Ce blocage a déjà été résolu, ou supprimé, ailleurs.')
}

export async function supprimerNote(id: number): Promise<void> {
  await base.note.deleteMany({ where: { id } })
}
