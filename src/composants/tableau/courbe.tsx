'use client'

import { useState } from 'react'
import { PHASES } from '@/contenu/phases'
import { intervalle, NB_SEMAINES } from '@/regles/dates'

type Props = {
  /** En pourcentage, à la fin de chaque semaine depuis le départ. */
  reelle: number[]
  prevue: number[]
}

/** Semaines où commence un mois, pour des repères de temps familiers. */
const MOIS = [
  { nom: 'janv.', semaine: 0 },
  { nom: 'avr.', semaine: 12.5 },
  { nom: 'juil.', semaine: 25.5 },
  { nom: 'oct.', semaine: 38.6 },
]
const PALIERS = [0, 50, 100]

const x = (semaine: number) => (100 * semaine) / NB_SEMAINES
const trace = (valeurs: number[]) =>
  valeurs.map((valeur, semaine) => `${semaine ? 'L' : 'M'}${x(semaine)} ${100 - valeur}`).join('')

/**
 * Deux dessins superposés : les tracés s'étirent avec la carte, les points et les textes gardent leur taille.
 */
export function Courbe({ reelle, prevue }: Props) {
  const [vue, setVue] = useState<number | null>(null)
  const derniere = reelle.length - 1
  const pourcent = (valeur: number | undefined) =>
    valeur === undefined ? 'à venir' : `${Math.round(valeur)} %`

  function viser(evenement: React.PointerEvent<HTMLDivElement>) {
    const { left, width } = evenement.currentTarget.getBoundingClientRect()
    const semaine = Math.round(((evenement.clientX - left) / width) * NB_SEMAINES)
    setVue(Math.min(NB_SEMAINES, Math.max(1, semaine)))
  }

  function marcher(evenement: React.KeyboardEvent) {
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[evenement.key]
    if (!pas) return
    evenement.preventDefault()
    setVue((avant) => Math.min(NB_SEMAINES, Math.max(1, (avant ?? derniere) + pas)))
  }

  return (
    <figure className="mt-6">
      <div className="grid grid-cols-[2.5rem_1fr] text-[0.8125rem] text-doux">
        <svg width="100%" height="176" className="overflow-visible font-mono" aria-hidden="true">
          {PALIERS.map((palier) => (
            <text key={palier} x="0" y={`${100 - palier}%`} dy="4" className="fill-doux">
              {palier}%
            </text>
          ))}
        </svg>

        <div
          className="relative h-44 cursor-crosshair touch-pan-y"
          tabIndex={0}
          role="application"
          aria-roledescription="courbe"
          aria-label="Maîtrise réelle et prévue, semaine par semaine. Flèches gauche et droite pour lire les valeurs."
          onPointerMove={viser}
          onPointerDown={viser}
          onPointerLeave={() => setVue(null)}
          onKeyDown={marcher}
          onBlur={() => setVue(null)}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            fill="none"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {PALIERS.map((palier) => (
              <path
                key={palier}
                d={`M0 ${100 - palier}H100`}
                className="stroke-trait"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path
              d={trace(prevue)}
              className="stroke-doux"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={trace(reelle)}
              className="stroke-vert"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
            {vue !== null && (
              <path
                d={`M${x(vue)} 0V100`}
                className="stroke-trait-fort"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
          <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            {vue !== null && (
              <circle
                cx={`${x(vue)}%`}
                cy={`${100 - prevue[vue]!}%`}
                r="4"
                className="fill-doux stroke-carte"
                strokeWidth="2"
              />
            )}
            <circle
              cx={`${x(Math.min(vue ?? derniere, derniere))}%`}
              cy={`${100 - reelle[Math.min(vue ?? derniere, derniere)]!}%`}
              r="5"
              className="fill-vert stroke-carte"
              strokeWidth="2"
            />
          </svg>
          {vue !== null && (
            <div
              role="status"
              className={`pointer-events-none absolute -top-2 z-10 w-44 rounded-xl border border-trait bg-creux p-3 text-texte shadow-lg shadow-black/20 ${
                vue > NB_SEMAINES / 2 ? 'left-0' : 'right-0'
              }`}
            >
              <p className="text-doux">
                Semaine {vue}, {intervalle(vue)}
              </p>
              <p className="mt-1.5 flex items-center gap-2">
                <span className="h-0.5 w-4 rounded-full bg-vert" />
                <strong className="font-semibold">{pourcent(reelle[vue])}</strong> réel
              </p>
              <p className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-doux" />
                <strong className="font-semibold">{pourcent(prevue[vue])}</strong> prévu
              </p>
            </div>
          )}
        </div>

        <span />
        <svg width="100%" height="28" className="overflow-visible" aria-hidden="true">
          {MOIS.map(({ nom, semaine }) => (
            <text key={nom} x={`${x(semaine)}%`} y="22" className="fill-doux">
              {nom}
            </text>
          ))}
        </svg>
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-doux">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded-full bg-vert" /> Réel
        </span>
        <span className="flex items-center gap-2">
          <span className="w-5 border-t-2 border-dashed border-doux" /> Prévu
        </span>
      </figcaption>

      <details className="mt-2 text-sm">
        <summary className="lien inline-block py-1.5">Voir les chiffres</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-doux">
            <tr>
              <th className="py-1.5 font-normal">Fin de phase</th>
              <th className="py-1.5 text-right font-normal">Prévu</th>
              <th className="py-1.5 text-right font-normal">Réel</th>
            </tr>
          </thead>
          <tbody>
            {PHASES.map(({ id, nom, a }) => (
              <tr key={id} className="border-t border-trait">
                <th className="py-1.5 font-normal">{nom}</th>
                <td className="py-1.5 text-right font-mono">{pourcent(prevue[a])}</td>
                <td className="py-1.5 text-right font-mono">{pourcent(reelle[a])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
