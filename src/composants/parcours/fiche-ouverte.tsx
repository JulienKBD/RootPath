'use client'

import { useSearchParams } from 'next/navigation'
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from 'react'

type Contexte = {
  code: string | null
  ouvrir: (code: string) => void
  fermer: () => void
}

const Partage = createContext<Contexte>({ code: null, ouvrir: () => {}, fermer: () => {} })

export const useFicheOuverte = () => use(Partage)

const codeDansLAdresse = () => new URLSearchParams(window.location.search).get('c')

/**
 * La fiche ouverte est dans l'adresse (?c=NET-1) : elle se partage, et le bouton retour du téléphone la ferme.
 * Elle est aussi gardée ici : lue seulement dans l'adresse, elle attendrait la fin d'un rafraîchissement en
 * cours avant de s'ouvrir.
 */
export function FicheOuverte({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState(useSearchParams().get('c'))
  /** Ouverte depuis la page : la fermer revient en arrière, sans laisser de trace dans l'historique. */
  const ouverteIci = useRef(false)

  useEffect(() => {
    const suivre = () => {
      ouverteIci.current = false
      setCode(codeDansLAdresse())
    }
    window.addEventListener('popstate', suivre)
    return () => window.removeEventListener('popstate', suivre)
  }, [])

  const ouvrir = useCallback((voulu: string) => {
    const adresse = `/parcours?c=${voulu}`
    // D'une fiche à l'autre, on remplace : un seul retour suffit pour revenir à l'arbre.
    if (codeDansLAdresse()) window.history.replaceState(null, '', adresse)
    else {
      window.history.pushState(null, '', adresse)
      ouverteIci.current = true
    }
    setCode(voulu)
  }, [])

  const fermer = useCallback(() => {
    setCode(null)
    if (!codeDansLAdresse()) return
    if (ouverteIci.current) window.history.back()
    else window.history.replaceState(null, '', '/parcours')
  }, [])

  const partage = useMemo(() => ({ code, ouvrir, fermer }), [code, ouvrir, fermer])
  return <Partage value={partage}>{children}</Partage>
}
