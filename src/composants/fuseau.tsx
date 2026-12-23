'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

const UN_AN = 365 * 24 * 60 * 60
const ABSENCE = 30_000

/**
 * Transmet le fuseau de l'appareil au serveur, et rafraîchit la page au retour sur l'onglet : le jour a pu
 * changer, ou une tâche être cochée sur l'autre appareil.
 */
export function Fuseau({ connu }: { connu: string | undefined }) {
  const router = useRouter()

  useEffect(() => {
    const fuseau = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (fuseau === connu) return
    document.cookie = `fuseau=${encodeURIComponent(fuseau)}; path=/; max-age=${UN_AN}; samesite=lax`
    router.refresh()
  }, [connu, router])

  useEffect(() => {
    let parti = performance.now()
    const suivre = () => {
      if (document.visibilityState === 'hidden') parti = performance.now()
      else if (performance.now() - parti > ABSENCE) router.refresh()
    }
    document.addEventListener('visibilitychange', suivre)
    return () => document.removeEventListener('visibilitychange', suivre)
  }, [router])

  return null
}
