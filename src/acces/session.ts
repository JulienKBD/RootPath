import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { base } from '@/donnees/base'
import { auth, signOut } from './auth'

/**
 * Le numéro de la session en cours, ou null. Le cookie seul ne suffit pas : une copie, ou une réponse en retard
 * qui le remet dans le navigateur, survivrait à la déconnexion.
 */
export const sessionOuverte = cache(async (): Promise<string | null> => {
  const session = await auth()
  if (!session) return null
  const fermee = await base.sessionFermee.findUnique({ where: { id: session.id } })
  return fermee ? null : session.id
})

/** À appeler dans chaque page, action et route : le proxy ne suffit pas à protéger les données. */
export const exigerSession = cache(async (): Promise<void> => {
  if (!(await sessionOuverte())) redirect('/connexion')
})

export async function fermerSession(): Promise<void> {
  const id = await sessionOuverte()
  if (id) await base.sessionFermee.upsert({ where: { id }, create: { id }, update: {} })
  await signOut({ redirectTo: '/connexion' })
}
