'use server'

import { AuthError } from 'next-auth'
import { signIn, TropDEssais } from '@/acces/auth'
import { cheminInterne } from '@/acces/requete'

export type EtatConnexion = { erreur?: string }

export async function seConnecter(
  _avant: EtatConnexion,
  formulaire: FormData,
): Promise<EtatConnexion> {
  try {
    await signIn('credentials', {
      motDePasse: formulaire.get('motDePasse'),
      redirectTo: cheminInterne(formulaire.get('retour')?.toString()),
    })
    return {}
  } catch (erreur) {
    if (erreur instanceof TropDEssais)
      return { erreur: `Trop d'essais. Réessaie dans ${erreur.minutes} min.` }
    if (erreur instanceof AuthError) return { erreur: 'Mot de passe incorrect.' }
    // Une connexion réussie passe aussi par ici : Next redirige en levant une exception.
    throw erreur
  }
}
