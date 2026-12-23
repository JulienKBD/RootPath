import Link from 'next/link'
import type { Note } from '@/prisma/client'
import type { Jour } from '@/regles/dates'
import type { Niveaux } from '@/regles/maitrise'
import { Entree } from '../journal/entree'

const VISIBLES = 3

type Props = { ouverts: Note[]; niveaux: Niveaux; aujourdhui: Jour }

/** Ce qui résiste encore reste sous les yeux. Sans blocage, la carte disparaît. */
export function Blocages({ ouverts, niveaux, aujourdhui }: Props) {
  if (ouverts.length === 0) return null
  const reste = ouverts.length - VISIBLES
  return (
    <section className="carte" aria-labelledby="titre-blocages">
      <h2 id="titre-blocages" className="titre-carte flex items-baseline justify-between gap-4">
        Blocages ouverts
        <span className="font-mono text-doux">{ouverts.length}</span>
      </h2>
      <ul className="mt-5">
        {ouverts.slice(0, VISIBLES).map((note) => (
          <Entree
            key={note.id}
            note={note}
            niveau={niveaux[note.competence ?? ''] ?? 0}
            aujourdhui={aujourdhui}
          />
        ))}
      </ul>
      {reste > 0 && (
        <p className="mt-6 border-t border-trait pt-4">
          <Link href="/journal" className="lien inline-block py-1.5">
            Voir {reste === 1 ? "l'autre" : `les ${reste} autres`}
          </Link>
        </p>
      )}
    </section>
  )
}
