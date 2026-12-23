'use client'

import { useId, useState } from 'react'
import type { Projet as TypeProjet } from '@/contenu/projets'
import { marquerProjet } from '@/donnees/actions'
import { insecables } from '@/regles/textes'
import { useAction } from '../action'
import { Icone } from '../icones'
import { Preuve } from './preuve'

type Props = { projet: TypeProjet; termine: { preuve: string } | null }

export function Projet({ projet, termine }: Props) {
  const [ouvert, setOuvert] = useState(false)
  const [enCours, lancer] = useAction()
  const champ = useId()

  const enregistrer = (fini: boolean, preuve: string | null) =>
    lancer(
      () => marquerProjet(projet.id, fini, preuve),
      (reponse) => reponse.ok && setOuvert(false),
    )

  return (
    <div
      className={`rounded-xl border px-4 py-3.5 ${termine ? 'border-vert bg-vert-fond' : 'border-trait bg-carte'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-64">
          <p className="font-semibold">{projet.nom}</p>
          <p className="mt-1 text-sm text-doux">
            {insecables(
              `Terminé quand : ${projet.fini.charAt(0).toLowerCase()}${projet.fini.slice(1)}.`,
            )}
          </p>
          {termine && (
            <p className="mt-2 text-sm wrap-anywhere">
              <Preuve texte={termine.preuve} />
            </p>
          )}
        </div>
        {termine ? (
          <button className="bouton" disabled={enCours} onClick={() => enregistrer(false, null)}>
            Rouvrir
          </button>
        ) : (
          <button
            className="bouton"
            aria-expanded={ouvert}
            onClick={() => setOuvert((avant) => !avant)}
          >
            {ouvert ? 'Annuler' : 'Terminer'}
          </button>
        )}
      </div>
      {ouvert && !termine && (
        <form
          className="mt-4 grid gap-2 border-t border-trait pt-4"
          onSubmit={(evenement) => {
            evenement.preventDefault()
            enregistrer(true, String(new FormData(evenement.currentTarget).get('preuve')))
          }}
        >
          <label htmlFor={champ} className="text-sm text-doux">
            {insecables(`Livrable : ${projet.livrable}. Où le trouver ?`)}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id={champ}
              name="preuve"
              className="champ min-w-0 flex-1 basis-56"
              placeholder="Lien du dépôt ou chemin du fichier"
              maxLength={2000}
              required
              autoFocus
            />
            <button className="bouton bouton-vert max-sm:w-full" disabled={enCours}>
              <Icone nom="coche" />
              Projet terminé
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
