'use client'

import { useState } from 'react'
import type { Reponse } from '@/donnees/actions'
import { useAction } from './action'

type Props = {
  action: () => Promise<Reponse>
  ensuite: () => void
  className?: string
}

/** En deux temps : un toucher de travers n'efface rien. */
export function Supprimer({ action, ensuite, className = '' }: Props) {
  const [enCours, lancer] = useAction()
  const [aConfirmer, setAConfirmer] = useState(false)
  const supprimer = () => lancer(action, (reponse) => reponse.ok && ensuite())
  return (
    <button
      type="button"
      className={`bouton border-rouge text-rouge ${className}`}
      disabled={enCours}
      onClick={() => (aConfirmer ? supprimer() : setAConfirmer(true))}
    >
      {aConfirmer ? 'Supprimer pour de bon' : 'Supprimer'}
    </button>
  )
}
