import type { Tache } from '@/prisma/client'
import { jourDeSemaine, joursDeLaSemaine, type Jour } from '@/regles/dates'
import type { Niveaux } from '@/regles/maitrise'
import { LigneTache } from './ligne-tache'

const JOURS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']

type Props = {
  semaine: number
  taches: Tache[]
  niveaux: Niveaux
  aujourdhui: Jour
  /** Ce que la page ajoute au bout de chaque ligne. */
  outils?: (tache: Tache) => React.ReactNode
}

/** Les tâches d'une semaine, jour par jour. Celles sans date sont à la fin. */
export function Jours({ semaine, taches, niveaux, aujourdhui, outils }: Props) {
  const dates = joursDeLaSemaine(semaine)
  const groupes = [1, 2, 3, 4, 5, 6, 7, null]
    .map((jour) => ({ jour, siennes: taches.filter((tache) => tache.jour === jour) }))
    .filter(({ siennes }) => siennes.length > 0)

  return (
    <ul className="grid">
      {groupes.map(({ jour, siennes }) => {
        const estAujourdhui = jour !== null && dates[jour - 1] === aujourdhui
        return (
          <li
            key={jour ?? 'libre'}
            aria-current={estAujourdhui ? 'date' : undefined}
            className="grid gap-x-5 gap-y-2.5 border-t border-trait py-5 last:pb-0 aria-[current=date]:-mx-3 aria-[current=date]:rounded-xl aria-[current=date]:border-transparent aria-[current=date]:bg-creux aria-[current=date]:px-3 aria-[current=date]:last:pb-5 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:aria-[current=date]:-mx-4 sm:aria-[current=date]:px-4 [[aria-current=date]+&]:border-transparent"
          >
            <p className="etiquette sm:pt-1">
              {jour === null ? (
                'à placer'
              ) : (
                <>
                  <span className={estAujourdhui ? 'font-semibold text-vert' : ''}>
                    {estAujourdhui ? 'auj.' : JOURS[jourDeSemaine(dates[jour - 1]!) - 1]}
                  </span>{' '}
                  {Number(dates[jour - 1]!.slice(8))}
                </>
              )}
            </p>
            <ul className="grid gap-5">
              {siennes.map((tache) => (
                <LigneTache
                  key={tache.id}
                  tache={tache}
                  niveau={niveaux[tache.competence ?? ''] ?? 0}
                  aOuvrir={estAujourdhui && !tache.faitLe && tache.genre !== 'veille'}
                >
                  {outils?.(tache)}
                </LigneTache>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
