'use client'

import Link from 'next/link'
import type { Reponse } from '@/donnees/actions'
import { useAction } from '../action'

type Props = {
  nom: string
  oui: string
  non: string
  action: (reussi: boolean) => Promise<Reponse>
  /** Page du quiz, quand c'est lui qui fait foi. */
  quiz?: string
}

export function Reponses({ nom, oui, non, action, quiz }: Props) {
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
      {quiz ? (
        <Link
          href={quiz}
          className="bouton border-vert px-2 whitespace-nowrap text-vert hover:bg-vert-fond"
        >
          Passer le quiz
        </Link>
      ) : (
        <button
          className="bouton border-vert px-2 whitespace-nowrap text-vert hover:bg-vert-fond"
          disabled={enCours}
          onClick={() => repondre(true)}
        >
          {oui}
        </button>
      )}
    </div>
  )
}
