'use client'

import { useId, useState } from 'react'
import type { Certification as TypeCertification } from '@/contenu/certifications'
import { marquerCertification } from '@/donnees/actions'
import { jourEtMois, type Jour } from '@/regles/dates'
import { useAction } from '../action'
import { Icone } from '../icones'
import { Preuve } from '../parcours/preuve'

type Props = {
  certification: TypeCertification
  obtenue: { obtenueLe: Jour; preuve: string } | null
  aujourdhui: Jour
}

/** Noter qu'une certification est obtenue, avec sa date et sa preuve. */
export function Obtention({ certification, obtenue, aujourdhui }: Props) {
  const { id, nom, url } = certification
  const [ouvert, setOuvert] = useState(false)
  const [aConfirmer, setAConfirmer] = useState(false)
  const [enCours, lancer] = useAction()
  const champ = useId()

  if (obtenue)
    return (
      <div className="mt-4">
        <p className="text-[0.9375rem] wrap-anywhere">
          Obtenue le {jourEtMois(obtenue.obtenueLe)} {obtenue.obtenueLe.slice(0, 4)}.{' '}
          <Preuve texte={obtenue.preuve} />
        </p>
        <button
          className="bouton mt-3"
          disabled={enCours}
          onClick={() =>
            aConfirmer
              ? lancer(
                  () => marquerCertification(id, null, null),
                  () => setAConfirmer(false),
                )
              : setAConfirmer(true)
          }
        >
          {aConfirmer ? 'Retirer pour de bon' : 'Retirer'}
        </button>
      </div>
    )

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={url} target="_blank" rel="noopener noreferrer" className="bouton">
          Page officielle
          <Icone nom="sortie" width="18" height="18" />
          <span className="sr-only">de {nom} (nouvel onglet)</span>
        </a>
        <button
          className="bouton"
          aria-expanded={ouvert}
          onClick={() => setOuvert((avant) => !avant)}
        >
          {ouvert ? 'Annuler' : 'Obtenue'}
          <span className="sr-only">: {nom}</span>
        </button>
      </div>
      {ouvert && (
        <form
          className="mt-4 grid gap-4 border-t border-trait pt-4"
          onSubmit={(evenement) => {
            evenement.preventDefault()
            const donnees = new FormData(evenement.currentTarget)
            lancer(
              () =>
                marquerCertification(id, String(donnees.get('le')), String(donnees.get('preuve'))),
              (reponse) => reponse.ok && setOuvert(false),
            )
          }}
        >
          <div className="grid gap-1.5">
            <label htmlFor={`${champ}-le`} className="text-[0.9375rem] text-doux">
              Date d&apos;obtention
            </label>
            <input
              id={`${champ}-le`}
              name="le"
              type="date"
              className="champ"
              defaultValue={aujourdhui}
              max={aujourdhui}
              required
            />
          </div>
          <div className="grid gap-1.5">
            <label htmlFor={`${champ}-preuve`} className="text-[0.9375rem] text-doux">
              Lien ou chemin du certificat
            </label>
            <input
              id={`${champ}-preuve`}
              name="preuve"
              className="champ"
              maxLength={2000}
              autoComplete="off"
              required
            />
          </div>
          <button className="bouton bouton-vert" disabled={enCours}>
            Enregistrer
          </button>
        </form>
      )}
    </>
  )
}
