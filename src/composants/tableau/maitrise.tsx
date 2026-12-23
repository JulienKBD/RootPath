import type { Bilan } from '@/regles/bilan'
import { Jauge } from '../jauge'
import { Courbe } from '../graphiques/courbe'

const POINTS = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

export function comparer(reel: number, prevu: number): string {
  const ecart = Math.round((reel - prevu) * 10) / 10
  if (Math.abs(ecart) < 1) return 'Pile dans le rythme prévu.'
  const points = `${POINTS.format(Math.abs(ecart))} ${Math.abs(ecart) < 2 ? 'point' : 'points'}`
  return ecart > 0 ? `${points} d'avance sur le prévu.` : `${points} sous le prévu.`
}

export function Maitrise({ bilan }: { bilan: Bilan }) {
  const { courbes, semaine, domaines, joursAvantDepart } = bilan
  const reel = courbes.reelle.at(-1)!
  return (
    <section className="carte" aria-labelledby="titre-maitrise">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="titre-maitrise" className="titre-carte">
          Maîtrise
        </h2>
        <p className="font-mono text-2xl leading-none font-medium">{Math.round(reel)} %</p>
      </div>
      <p className="mt-1.5 text-[0.9375rem] text-doux">
        {joursAvantDepart > 0
          ? 'La courbe démarre avec ton diagnostic de la semaine 1.'
          : comparer(reel, courbes.prevue[semaine]!)}
      </p>
      <Courbe reelle={courbes.reelle} prevue={courbes.prevue} />
      <dl className="mt-6 grid gap-3.5 text-[0.9375rem]">
        {domaines.map(({ nom, part }) => (
          <div key={nom} className="grid grid-cols-[8.75rem_1fr_2.75rem] items-center gap-3">
            <dt>{nom}</dt>
            <dd className="contents">
              <Jauge part={part} libelle={`${nom} : ${Math.round(part * 100)} %`} />
              <span className="text-right font-mono text-sm" aria-hidden="true">
                {Math.round(part * 100)}%
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
