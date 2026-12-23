'use client'

import { useId, useState } from 'react'
import { noterCompetence } from '@/donnees/actions'
import type { Fiche } from '@/regles/fiche'
import { NIVEAU_MAX } from '@/regles/maitrise'
import { useAction } from '../action'
import { Signal } from '../signal'
import { Preuve } from './preuve'

const NIVEAUX = [
  'Pas vu',
  "Je comprends et je sais l'expliquer",
  "Je l'ai fait avec un guide",
  "Je l'ai fait seul, avec une preuve",
]

/**
 * De 0 à 2, un toucher suffit : il y a 47 compétences à noter la première semaine. Atteindre le niveau 3, ou
 * le quitter, se confirme.
 */
export function ChoixNiveau({ fiche }: { fiche: Fiche }) {
  const { code, niveau, preuve } = fiche
  const [choix, setChoix] = useState(niveau)
  const [enCours, lancer] = useAction()
  const champ = useId()
  const aConfirmer = choix === NIVEAU_MAX ? niveau !== NIVEAU_MAX : niveau === NIVEAU_MAX

  function enregistrer(voulu: number, texte: string | null) {
    lancer(
      () => noterCompetence(code, voulu, texte),
      (reponse) => {
        if (!reponse.ok) setChoix(niveau)
      },
    )
  }

  function choisir(voulu: number) {
    setChoix(voulu)
    if (voulu !== NIVEAU_MAX && niveau !== NIVEAU_MAX) enregistrer(voulu, null)
  }

  return (
    <form
      className="mt-6"
      onSubmit={(evenement) => {
        evenement.preventDefault()
        const texte = new FormData(evenement.currentTarget).get('preuve')
        enregistrer(choix, texte === null ? null : String(texte))
      }}
    >
      <fieldset>
        <legend className="mb-2.5 font-semibold">Ton niveau</legend>
        <div className="grid gap-2">
          {NIVEAUX.map((texte, valeur) => (
            <label key={valeur} className="option">
              <input
                type="radio"
                name="niveau"
                value={valeur}
                checked={choix === valeur}
                disabled={enCours}
                onChange={() => choisir(valeur)}
                className="sr-only"
              />
              <span className="w-3 font-mono" aria-hidden="true">
                {valeur}
              </span>
              <span className="flex-1 text-[0.9375rem] leading-snug">{texte}</span>
              <span aria-hidden="true">
                <Signal niveau={valeur} taille={16} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {choix === NIVEAU_MAX && niveau !== NIVEAU_MAX && (
        <div className="mt-4 grid gap-2">
          <label htmlFor={champ} className="text-[0.9375rem]">
            Ta preuve : note, script ou capture
          </label>
          <input
            id={champ}
            name="preuve"
            defaultValue={preuve ?? ''}
            className="champ"
            placeholder="Lien ou chemin du fichier"
            maxLength={2000}
            required
            autoFocus
          />
        </div>
      )}
      {aConfirmer && (
        <button
          className={`bouton mt-3 w-full ${choix === NIVEAU_MAX ? 'bouton-vert' : ''}`}
          disabled={enCours}
        >
          {choix === NIVEAU_MAX ? 'Valider le niveau 3' : `Redescendre au niveau ${choix}`}
        </button>
      )}
      {niveau === NIVEAU_MAX && preuve && (
        <p className="mt-4 text-[0.9375rem] wrap-anywhere text-doux">
          Preuve : <Preuve texte={preuve} />
        </p>
      )}
    </form>
  )
}
