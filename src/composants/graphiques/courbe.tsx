'use client'

import { PHASES } from '@/contenu/phases'
import { intervalle, NB_SEMAINES } from '@/regles/dates'
import { AxeDesMois, Bulle, useSemaineVisee } from './semaines'

type Props = {
  /** En pourcentage, à la fin de chaque semaine depuis le départ. */
  reelle: number[]
  prevue: number[]
  /** Page Progression : plus haute, et le tableau donne chaque semaine. */
  detaillee?: boolean
}

const PALIERS = [0, 50, 100]

const x = (semaine: number) => (100 * semaine) / NB_SEMAINES
const trace = (valeurs: number[]) =>
  valeurs.map((valeur, semaine) => `${semaine ? 'L' : 'M'}${x(semaine)} ${100 - valeur}`).join('')

/**
 * Deux dessins superposés : les tracés s'étirent avec la carte, les points et les textes gardent leur taille.
 */
export function Courbe({ reelle, prevue, detaillee = false }: Props) {
  const derniere = reelle.length - 1
  const [vue, gestes] = useSemaineVisee(derniere, (part) => Math.round(part * NB_SEMAINES))
  const hauteur = detaillee ? 'h-56 sm:h-80' : 'h-44'
  const lignes = detaillee
    ? prevue.map((_, semaine) => ({ cle: semaine, nom: `Semaine ${semaine}`, semaine })).slice(1)
    : PHASES.map(({ id, nom, a }) => ({ cle: id, nom, semaine: a }))
  const pourcent = (valeur: number | undefined) =>
    valeur === undefined ? 'à venir' : `${Math.round(valeur)} %`

  return (
    <figure className="mt-6">
      <div className="grid grid-cols-[2.5rem_1fr] text-[0.8125rem] text-doux">
        <svg className={`${hauteur} w-full overflow-visible font-mono`} aria-hidden="true">
          {PALIERS.map((palier) => (
            <text key={palier} x="0" y={`${100 - palier}%`} dy="4" className="fill-doux">
              {palier}%
            </text>
          ))}
        </svg>

        <div
          {...gestes}
          className={`relative cursor-crosshair touch-pan-y ${hauteur}`}
          aria-roledescription="courbe"
          aria-label="Maîtrise réelle et prévue, semaine par semaine. Flèches gauche et droite pour lire les valeurs."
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
            <Bulle semaine={vue}>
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
            </Bulle>
          )}
        </div>

        <span />
        <AxeDesMois />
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
              <th className="py-1.5 font-normal">{detaillee ? 'Fin de' : 'Fin de phase'}</th>
              <th className="py-1.5 text-right font-normal">Prévu</th>
              <th className="py-1.5 text-right font-normal">Réel</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map(({ cle, nom, semaine }) => (
              <tr key={cle} className="border-t border-trait">
                <th className="py-1.5 font-normal">{nom}</th>
                <td className="py-1.5 text-right font-mono">{pourcent(prevue[semaine])}</td>
                <td className="py-1.5 text-right font-mono">{pourcent(reelle[semaine])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
