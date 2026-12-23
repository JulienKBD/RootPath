import { unstable_rethrow } from 'next/navigation'
import type { Reponse } from '@/donnees/actions'

const HORS_LIGNE = "Pas de connexion : rien n'a été enregistré. Réessaie."

/** Lance une action et transforme une coupure de réseau en message. */
export async function envoyer(action: () => Promise<Reponse>): Promise<Reponse> {
  try {
    return await action()
  } catch (erreur) {
    // Session expirée : Next renvoie vers la connexion en levant une exception à lui.
    unstable_rethrow(erreur)
    return { ok: false, erreur: HORS_LIGNE }
  }
}
