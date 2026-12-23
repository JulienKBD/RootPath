import Link from 'next/link'
import { GENRES, type Genre } from '@/contenu/genres'
import { nomDuLien } from '@/contenu/liens'
import { aUneLecon } from '@/contenu/modules'
import { marquerAppris, marquerFait } from '@/donnees/actions'
import type { Tache } from '@/prisma/client'
import { duree, insecables, majuscule } from '@/regles/textes'
import { Bascule } from './bascule'
import { Icone } from './icones'
import { Code } from './signal'

type Props = {
  tache: Tache
  niveau: number
  /** Séance du jour encore à faire : son lien devient le bouton principal. */
  aOuvrir?: boolean
  /** Boutons propres à la page Tâches. */
  children?: React.ReactNode
}

export function LigneTache({ tache, niveau, aOuvrir = false, children }: Props) {
  const { id, titre, competence, lien, minutes } = tache
  const genre = GENRES[tache.genre as Genre]
  const lecon =
    ['lecon', 'fiche'].includes(tache.genre) && aUneLecon(competence)
      ? `/modules/${competence}`
      : null
  return (
    <li className="@container flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="leading-snug font-semibold wrap-anywhere">{insecables(titre)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-doux">
          {competence && <Code code={competence} niveau={niveau} />}
          <span>
            {genre} de {duree(minutes)}
          </span>
          {tache.genre === 'veille' && (
            <Link
              href="/veille"
              className="inline-flex min-h-6 items-center underline decoration-trait-fort underline-offset-4 hover:text-texte"
            >
              Ouvrir la veille
            </Link>
          )}
          {lecon && !aOuvrir && (
            <Link
              href={lecon}
              className="inline-flex min-h-6 items-center underline decoration-trait-fort underline-offset-4 hover:text-texte"
            >
              Lire la leçon
            </Link>
          )}
          {lien && tache.genre !== 'veille' && (!aOuvrir || lecon) && (
            <a
              href={lien}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-6 items-center gap-1 underline decoration-trait-fort underline-offset-4 hover:text-texte"
            >
              {majuscule(nomDuLien(lien))}
              <Icone nom="sortie" width="14" height="14" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          )}
        </div>
      </div>
      {/* Selon la place de la ligne, et non de l'écran : le lien est à côté des cases sous le titre, dessous à droite. */}
      <div
        className={`flex flex-wrap items-center @lg:flex-col @lg:items-end @lg:gap-y-1 ${children ? 'gap-x-2' : 'gap-x-4'}`}
      >
        <div className="flex items-center gap-2">
          <Bascule
            libelle="Fait"
            description={titre}
            actif={tache.faitLe !== null}
            action={marquerFait.bind(null, id)}
          />
          <Bascule
            libelle="Appris"
            description={titre}
            actif={tache.apprisLe !== null}
            action={marquerAppris.bind(null, id)}
          />
          {children}
        </div>
        <Link
          href={`/journal/ecrire?tache=${id}`}
          className="lien inline-flex min-h-9 items-center text-sm @lg:min-h-6"
        >
          {insecables('Blocage ?')}
          <span className="sr-only">Noter un blocage : {titre}</span>
        </Link>
      </div>
      {lecon && aOuvrir && (
        <Link href={lecon} className="bouton bouton-vert w-full sm:w-auto">
          Lire la leçon
        </Link>
      )}
      {lien && aOuvrir && !lecon && (
        <a
          href={lien}
          target="_blank"
          rel="noopener noreferrer"
          className="bouton bouton-vert w-full sm:w-auto"
        >
          Ouvrir {nomDuLien(lien)}
          <Icone nom="sortie" width="18" height="18" />
          <span className="sr-only">(nouvel onglet)</span>
        </a>
      )}
    </li>
  )
}
