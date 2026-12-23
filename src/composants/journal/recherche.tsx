'use client'

import Form from 'next/form'
import { useEffect, useRef } from 'react'
import { competence } from '@/contenu/competences'
import type { Filtre } from '@/regles/journal'

/** Chercher change l'adresse : le résultat se partage, et le bouton retour l'annule. */
export function Recherche({ filtre, codes }: { filtre: Filtre; codes: string[] }) {
  const mots = useRef<HTMLInputElement>(null)
  const choix = useRef<HTMLSelectElement>(null)
  const { recherche, code } = filtre

  // Les champs suivent l'adresse, même quand on revient en arrière.
  useEffect(() => {
    mots.current!.value = recherche
    choix.current!.value = code ?? ''
  }, [recherche, code])

  return (
    <Form
      action="/journal"
      scroll={false}
      role="search"
      className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)_auto]"
    >
      <input
        ref={mots}
        type="search"
        name="q"
        aria-label="Chercher dans le journal"
        placeholder="Un mot, une commande"
        className="champ max-sm:col-span-2"
        defaultValue={recherche}
        maxLength={200}
        autoComplete="off"
      />
      <select
        ref={choix}
        name="c"
        aria-label="Compétence"
        className="champ"
        defaultValue={code ?? ''}
      >
        <option value="">Toutes les compétences</option>
        {codes.map((un) => (
          <option key={un} value={un}>
            {un}, {competence(un)!.titre}
          </option>
        ))}
      </select>
      <button className="bouton">Chercher</button>
    </Form>
  )
}
