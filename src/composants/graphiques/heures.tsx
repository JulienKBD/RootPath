'use client'

import { SEMAINES_NEUTRES } from '@/contenu/phases'
import { intervalle, NB_SEMAINES } from '@/regles/dates'
import { MINUTES_SERIE } from '@/regles/serie'
import { duree } from '@/regles/textes'
import { AxeDesMois, Bulle, useSemaineVisee } from './semaines'

const OBJECTIF = 540
const REPERES = [
  { minutes: OBJECTIF, nom: '9 h' },
  { minutes: MINUTES_SERIE, nom: '3 h' },
]
const LARGEUR = 100 / NB_SEMAINES

/** Heures faites, une colonne par semaine. Pâle : sous les 3 h qui tiennent la série. */
export function Heures({ minutes, semaine }: { minutes: number[]; semaine: number }) {
  const [vue, gestes] = useSemaineVisee(semaine, (part) => Math.floor(part * NB_SEMAINES) + 1)
  const plafond = Math.max(OBJECTIF * 1.15, ...minutes)
  const y = (valeur: number) => 100 - (100 * valeur) / plafond
  const travaillees = minutes.flatMap((valeur, rang) => (valeur > 0 ? [rang + 1] : []))

  return (
    <figure className="mt-6">
      <div className="grid grid-cols-[2.5rem_1fr] text-[0.8125rem] text-doux">
        <svg className="h-48 w-full overflow-visible font-mono" aria-hidden="true">
          {REPERES.map(({ minutes: valeur, nom }) => (
            <text key={nom} x="0" y={`${y(valeur)}%`} dy="4" className="fill-doux">
              {nom}
            </text>
          ))}
        </svg>
        <div
          {...gestes}
          className="relative h-48 cursor-crosshair touch-pan-y"
          aria-roledescription="graphique en colonnes"
          aria-label="Heures faites, semaine par semaine. Flèches gauche et droite pour lire les valeurs."
        >
          <svg className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <line x1="0" x2="100%" y1="100%" y2="100%" className="stroke-trait" />
            {minutes.map((valeur, rang) => (
              <rect
                key={rang}
                x={`${(rang + 0.15) * LARGEUR}%`}
                width={`${0.7 * LARGEUR}%`}
                y={`${y(valeur)}%`}
                height={`${100 - y(valeur)}%`}
                rx="1.5"
                className={`fill-vert ${valeur < MINUTES_SERIE ? 'opacity-45' : ''}`}
              />
            ))}
            {REPERES.map(({ minutes: valeur, nom }) => (
              <line
                key={nom}
                x1="0"
                x2="100%"
                y1={`${y(valeur)}%`}
                y2={`${y(valeur)}%`}
                strokeWidth="1.5"
                strokeDasharray="6 4"
                className="stroke-doux"
              />
            ))}
            {vue !== null && (
              <rect
                x={`${(vue - 1) * LARGEUR}%`}
                width={`${LARGEUR}%`}
                height="100%"
                className="fill-texte opacity-10"
              />
            )}
          </svg>
          {vue !== null && (
            <Bulle semaine={vue}>
              <p className="text-doux">
                Semaine {vue}, {intervalle(vue)}
              </p>
              <p className="mt-1.5 font-semibold">
                {vue > semaine ? 'à venir' : duree(minutes[vue - 1]!)}
              </p>
              {SEMAINES_NEUTRES.has(vue) && <p>{SEMAINES_NEUTRES.get(vue)}</p>}
            </Bulle>
          )}
        </div>
        <span />
        <AxeDesMois />
      </div>
      <figcaption className="mt-3 text-sm text-doux">
        9 h : ton objectif. 3 h : ce qui tient ta série.
      </figcaption>
      {travaillees.length > 0 && (
        <details className="mt-2 text-sm">
          <summary className="lien inline-block py-1.5">Voir les chiffres</summary>
          <table className="mt-2 w-full text-left">
            <thead className="text-doux">
              <tr>
                <th className="py-1.5 font-normal">Semaine</th>
                <th className="py-1.5 text-right font-normal">Heures faites</th>
              </tr>
            </thead>
            <tbody>
              {travaillees.map((numero) => (
                <tr key={numero} className="border-t border-trait">
                  <th className="py-1.5 font-normal">
                    Semaine {numero}, {intervalle(numero)}
                  </th>
                  <td className="py-1.5 text-right font-mono">{duree(minutes[numero - 1]!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  )
}
