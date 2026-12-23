'use client'

import { useRouter } from 'next/navigation'
import { LIGNES_RESUME } from '@/contenu/resume'
import { enregistrerResume, supprimerResume } from '@/donnees/actions'
import type { SaisieResume } from '@/donnees/saisie'
import { Champ } from '../champ'
import { Formulaire } from '../formulaire'

type Props = {
  /** Résumé à corriger, ou null pour un nouveau. */
  id: number | null
  article: number | null
  depart: Partial<SaisieResume>
}

export function EditeurResume({ id, article, depart }: Props) {
  const router = useRouter()

  return (
    <Formulaire
      cle={`rootpath:resume:${id ?? 'nouveau'}:${article ?? 'libre'}`}
      enregistrer={(donnees) => enregistrerResume(id, article, donnees)}
      supprimer={id === null ? undefined : () => supprimerResume(id)}
      ensuite={() => router.push('/veille?vue=resumes')}
      className="grid gap-6"
    >
      {({ erreurs, pret }) => (
        <>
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
                  className="champ zone"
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
            disabled={!pret}
          >
            Enregistrer
          </button>
        </>
      )}
    </Formulaire>
  )
}
