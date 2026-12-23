'use client'

import { useSearchParams } from 'next/navigation'
import { useCallback } from 'react'

/** Vrai quand la fiche a été ouverte depuis la page : la fermer revient alors en arrière. */
let ouverteIci = false

/**
 * La fiche ouverte est dans l'adresse (?c=NET-1) : elle se partage, et le bouton retour du téléphone la ferme.
 */
export function useFicheOuverte() {
  const code = useSearchParams().get('c')

  const ouvrir = useCallback((voulu: string) => {
    const adresse = `/parcours?c=${voulu}`
    // D'une fiche à l'autre, on remplace : un seul retour suffit pour revenir à l'arbre.
    if (new URLSearchParams(window.location.search).has('c'))
      window.history.replaceState(null, '', adresse)
    else {
      ouverteIci = true
      window.history.pushState(null, '', adresse)
    }
  }, [])

  const fermer = useCallback(() => {
    if (!new URLSearchParams(window.location.search).has('c')) return
    if (ouverteIci) window.history.back()
    else window.history.replaceState(null, '', '/parcours')
    ouverteIci = false
  }, [])

  return { code, ouvrir, fermer }
}
