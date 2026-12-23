import Link from 'next/link'
import type { Tache } from '@/prisma/client'
import type { Bilan } from '@/regles/bilan'
import { MINUTES_SERIE } from '@/regles/serie'
import { duree } from '@/regles/textes'
import { Jauge } from '../jauge'
import { Jours } from '../jours'

function etatDeLaSerie(faites: number, serie: number): string {
  if (faites >= MINUTES_SERIE) return 'Série assurée cette semaine.'
  return `Encore ${duree(MINUTES_SERIE - faites)} pour ${serie > 0 ? 'tenir' : 'lancer'} ta série.`
}

export function Semaine({ bilan, taches }: { bilan: Bilan; taches: Tache[] }) {
  const { semaine, aujourdhui, joursAvantDepart } = bilan
  const prevues = taches.reduce((somme, tache) => somme + tache.minutes, 0)
  const faites = bilan.minutes.get(semaine) ?? 0
  const base = Math.max(prevues, faites, MINUTES_SERIE)

  return (
    <section className="carte" aria-labelledby="titre-semaine">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="titre-semaine" className="titre-carte">
          {joursAvantDepart > 0 ? 'Ta première semaine' : 'Cette semaine'}
        </h2>
        {taches.length > 0 && (
          <p className="etiquette">
            <span className="text-texte">{duree(faites)}</span> sur {duree(prevues)}
          </p>
        )}
      </div>

      {taches.length > 0 ? (
        <>
          <Jauge
            className="mt-5"
            part={faites / base}
            repere={faites < MINUTES_SERIE ? MINUTES_SERIE / base : undefined}
            libelle={`${duree(faites)} faites sur ${duree(prevues)} prévues`}
          />
          <p className="mt-3 mb-5 text-sm text-doux">
            {etatDeLaSerie(faites, bilan.serie.actuelle)}
          </p>
          <Jours
            semaine={semaine}
            taches={taches}
            niveaux={bilan.niveaux}
            aujourdhui={aujourdhui}
          />
        </>
      ) : (
        <p className="mt-2 text-doux">
          Rien de prévu : c&apos;est fait pour. Tes révisions continuent, et si l&apos;envie te
          prend,{' '}
          <Link href={`/taches?semaine=${semaine}`} className="lien">
            ajoute une tâche
          </Link>
          .
        </p>
      )}
    </section>
  )
}
