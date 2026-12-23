import Link from 'next/link'
import { PHASES } from '@/contenu/phases'
import { SEMAINES } from '@/contenu/semaines'
import type { Tache } from '@/prisma/client'
import { insecables } from '@/regles/textes'

type Props = { taches: Tache[]; choisie: number; courante: number }

const GROUPES = [
  ...PHASES.slice(0, 3).map(({ id, titre, de, a }) => ({ id, titre, de, a })),
  { id: '', titre: 'Marge et déménagement', de: 21, a: 24 },
  ...PHASES.slice(3).map(({ id, titre, de, a }) => ({ id, titre, de, a })),
]

/** L'année entière, phase par phase. Seul le groupe de la semaine choisie est ouvert. */
export function ListeSemaines({ taches, choisie, courante }: Props) {
  const compter = (semaine: number) => {
    const siennes = taches.filter((tache) => tache.semaine === semaine)
    return { faites: siennes.filter((tache) => tache.faitLe).length, total: siennes.length }
  }

  return (
    <nav aria-label="Toutes les semaines" className="grid gap-2">
      {GROUPES.map(({ id, titre, de, a }) => {
        const semaines = SEMAINES.slice(de - 1, a)
        return (
          <details
            key={titre}
            // Le nom rend les groupes exclusifs ; la clé rouvre le bon quand on change de semaine.
            name="phases"
            open={choisie >= de && choisie <= a}
            className="group rounded-2xl border border-trait bg-carte"
          >
            <summary className="flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2.5 hover:bg-creux">
              <span className="etiquette w-6 shrink-0">{id}</span>
              <span className="min-w-0 flex-1 leading-snug font-medium">{titre}</span>
              <span className="etiquette shrink-0">{de === a ? `S${de}` : `S${de} à ${a}`}</span>
            </summary>
            <ol className="px-2 pb-2">
              {semaines.map(({ numero, mission }) => {
                const { faites, total } = compter(numero)
                return (
                  <li key={numero}>
                    <Link
                      href={`/taches?semaine=${numero}`}
                      aria-current={numero === choisie ? 'page' : undefined}
                      className="flex min-h-11 items-center gap-3 rounded-xl px-2 py-1.5 text-[0.9375rem] leading-snug text-doux hover:bg-creux hover:text-texte aria-[current=page]:bg-vert-fond aria-[current=page]:text-texte"
                    >
                      <span
                        className={`etiquette w-7 shrink-0 ${numero === courante ? 'font-semibold text-vert' : ''}`}
                      >
                        S{numero}
                        {numero === courante && <span className="sr-only"> (en cours)</span>}
                      </span>
                      <span className="min-w-0 flex-1">{insecables(mission)}</span>
                      {total > 0 && (
                        <span
                          className={`etiquette shrink-0 ${faites === total ? 'text-vert' : ''}`}
                        >
                          {faites}/{total}
                        </span>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </details>
        )
      })}
    </nav>
  )
}
