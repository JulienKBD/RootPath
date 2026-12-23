'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LIGNES_RESUME } from '@/contenu/resume'
import { enregistrerResume, supprimerResume } from '@/donnees/actions'
import type { ErreursResume, SaisieResume } from '@/donnees/saisie'
import { useAction } from '../action'
import { useAnnonce } from '../annonces'
import { Champ } from '../champ'

type Props = {
  /** Résumé à corriger, ou null pour un nouveau. */
  id: number | null
  article: number | null
  depart: Partial<SaisieResume>
}

/** Le stockage du navigateur peut être plein ou interdit : on fait alors sans. */
const brouillon = {
  lire(cle: string): Record<string, string> | null {
    try {
      return JSON.parse(localStorage.getItem(cle) ?? 'null')
    } catch {
      return null
    }
  },
  ecrire(cle: string, valeur: Record<string, string> | null) {
    try {
      if (valeur) localStorage.setItem(cle, JSON.stringify(valeur))
      else localStorage.removeItem(cle)
    } catch {}
  },
}

const champs = (formulaire: HTMLFormElement) =>
  Object.fromEntries([...new FormData(formulaire)].map(([nom, valeur]) => [nom, String(valeur)]))

export function EditeurResume({ id, article, depart }: Props) {
  const router = useRouter()
  const annoncer = useAnnonce()
  const [enCours, lancer] = useAction()
  const [erreurs, setErreurs] = useState<ErreursResume>({})
  const [aConfirmer, setAConfirmer] = useState(false)
  const formulaire = useRef<HTMLFormElement>(null)
  const cle = `rootpath:resume:${id ?? 'nouveau'}:${article ?? 'libre'}`

  useEffect(() => {
    const garde = brouillon.lire(cle)
    if (!garde) return
    for (const [nom, valeur] of Object.entries(garde)) {
      const champ = formulaire.current!.elements.namedItem(nom)
      if (champ instanceof HTMLInputElement || champ instanceof HTMLTextAreaElement)
        champ.value = valeur
    }
    annoncer('Brouillon retrouvé.')
  }, [annoncer, cle])

  // Aller à la première erreur. Dans un effet : avant, elle n'est pas forcément affichée.
  useEffect(() => {
    formulaire.current!.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [erreurs])

  const partir = () => {
    brouillon.ecrire(cle, null)
    router.push('/veille?vue=resumes')
  }

  return (
    <>
      <form
        ref={formulaire}
        noValidate
        className="grid gap-6"
        onInput={(evenement) => brouillon.ecrire(cle, champs(evenement.currentTarget))}
        onSubmit={(evenement) => {
          evenement.preventDefault()
          const donnees = new FormData(evenement.currentTarget)
          lancer(
            () => enregistrerResume(id, article, donnees),
            (reponse) => {
              if (reponse.ok) partir()
              else setErreurs(reponse.erreurs ?? {})
            },
          )
        }}
      >
        <Champ libelle="Titre" erreur={erreurs.titre}>
          {(attributs) => (
            <input
              {...attributs}
              name="titre"
              className="champ"
              defaultValue={depart.titre}
              autoComplete="off"
            />
          )}
        </Champ>
        {LIGNES_RESUME.map(({ nom, libelle, aide }) => (
          <Champ key={nom} libelle={libelle} aide={aide} erreur={erreurs[nom]}>
            {(attributs) => (
              <textarea
                {...attributs}
                name={nom}
                rows={2}
                className="champ field-sizing-content min-h-20 py-2.5 leading-relaxed"
                defaultValue={depart[nom]}
              />
            )}
          </Champ>
        ))}
        <Champ libelle="Lien (facultatif)" erreur={erreurs.lien}>
          {(attributs) => (
            <input
              {...attributs}
              name="lien"
              type="url"
              inputMode="url"
              className="champ"
              placeholder="https://"
              defaultValue={depart.lien ?? ''}
              autoComplete="off"
            />
          )}
        </Champ>
        <button
          className="bouton bouton-vert w-full sm:w-auto sm:justify-self-start"
          disabled={enCours}
        >
          Enregistrer
        </button>
      </form>
      {id !== null && (
        <div className="mt-6 border-t border-trait pt-6">
          <button
            className="bouton border-rouge text-rouge max-sm:w-full"
            disabled={enCours}
            onClick={() =>
              aConfirmer
                ? lancer(
                    () => supprimerResume(id),
                    (reponse) => reponse.ok && partir(),
                  )
                : setAConfirmer(true)
            }
          >
            {aConfirmer ? 'Supprimer pour de bon' : 'Supprimer'}
          </button>
        </div>
      )}
    </>
  )
}
