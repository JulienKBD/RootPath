'use client'

import { useTransition } from 'react'
import type { Reponse } from '@/donnees/actions'
import { useAnnonce } from './annonces'
import { envoyer } from './envoyer'

/** Lance une action et annonce son résultat. Renvoie aussi si elle est encore en cours. */
export function useAction() {
  const [enCours, demarrer] = useTransition()
  const annoncer = useAnnonce()

  function lancer(action: () => Promise<Reponse>, ensuite?: (reponse: Reponse) => void) {
    demarrer(async () => {
      const reponse = await envoyer(action)
      if (!reponse.ok) annoncer(reponse.erreur, true)
      else if (reponse.message) annoncer(reponse.message)
      ensuite?.(reponse)
    })
  }
  return [enCours, lancer] as const
}
