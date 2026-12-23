'use client'

import type { Reponse } from '@/donnees/actions'
import { useAction } from '../action'

type Props = {
  nom: string
  oui: string
  non: string
  action: (reussi: boolean) => Promise<Reponse>
}

export function Reponses({ nom, oui, non, action }: Props) {
  const [enCours, lancer] = useAction()
  const repondre = (reussi: boolean) => lancer(() => action(reussi))

  return (
    <div role="group" aria-label={nom} className="mt-auto grid grid-cols-2 gap-2 pt-3.5">
      <button
        className="bouton px-2 whitespace-nowrap"
        disabled={enCours}
        onClick={() => repondre(false)}
      >
        {non}
      </button>
      <button
        className="bouton border-vert px-2 whitespace-nowrap text-vert hover:bg-vert-fond"
        disabled={enCours}
        onClick={() => repondre(true)}
      >
        {oui}
      </button>
    </div>
  )
}
