import Link from 'next/link'
import type { Veille as TypeVeille } from '@/donnees/lecture-veille'
import { Actualisation } from '../veille/actualisation'
import { TitreCourt } from '../veille/titre'

const VISIBLES = 3

/** Les trois derniers titres à lire, comme sur la maquette. */
export function Veille({ veille }: { veille: TypeVeille }) {
  const { aLire, due, fraicheur, pannes, resumeDeLaSemaine } = veille
  return (
    <section className="carte" aria-labelledby="titre-veille">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="titre-veille" className="titre-carte">
          Veille
        </h2>
        <Link href="/veille" className="lien text-sm">
          Tout voir
        </Link>
      </div>
      {aLire.length > 0 ? (
        <ul className="mt-4">
          {aLire.slice(0, VISIBLES).map((article) => (
            <TitreCourt key={article.id} article={article} />
          ))}
        </ul>
      ) : (
        <p className="mt-1.5 mb-4 text-[0.9375rem] text-doux">
          {fraicheur
            ? 'Rien de nouveau à lire.'
            : pannes.length > 0
              ? 'Aucune source ne répond pour l’instant.'
              : 'Les premiers titres arrivent.'}
        </p>
      )}
      <div className="border-t border-trait pt-4">
        <p className="mb-1 text-[0.9375rem]">
          {resumeDeLaSemaine ? (
            'Résumé de la semaine écrit.'
          ) : (
            <Link href="/veille" className="lien">
              Résumé de la semaine à écrire
            </Link>
          )}
        </p>
        <Actualisation due={due} fraicheur={fraicheur} />
      </div>
    </section>
  )
}
