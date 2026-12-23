import { unstable_rethrow } from 'next/navigation'
import type { Reponse } from '@/donnees/actions'

const ECHEC = "Le serveur n'a pas répondu : rien n'a été enregistré. Réessaie."

/** Lance une action et transforme une panne en message. Hors connexion, elle attend : voir hors-connexion.tsx. */
export async function envoyer(action: () => Promise<Reponse>): Promise<Reponse> {
  try {
    return await action()
  } catch (erreur) {
    // Session expirée : Next renvoie vers la connexion en levant une exception à lui.
    unstable_rethrow(erreur)
    return { ok: false, erreur: ECHEC }
  }
}
