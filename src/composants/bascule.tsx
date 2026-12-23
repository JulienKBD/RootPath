'use client'

import { useOptimistic, useTransition } from 'react'
import type { Reponse } from '@/donnees/actions'
import { useAnnonce } from './annonces'
import { envoyer } from './envoyer'
import { Icone } from './icones'

type Props = {
  libelle: string
  /** Ce que lit un lecteur d'écran : « Fait : Scanner ton labo ». */
  description: string
  actif: boolean
  action: (voulu: boolean) => Promise<Reponse>
}

/** Répond tout de suite au clic, puis revient en arrière si l'enregistrement échoue. */
export function Bascule({ libelle, description, actif, action }: Props) {
  const [vu, setVu] = useOptimistic(actif)
  const [, demarrer] = useTransition()
  const annoncer = useAnnonce()

  function changer(voulu: boolean) {
    demarrer(async () => {
      setVu(voulu)
      const reponse = await envoyer(() => action(voulu))
      if (!reponse.ok) annoncer(reponse.erreur, true)
      else if (reponse.message) annoncer(reponse.message)
    })
  }

  return (
    <label className="pastille">
      <input
        type="checkbox"
        checked={vu}
        onChange={(evenement) => changer(evenement.target.checked)}
        aria-label={`${libelle} : ${description}`}
      />
      <span className="coche">
        <Icone nom="coche" width="14" height="14" strokeWidth="3.5" />
      </span>
      {libelle}
    </label>
  )
}
