import type { Metadata } from 'next'
import Link from 'next/link'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Courbe } from '@/composants/graphiques/courbe'
import { Heures } from '@/composants/graphiques/heures'
import { Jauge } from '@/composants/jauge'
import { Repartition } from '@/composants/progression/repartition'
import { Signal } from '@/composants/signal'
import { comparer } from '@/composants/tableau/maitrise'
import { lireEtat } from '@/donnees/lecture'
import { dresserBilan } from '@/regles/bilan'
import { NB_SEMAINES } from '@/regles/dates'
import { dresserProgression, PART_DE_PRATIQUE } from '@/regles/progression'
import { duree, insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Progression' }

const VISIBLES = 8

function ARenforcer({ liste }: { liste: ReturnType<typeof dresserProgression>['aRenforcer'] }) {
  return (
    <ul>
      {liste.map(({ code, titre, niveau }) => (
        <li key={code} className="border-t border-trait first:border-t-0">
          <Link
            href={`/parcours?c=${code}`}
            className="-mx-2 flex min-h-12 items-center gap-3 rounded-lg px-2 py-2 leading-snug hover:bg-creux"
          >
            <span className="etiquette w-14 shrink-0">{code}</span>
            <span className="min-w-0 flex-1">{titre}</span>
            <Signal niveau={niveau} taille={16} />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default async function Progression() {
  await exigerSession()
  const etat = await lireEtat()
  const bilan = dresserBilan(etat, await jourActuel())
  const { minutes, minutesPrevues, genres, pratique, xp, aRenforcer } = dresserProgression(
    etat,
    bilan,
  )
  const { courbes, semaine, joursAvantDepart } = bilan
  const reel = courbes.reelle.at(-1)!
  const parSemaine = Array.from({ length: NB_SEMAINES }, (_, i) => bilan.minutes.get(i + 1) ?? 0)
  const suite = aRenforcer.slice(VISIBLES)
  const chiffre = 'shrink-0 font-mono text-2xl leading-none font-medium whitespace-nowrap'

  return (
    <>
      <header>
        <p className="etiquette">~/progression</p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          Progression
        </h1>
        <p className="mt-2 text-doux">
          {joursAvantDepart > 0
            ? 'Tout se remplira tout seul, à mesure que tu coches et que tu te notes.'
            : `Semaine ${semaine} sur ${NB_SEMAINES}. ${comparer(reel, courbes.prevue[semaine]!)}`}
        </p>
      </header>

      <section className="carte mt-8" aria-labelledby="titre-maitrise">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="titre-maitrise" className="titre-carte">
            Maîtrise des 47 compétences
          </h2>
          <p className={chiffre}>{Math.round(reel)} %</p>
        </div>
        <Courbe reelle={courbes.reelle} prevue={courbes.prevue} detaillee />
      </section>

      <div className="mt-5 grid items-start gap-5 xl:mt-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-6">
        <div className="grid gap-5 xl:gap-6">
          <section className="carte" aria-labelledby="titre-heures">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="titre-heures" className="titre-carte">
                Heures par semaine
              </h2>
              <p className={chiffre}>{duree(minutes)}</p>
            </div>
            <p className="mt-1.5 mb-3 text-[0.9375rem] text-doux">
              sur les {duree(minutesPrevues)} de l&apos;année
            </p>
            <Jauge
              part={minutes / minutesPrevues}
              libelle={`${duree(minutes)} faites sur ${duree(minutesPrevues)}`}
            />
            <Heures minutes={parSemaine} semaine={semaine} />
          </section>

          <section className="carte" aria-labelledby="titre-renforcer">
            <h2 id="titre-renforcer" className="titre-carte">
              À renforcer
            </h2>
            <p className="mt-1.5 mb-3 text-[0.9375rem] text-doux">
              {aRenforcer.length > 0
                ? 'Dans les phases ouvertes, les plus faibles d’abord.'
                : 'Toutes les compétences ouvertes sont au niveau 3.'}
            </p>
            <ARenforcer liste={aRenforcer.slice(0, VISIBLES)} />
            {suite.length > 0 && (
              <details className="mt-3 border-t border-trait pt-3">
                <summary className="lien inline-block py-1.5 text-sm">
                  Voir {suite.length === 1 ? "l'autre" : `les ${suite.length} autres`}
                </summary>
                <ARenforcer liste={suite} />
              </details>
            )}
          </section>
        </div>

        <div className="grid gap-5 xl:gap-6">
          <section className="carte" aria-labelledby="titre-pratique">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="titre-pratique" className="titre-carte">
                Part de pratique
              </h2>
              {pratique !== null && <p className={chiffre}>{Math.round(pratique * 100)} %</p>}
            </div>
            <p className="mt-1.5 text-[0.9375rem] text-doux">
              {pratique === null
                ? 'Elle apparaîtra avec ta première tâche faite.'
                : pratique >= PART_DE_PRATIQUE
                  ? 'Au-dessus des 60 % visés.'
                  : insecables('Sous les 60 % visés : privilégie les labs.')}
            </p>
            {pratique !== null && (
              <>
                <Jauge
                  className="mt-4"
                  part={pratique}
                  repere={PART_DE_PRATIQUE}
                  libelle={`${Math.round(pratique * 100)} % de pratique, objectif 60 %`}
                />
                <Repartition
                  lignes={genres.map((genre) => ({
                    nom: genre.nom,
                    valeur: genre.minutes,
                    texte: duree(genre.minutes),
                  }))}
                />
              </>
            )}
          </section>

          <section className="carte" aria-labelledby="titre-xp">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="titre-xp" className="titre-carte">
                D&apos;où viennent tes XP
              </h2>
              <p className={chiffre}>{bilan.xp}</p>
            </div>
            <Repartition
              lignes={xp.map(({ nom, nombre, valeur, points }) => ({
                nom,
                valeur: points,
                texte: `${points} XP`,
                precision: `${nombre} × ${valeur}`,
              }))}
            />
          </section>
        </div>
      </div>
    </>
  )
}
