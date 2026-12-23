'use client'

import { useRouter } from 'next/navigation'
import { enregistrerNote, supprimerNote } from '@/donnees/actions'
import type { SaisieNote } from '@/donnees/saisie'
import type { Note } from '@/prisma/client'
import { Champ } from '../champ'
import { ChoixCompetence } from '../choix-competence'
import { Formulaire } from '../formulaire'

type Props = {
  /** Note à modifier, ou null pour une nouvelle. */
  id: number | null
  /** Nom du brouillon dans le navigateur. */
  cle: string
  depart: Partial<Omit<Note, 'genre'>> & Pick<SaisieNote, 'genre'>
}

const TEXTES = {
  blocage: [
    {
      nom: 'texte',
      libelle: 'Où ça coince',
      aide: 'Ce que tu as tapé, et ce que tu vois à la place de ce que tu attendais.',
    },
    {
      nom: 'essaye',
      libelle: 'Déjà essayé (facultatif)',
      aide: 'Même ce qui n’a rien donné : tu ne le referas pas.',
    },
    {
      nom: 'solution',
      libelle: 'Ce qui a débloqué',
      aide: 'Vide, le blocage reste ouvert et s’affiche sur ton tableau de bord.',
    },
  ],
  note: [
    { nom: 'texte', libelle: 'Ta note', aide: 'Une commande, une idée, une question à creuser.' },
  ],
} as const

export function EditeurNote({ id, cle, depart }: Props) {
  const router = useRouter()
  const { genre } = depart

  return (
    <Formulaire
      cle={cle}
      enregistrer={(donnees) => enregistrerNote(id, donnees)}
      supprimer={id === null ? undefined : () => supprimerNote(id)}
      ensuite={() => router.push('/journal')}
      className="grid gap-6"
    >
      {({ erreurs, pret }) => (
        <>
          <input type="hidden" name="genre" value={genre} />
          <Champ libelle={genre === 'note' ? 'Titre' : 'Sur quoi'} erreur={erreurs.titre}>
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
          <Champ libelle="Compétence" erreur={erreurs.competence}>
            {(attributs) => <ChoixCompetence {...attributs} depart={depart.competence} />}
          </Champ>
          {TEXTES[genre].map(({ nom, libelle, aide }) => (
            <Champ key={nom} libelle={libelle} aide={aide} erreur={erreurs[nom]}>
              {(attributs) => (
                <textarea
                  {...attributs}
                  name={nom}
                  rows={3}
                  className={`champ zone ${nom === 'texte' ? 'min-h-36' : ''}`}
                  defaultValue={depart[nom] ?? ''}
                />
              )}
            </Champ>
          ))}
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
