import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { actualiserVeille } from '@/donnees/veille'

export const maxDuration = 60

/**
 * Cherche les nouveautés. Une route plutôt qu'une action serveur : Next exécute les actions l'une après l'autre,
 * et une tâche cochée pendant la recherche attendrait la fin du téléchargement pour être enregistrée.
 */
export async function POST(requete: Request) {
  await exigerSession()
  const forcer = new URL(requete.url).searchParams.has('forcer')
  return Response.json({ nouveaux: await actualiserVeille(await jourActuel(), { forcer }) })
}
