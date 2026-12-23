'use client'

import { useEffect, useRef } from 'react'
import type { NiveauAtteint } from '@/regles/xp'
import { useAnnonce } from '../annonces'
import { Jauge } from '../jauge'

type Props = { xp: number; niveau: NiveauAtteint; serie: number }

export function Compteurs({ xp, niveau, serie }: Props) {
  const annoncer = useAnnonce()
  const precedent = useRef(niveau.numero)

  useEffect(() => {
    if (niveau.numero > precedent.current)
      annoncer(`Niveau ${niveau.numero} : te voilà ${niveau.nom}.`)
    precedent.current = niveau.numero
  }, [annoncer, niveau])

  const { seuil, prochain } = niveau
  const chiffre = 'font-mono text-2xl leading-none font-medium tracking-tight sm:text-[1.75rem]'
  return (
    <div className="w-full sm:w-auto">
      <dl className="flex justify-between gap-x-4 whitespace-nowrap sm:gap-x-10">
        <div className="flex flex-col-reverse gap-1.5">
          <dt className="text-sm text-doux">{niveau.nom}</dt>
          <dd className={`${chiffre} text-vert`}>Niv. {niveau.numero}</dd>
        </div>
        <div className="flex flex-col-reverse gap-1.5">
          <dt className="text-sm text-doux">
            {prochain ? (
              <>
                prochain <span className="max-sm:hidden">niveau </span>: {prochain}
              </>
            ) : (
              'dernier niveau'
            )}
          </dt>
          <dd className={chiffre}>{xp} XP</dd>
        </div>
        <div className="flex flex-col-reverse gap-1.5">
          <dt className="text-sm text-doux">série en cours</dt>
          <dd className={chiffre}>{serie} sem.</dd>
        </div>
      </dl>
      <Jauge
        className="mt-4"
        part={prochain ? (xp - seuil) / (prochain - seuil) : 1}
        libelle={prochain ? `${prochain - xp} XP avant le niveau suivant` : 'Dernier niveau'}
      />
    </div>
  )
}
