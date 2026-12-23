'use client'

import { useEffect, useRef } from 'react'
import { useAccueilDesAnnonces } from './annonces'
import { Icone } from './icones'

type Props = {
  ouvert: boolean
  fermer: () => void
  titre: string
  children: React.ReactNode
}

/** Vrai si le pointeur est sur le fond, et non dans la marge du panneau. */
function aCote(evenement: React.PointerEvent | React.MouseEvent): boolean {
  if (evenement.target !== evenement.currentTarget) return false
  const { left, right, top, bottom } = evenement.currentTarget.getBoundingClientRect()
  const { clientX, clientY } = evenement
  return clientX < left || clientX > right || clientY < top || clientY > bottom
}

/**
 * Une boîte de dialogue native : Échap, le fond et le bouton la ferment, et le clavier y reste. Le champ marqué
 * data-premier, s'il y en a un, reçoit le curseur.
 */
export function Panneau({ ouvert, fermer, titre, children }: Props) {
  const boite = useRef<HTMLDialogElement>(null)
  const appuiACote = useRef(false)
  const accueillir = useAccueilDesAnnonces()

  useEffect(() => {
    const dialogue = boite.current!
    if (ouvert && !dialogue.open) {
      dialogue.showModal()
      const premier = dialogue.querySelector<HTMLElement>('[data-premier]')
      // Sans champ à remplir, viser le panneau : sinon le navigateur entoure le bouton Fermer.
      ;(premier ?? dialogue).focus()
    }
    if (!ouvert && dialogue.open) dialogue.close()
    // Un panneau ouvert recouvre toute la page : les messages s'affichent dedans.
    accueillir(ouvert ? dialogue : null)
  }, [ouvert, accueillir])

  useEffect(() => () => accueillir(null), [accueillir])

  return (
    <dialog
      ref={boite}
      className="panneau outline-none"
      tabIndex={-1}
      aria-label={titre}
      onClose={() => {
        // Fermé par Échap. Les autres chemins ont déjà prévenu.
        if (ouvert) fermer()
      }}
      onPointerDown={(evenement) => {
        appuiACote.current = aCote(evenement)
      }}
      onClick={(evenement) => {
        if (appuiACote.current && aCote(evenement)) fermer()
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
