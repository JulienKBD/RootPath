'use client'

import { useEffect, useEffectEvent, useOptimistic, useRef } from 'react'
import type { Reponse } from '@/donnees/actions'
import { useAction } from './action'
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
  const [, lancer] = useAction()
  const laCase = useRef<HTMLInputElement>(null)

  const changer = (voulu: boolean) =>
    lancer(() => {
      setVu(voulu)
      return action(voulu)
    })

  // Sur un téléphone lent, on peut toucher la case avant que la page soit active : elle paraît cochée, mais
  // personne n'a rien enregistré. On le fait dès que possible.
  const rattraper = useEffectEvent(() => {
    const touchee = laCase.current!.checked
    if (touchee !== actif) changer(touchee)
  })
  useEffect(() => rattraper(), [])

  return (
    <label className="pastille">
      <input
        ref={laCase}
        type="checkbox"
        // Sinon Firefox remet l'ancien état des cases en rechargeant la page.
        autoComplete="off"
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
