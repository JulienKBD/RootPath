'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

async function chercher(forcer: boolean): Promise<boolean> {
  try {
    const reponse = await fetch(`/api/veille${forcer ? '?forcer' : ''}`, { method: 'POST' })
    // Session expirée : la réponse est la page de connexion, pas du JSON.
    return reponse.ok && Boolean(reponse.headers.get('content-type')?.includes('json'))
  } catch {
    return false
  }
}

type Props = {
  /** La dernière recherche date trop : on relance dès l'ouverture. */
  due: boolean
  /** « Mis à jour il y a 2 h » */
  fraicheur: string | null
  bouton?: boolean
}

export function Actualisation({ due, fraicheur, bouton = false }: Props) {
  const router = useRouter()
  const [etat, setEtat] = useState<'repos' | 'en-cours' | 'echec'>(due ? 'en-cours' : 'repos')

  const terminer = useCallback(
    (reussi: boolean) => {
      setEtat(reussi ? 'repos' : 'echec')
      if (reussi) router.refresh()
    },
    [router],
  )

  useEffect(() => {
    if (due) void chercher(false).then(terminer)
  }, [due, terminer])

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p role="status" className="text-sm text-doux">
        {etat === 'en-cours'
          ? 'Recherche des nouveautés…'
          : etat === 'echec'
            ? 'La recherche a échoué. Les titres affichés peuvent dater.'
            : (fraicheur ?? 'Pas encore mis à jour')}
      </p>
      {bouton && (
        <button
          className="bouton"
          disabled={etat === 'en-cours'}
          onClick={() => {
            setEtat('en-cours')
            void chercher(true).then(terminer)
          }}
        >
          Actualiser
        </button>
      )}
    </div>
  )
}
