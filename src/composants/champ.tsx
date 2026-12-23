'use client'

import { useId } from 'react'

type Props = {
  libelle: string
  aide?: string
  erreur?: string
  children: (attributs: {
    id: string
    'aria-invalid': boolean
    'aria-describedby': string | undefined
  }) => React.ReactNode
}

/** Un champ avec son libellé, son aide et son erreur, reliés pour les lecteurs d'écran. */
export function Champ({ libelle, aide, erreur, children }: Props) {
  const id = useId()
  const descriptions = [aide && `${id}-aide`, erreur && `${id}-erreur`].filter(Boolean).join(' ')
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className={aide ? 'font-semibold' : 'text-[0.9375rem] text-doux'}>
        {libelle}
      </label>
      {aide && (
        <p id={`${id}-aide`} className="-mt-1 text-sm text-doux">
          {aide}
        </p>
      )}
      {children({
        id,
        'aria-invalid': erreur !== undefined,
        'aria-describedby': descriptions || undefined,
      })}
      {erreur && (
        <p id={`${id}-erreur`} className="text-sm text-rouge">
          {erreur}
        </p>
      )}
    </div>
  )
}
