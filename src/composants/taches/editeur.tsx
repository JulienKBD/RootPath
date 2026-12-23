'use client'

import { createContext, use, useCallback, useId, useMemo, useState } from 'react'
import { BRANCHES, competence } from '@/contenu/competences'
import { GENRES } from '@/contenu/genres'
import { enregistrerTache, reporterTache, supprimerTache } from '@/donnees/actions'
import type { ErreursTache } from '@/donnees/saisie'
import type { Tache } from '@/prisma/client'
import { intervalle, NB_SEMAINES } from '@/regles/dates'
import { useAction } from '../action'
import { Icone } from '../icones'
import { Panneau } from '../panneau'

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']

type Cible = { tache: Tache | null; semaine: number }
const Contexte = createContext<(cible: Cible) => void>(() => {})

/** Un seul panneau pour toute la page, pour ajouter comme pour modifier. */
export function Editeur({ children }: { children: React.ReactNode }) {
  const [cible, setCible] = useState<Cible | null>(null)
  const fermer = useCallback(() => setCible(null), [])
  const titre = cible?.tache ? 'Modifier la tâche' : 'Nouvelle tâche'
  return (
    <Contexte value={setCible}>
      {children}
      <Panneau ouvert={cible !== null} fermer={fermer} titre={titre}>
        {cible && (
          <>
            <h2 className="pt-1.5 text-2xl leading-tight font-bold tracking-[-0.02em]">{titre}</h2>
            <Formulaire key={cible.tache?.id ?? 'nouvelle'} {...cible} fermer={fermer} />
          </>
        )}
      </Panneau>
    </Contexte>
  )
}

export function BoutonAjouter({ semaine }: { semaine: number }) {
  const ouvrir = use(Contexte)
  return (
    <button className="bouton" onClick={() => ouvrir({ tache: null, semaine })}>
      <Icone nom="plus" />
      Ajouter une tâche
    </button>
  )
}

export function BoutonModifier({ tache }: { tache: Tache }) {
  const ouvrir = use(Contexte)
  return (
    <button
      className="grid size-11 place-items-center rounded-xl text-doux hover:bg-creux hover:text-texte"
      onClick={() => ouvrir({ tache, semaine: tache.semaine })}
    >
      <Icone nom="crayon" />
      <span className="sr-only">Modifier : {tache.titre}</span>
    </button>
  )
}

function Champ({
  libelle,
  erreur,
  children,
}: {
  libelle: string
  erreur?: string
  children: (attributs: {
    id: string
    'aria-invalid': boolean
    'aria-describedby': string | undefined
  }) => React.ReactNode
}) {
  const id = useId()
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-[0.9375rem] text-doux">
        {libelle}
      </label>
      {children({
        id,
        'aria-invalid': erreur !== undefined,
        'aria-describedby': erreur ? `${id}-erreur` : undefined,
      })}
      {erreur && (
        <p id={`${id}-erreur`} className="text-sm text-rouge">
          {erreur}
        </p>
      )}
    </div>
  )
}

function Formulaire({ tache, semaine, fermer }: Cible & { fermer: () => void }) {
  const [enCours, lancer] = useAction()
  const [erreurs, setErreurs] = useState<ErreursTache>({})
  const [aConfirmer, setAConfirmer] = useState(false)
  const semaines = useMemo(() => Array.from({ length: NB_SEMAINES }, (_, i) => i + 1), [])

  // onSubmit et non action : React viderait les champs après une erreur.
  function envoyer(evenement: React.SubmitEvent<HTMLFormElement>) {
    evenement.preventDefault()
    const donnees = new FormData(evenement.currentTarget)
    lancer(
      () => enregistrerTache(tache?.id ?? null, donnees),
      (reponse) => {
        if (reponse.ok) fermer()
        else setErreurs(reponse.erreurs ?? {})
      },
    )
  }

  const puisFermer = (reponse: { ok: boolean }) => {
    if (reponse.ok) fermer()
  }

  return (
    <>
      <form onSubmit={envoyer} noValidate className="mt-6 grid gap-5">
        <Champ libelle="Titre" erreur={erreurs.titre}>
          {(attributs) => (
            <input
              {...attributs}
              name="titre"
              className="champ"
              defaultValue={tache?.titre}
              autoComplete="off"
              data-premier={tache ? undefined : ''}
            />
          )}
        </Champ>
        <div className="grid grid-cols-2 gap-4">
          <Champ libelle="Type" erreur={erreurs.genre}>
            {(attributs) => (
              <select
                {...attributs}
                name="genre"
                className="champ"
                defaultValue={tache?.genre ?? 'lab'}
              >
                {Object.entries(GENRES).map(([valeur, nom]) => (
                  <option key={valeur} value={valeur}>
                    {nom}
                  </option>
                ))}
              </select>
            )}
          </Champ>
          <Champ libelle="Durée en minutes" erreur={erreurs.minutes}>
            {(attributs) => (
              <input
                {...attributs}
                name="minutes"
                type="number"
                inputMode="numeric"
                min={5}
                max={600}
                step={5}
                className="champ"
                defaultValue={tache?.minutes ?? 60}
              />
            )}
          </Champ>
        </div>
        <Champ libelle="Compétence visée" erreur={erreurs.competence}>
          {(attributs) => (
            <select
              {...attributs}
              name="competence"
              className="champ"
              defaultValue={tache?.competence ?? ''}
            >
              <option value="">Aucune</option>
              {BRANCHES.map(({ id, nom, codes }) => (
                <optgroup key={id} label={nom}>
                  {codes.map((code) => (
                    <option key={code} value={code}>
                      {code}, {competence(code)!.titre}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </Champ>
        <Champ libelle="Semaine" erreur={erreurs.semaine}>
          {(attributs) => (
            <select {...attributs} name="semaine" className="champ" defaultValue={semaine}>
              {semaines.map((numero) => (
                <option key={numero} value={numero}>
                  Semaine {numero}, {intervalle(numero)}
                </option>
              ))}
            </select>
          )}
        </Champ>
        <Champ libelle="Jour" erreur={erreurs.jour}>
          {(attributs) => (
            <select {...attributs} name="jour" className="champ" defaultValue={tache?.jour ?? ''}>
              <option value="">Quand tu veux</option>
              {JOURS.map((jour, rang) => (
                <option key={jour} value={rang + 1}>
                  {jour}
                </option>
              ))}
            </select>
          )}
        </Champ>
        <Champ libelle="Lien (facultatif)" erreur={erreurs.lien}>
          {(attributs) => (
            <input
              {...attributs}
              name="lien"
              type="url"
              inputMode="url"
              className="champ"
              placeholder="https://"
              defaultValue={tache?.lien ?? ''}
              autoComplete="off"
            />
          )}
        </Champ>
        <button className="bouton bouton-vert mt-1 w-full" disabled={enCours}>
          {tache ? 'Enregistrer' : 'Ajouter la tâche'}
        </button>
      </form>

      {tache && (
        <div className="mt-6 grid gap-2 border-t border-trait pt-6">
          {!tache.faitLe && tache.semaine < NB_SEMAINES && (
            <button
              className="bouton w-full"
              disabled={enCours}
              onClick={() => lancer(() => reporterTache(tache.id), puisFermer)}
            >
              Reporter à la semaine suivante
            </button>
          )}
          <button
            className="bouton w-full border-rouge text-rouge"
            disabled={enCours}
            onClick={() =>
              aConfirmer ? lancer(() => supprimerTache(tache.id), puisFermer) : setAConfirmer(true)
            }
          >
            {aConfirmer ? 'Supprimer pour de bon' : 'Supprimer'}
          </button>
        </div>
      )}
    </>
  )
}
