'use client'

import { toutMarquerLu } from '@/donnees/actions'
import { useAction } from '../action'

export function ToutLu({ ids }: { ids: number[] }) {
  const [enCours, lancer] = useAction()
  return (
    <button
      className="bouton mt-6"
      disabled={enCours}
      onClick={() => lancer(() => toutMarquerLu(ids))}
    >
      Tout marquer comme lu
    </button>
  )
}
