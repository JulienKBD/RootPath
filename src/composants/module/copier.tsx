'use client'

import { useAnnonce } from '../annonces'
import { Icone } from '../icones'

export function Copier({ texte }: { texte: string }) {
  const annoncer = useAnnonce()
  return (
    <button
      type="button"
      title="Copier"
      onClick={() =>
        navigator.clipboard.writeText(texte).then(
          () => annoncer('Copié.'),
          () => annoncer('Copie impossible : sélectionne le texte à la main.', true),
        )
      }
      className="absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-lg bg-fond text-doux hover:bg-creux hover:text-texte"
    >
      <Icone nom="copier" width="18" height="18" />
      <span className="sr-only">Copier ces commandes</span>
    </button>
  )
}
