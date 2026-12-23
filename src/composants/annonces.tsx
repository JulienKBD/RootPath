'use client'

import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react'
import { Icone } from './icones'

type Annonce = { texte: string; erreur: boolean; cle: number }

const Contexte = createContext<(texte: string, erreur?: boolean) => void>(() => {})

/** Affiche un court message en bas de l'écran, lu aussi par les lecteurs d'écran. */
export const useAnnonce = () => use(Contexte)

export function Annonces({ children }: { children: React.ReactNode }) {
  const [annonce, setAnnonce] = useState<Annonce | null>(null)

  const annoncer = useCallback((texte: string, erreur = false) => {
    setAnnonce((precedente) => ({ texte, erreur, cle: (precedente?.cle ?? 0) + 1 }))
  }, [])

  useEffect(() => {
    if (!annonce) return
    const attente = setTimeout(() => setAnnonce(null), annonce.erreur ? 9000 : 3500)
    return () => clearTimeout(attente)
  }, [annonce])

  const visible = useMemo(
    () =>
      annonce && (
        <p
          key={annonce.cle}
          className={`annonce pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-black/25 ${
            annonce.erreur ? 'border-rouge bg-carte' : 'border-trait bg-creux'
          }`}
        >
          {annonce.erreur ? null : <Icone nom="coche" className="shrink-0 text-vert" />}
          <span>{annonce.texte}</span>
          <button
            type="button"
            onClick={() => setAnnonce(null)}
            className="-my-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-doux hover:text-texte"
          >
            <Icone nom="fermer" />
            <span className="sr-only">Fermer le message</span>
          </button>
        </p>
      ),
    [annonce],
  )

  return (
    <Contexte value={annoncer}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-8">
        <div role="status">{annonce?.erreur ? null : visible}</div>
        <div role="alert">{annonce?.erreur ? visible : null}</div>
      </div>
    </Contexte>
  )
}
