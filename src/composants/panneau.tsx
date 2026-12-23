'use client'

import { useEffect, useRef } from 'react'
import { Icone } from './icones'

type Props = {
  ouvert: boolean
  fermer: () => void
  titre: string
  children: React.ReactNode
}

/** Une boîte de dialogue native : Échap, le fond et le bouton la ferment, et le clavier y reste. */
export function Panneau({ ouvert, fermer, titre, children }: Props) {
  const boite = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogue = boite.current!
    if (ouvert && !dialogue.open) {
      dialogue.showModal()
      // Sinon le navigateur entoure le bouton Fermer dès l'ouverture.
      if (!dialogue.querySelector('[autofocus]')) dialogue.focus()
    }
    if (!ouvert && dialogue.open) dialogue.close()
  }, [ouvert])

  return (
    <dialog
      ref={boite}
      className="panneau outline-none"
      tabIndex={-1}
      aria-label={titre}
      onClose={fermer}
      onClick={(evenement) => {
        if (evenement.target === boite.current) fermer()
      }}
    >
      {ouvert && (
        <>
          <button
            type="button"
            onClick={fermer}
            className="float-right -mt-1.5 -mr-1.5 ml-3 grid size-11 place-items-center rounded-xl text-doux hover:bg-creux hover:text-texte"
          >
            <Icone nom="fermer" />
            <span className="sr-only">Fermer</span>
          </button>
          {children}
        </>
      )}
    </dialog>
  )
}
