'use client'

import { useState } from 'react'
import { NB_SEMAINES } from '@/regles/dates'

const borner = (semaine: number) => Math.min(NB_SEMAINES, Math.max(1, semaine))

/** La semaine que l'on vise, à la souris, au doigt ou avec les flèches du clavier. */
export function useSemaineVisee(depart: number, position: (part: number) => number) {
  const [vue, setVue] = useState<number | null>(null)

  function viser(evenement: React.PointerEvent<HTMLDivElement>) {
    const { left, width } = evenement.currentTarget.getBoundingClientRect()
    setVue(borner(position((evenement.clientX - left) / width)))
  }

  const gestes = {
    tabIndex: 0,
    role: 'application',
    onPointerMove: viser,
    onPointerDown: viser,
    onPointerLeave: () => setVue(null),
    onBlur: () => setVue(null),
    onKeyDown(evenement: React.KeyboardEvent) {
      const pas = { ArrowLeft: -1, ArrowRight: 1 }[evenement.key]
      if (!pas) return
      evenement.preventDefault()
      setVue((avant) => borner((avant ?? depart) + pas))
    },
  }
  return [vue, gestes] as const
}

/** Semaines où commence un mois, pour des repères de temps familiers. */
const MOIS = [
  { nom: 'janv.', semaine: 0 },
  { nom: 'avr.', semaine: 12.5 },
  { nom: 'juil.', semaine: 25.5 },
  { nom: 'oct.', semaine: 38.6 },
]

export function AxeDesMois() {
  return (
    <svg width="100%" height="28" className="overflow-visible" aria-hidden="true">
      {MOIS.map(({ nom, semaine }) => (
        <text key={nom} x={`${(100 * semaine) / NB_SEMAINES}%`} y="22" className="fill-doux">
          {nom}
        </text>
      ))}
    </svg>
  )
}

/** Du côté opposé à la semaine visée, pour ne pas la cacher. */
export function Bulle({ semaine, children }: { semaine: number; children: React.ReactNode }) {
  return (
    <div
      role="status"
      className={`pointer-events-none absolute -top-2 z-10 w-44 rounded-xl border border-trait bg-creux p-3 text-texte shadow-lg shadow-black/20 ${
        semaine > NB_SEMAINES / 2 ? 'left-0' : 'right-0'
      }`}
    >
      {children}
    </div>
  )
}
