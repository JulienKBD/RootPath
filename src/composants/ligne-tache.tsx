import { GENRES, type Genre } from '@/contenu/genres'
import { nomDuLien } from '@/contenu/liens'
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
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="leading-snug font-semibold wrap-anywhere">{insecables(titre)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-doux">
          {competence && <Code code={competence} niveau={niveau} />}
          <span>
            {genre} de {duree(minutes)}
          </span>
          {lien && !aOuvrir && (
            <a
              href={lien}
              target="_blank"
              rel="noopener noreferrer"
              className="-my-1.5 inline-flex items-center gap-1 py-1.5 underline decoration-trait-fort underline-offset-4 hover:text-texte"
            >
              {majuscule(nomDuLien(lien))}
              <Icone nom="sortie" width="14" height="14" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          )}
        </div>
      </div>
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
      {lien && aOuvrir && (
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
