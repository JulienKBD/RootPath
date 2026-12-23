'use client'

import { useState } from 'react'
import { resoudreBlocage } from '@/donnees/actions'
import { Champ } from '../champ'
import { Formulaire } from '../formulaire'

type Props = {
  id: number
  titre: string
  /** Les autres boutons, à côté tant que le champ est fermé. */
  children: React.ReactNode
}

/** Écrire la solution sur place, sans quitter la page. */
export function JaiTrouve({ id, titre, children }: Props) {
  const [champ, setChamp] = useState<'ferme' | 'ouvert' | 'annule'>('ferme')

  if (champ !== 'ouvert')
    return (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          className="bouton border-vert text-vert hover:bg-vert-fond"
          autoFocus={champ === 'annule'}
          onClick={() => setChamp('ouvert')}
        >
          J&apos;ai trouvé
          <span className="sr-only">: {titre}</span>
        </button>
        {children}
      </div>
    )

  return (
    <Formulaire
      cle={`rootpath:note:${id}:solution`}
      enregistrer={(donnees) => resoudreBlocage(id, donnees)}
      className="grid gap-3"
    >
      {({ erreurs, pret }) => (
        <>
          <Champ
            libelle="Ce qui a débloqué"
            aide="La commande ou l’idée, et pourquoi ça marche."
            erreur={erreurs.solution}
          >
            {(attributs) => (
              <textarea {...attributs} name="solution" rows={3} className="champ zone" autoFocus />
            )}
          </Champ>
          <div className="flex flex-wrap gap-2">
            <button className="bouton bouton-vert" disabled={!pret}>
              Enregistrer
            </button>
            <button type="button" className="bouton" onClick={() => setChamp('annule')}>
              Annuler
            </button>
          </div>
        </>
      )}
    </Formulaire>
  )
}
