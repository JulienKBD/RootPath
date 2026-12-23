'use client'

import { Icone } from '../icones'
import { Signal } from '../signal'
import { useFicheOuverte } from './fiche-ouverte'

type Props = { code: string; titre: string; niveau: number; expliquee: boolean }

export function Noeud({ code, titre, niveau, expliquee }: Props) {
  const { ouvrir } = useFicheOuverte()
  return (
    <a
      href={`/parcours?c=${code}`}
      onClick={(evenement) => {
        if (evenement.metaKey || evenement.ctrlKey || evenement.shiftKey) return
        evenement.preventDefault()
        ouvrir(code)
      }}
      data-niveau={niveau}
      className="noeud"
    >
      <span className="flex items-center gap-2 lg:justify-between">
        <span className="etiquette w-14 lg:w-auto">{code}</span>
        <span className="flex items-center gap-2">
          {expliquee && (
            <span className="text-vert" title="Je sais l'expliquer">
              <Icone nom="voix" width="16" height="16" />
              <span className="sr-only">je sais l&apos;expliquer</span>
            </span>
          )}
          <span className="max-lg:hidden">
            <Signal niveau={niveau} taille={16} />
          </span>
        </span>
      </span>
      <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug font-medium lg:mt-2 lg:block">
        {titre}
      </span>
      <span className="lg:hidden">
        <Signal niveau={niveau} taille={18} />
      </span>
    </a>
  )
}
