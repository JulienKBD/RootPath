'use client'

import { useOffline } from 'next/offline'

/** Next garde les actions en attente et les envoie au retour du réseau, tant que la page reste ouverte. */
export function HorsConnexion() {
  const coupe = useOffline()
  return (
    <div role="status">
      {coupe && (
        <p className="annonce fixed inset-x-0 top-0 z-50 border-b border-trait-fort bg-creux px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-center text-[0.9375rem]">
          Hors connexion. Garde la page ouverte : tout partira au retour du réseau.
        </p>
      )}
    </div>
  )
}
