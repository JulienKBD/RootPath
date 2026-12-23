'use client'

import { createContext, use, useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icone } from './icones'

type Annonce = { texte: string; erreur: boolean; cle: number }

const Annoncer = createContext<(texte: string, erreur?: boolean) => void>(() => {})
const Accueillir = createContext<(hote: HTMLElement | null) => void>(() => {})

/** Affiche un court message en bas de l'écran, lu aussi par les lecteurs d'écran. */
export const useAnnonce = () => use(Annoncer)

/** Un panneau ouvert recouvre la page et la rend muette : il reçoit alors les messages chez lui. */
export const useAccueilDesAnnonces = () => use(Accueillir)

function Message({ annonce, fermer }: { annonce: Annonce; fermer: () => void }) {
  return (
    <p
      className={`annonce pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-black/25 ${
        annonce.erreur ? 'border-rouge bg-carte' : 'border-trait bg-creux'
      }`}
    >
      {annonce.erreur ? null : <Icone nom="coche" className="shrink-0 text-vert" />}
      <span>{annonce.texte}</span>
      <button
        type="button"
        onClick={fermer}
        className="-my-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-doux hover:text-texte"
      >
        <Icone nom="fermer" />
        <span className="sr-only">Fermer le message</span>
      </button>
    </p>
  )
}

export function Annonces({ children }: { children: React.ReactNode }) {
  const [annonce, setAnnonce] = useState<Annonce | null>(null)
  const [hote, setHote] = useState<HTMLElement | null>(null)
  const effacer = () => setAnnonce(null)

  const annoncer = useCallback((texte: string, erreur = false) => {
    setAnnonce((precedente) => ({ texte, erreur, cle: (precedente?.cle ?? 0) + 1 }))
  }, [])

  useEffect(() => {
    if (!annonce) return
    const attente = setTimeout(() => setAnnonce(null), annonce.erreur ? 9000 : 3500)
    return () => clearTimeout(attente)
  }, [annonce])

  const message = annonce && <Message key={annonce.cle} annonce={annonce} fermer={effacer} />
  // Les deux zones existent toujours : un lecteur d'écran n'annonce que ce qui change dans une zone connue.
  const zones = (
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-8">
      <div role="status">{annonce?.erreur ? null : message}</div>
      <div role="alert">{annonce?.erreur ? message : null}</div>
    </div>
  )

  return (
    <Accueillir value={setHote}>
      <Annoncer value={annoncer}>
        {children}
        {hote ? createPortal(zones, hote) : zones}
      </Annoncer>
    </Accueillir>
  )
}
