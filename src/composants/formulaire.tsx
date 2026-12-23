'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Reponse } from '@/donnees/actions'
import { useAction } from './action'
import { Supprimer } from './supprimer'

type Valeurs = Record<string, string>
type Erreurs = NonNullable<Extract<Reponse, { ok: false }>['erreurs']>

/** Le stockage du navigateur peut être plein ou interdit : on fait alors sans. */
const brouillons = {
  lire(cle: string): Valeurs | null {
    try {
      return JSON.parse(localStorage.getItem(cle) ?? 'null')
    } catch {
      return null
    }
  },
  garder(cle: string, valeurs: Valeurs) {
    try {
      localStorage.setItem(cle, JSON.stringify(valeurs))
    } catch {}
  },
  /** Avec ceux qui en dépendent : « note:12 » emporte « note:12:solution ». */
  effacer(cle: string) {
    try {
      for (const nom of Object.keys(localStorage))
        if (nom === cle || nom.startsWith(`${cle}:`)) localStorage.removeItem(nom)
    } catch {}
  },
}

const sansSuite = () => () => {}

/** Le brouillon laissé la dernière fois. Lu une seule fois : ensuite, il change à chaque frappe. */
function useBrouillonLaisse(cle: string): Valeurs | null {
  const [lire] = useState(() => {
    let laisse: Valeurs | null | undefined
    return () => (laisse === undefined ? (laisse = brouillons.lire(cle)) : laisse)
  })
  return useSyncExternalStore(sansSuite, lire, () => null)
}

/** Faux dans la page telle qu'elle arrive du serveur, vrai dès qu'elle répond. */
const useChargee = () =>
  useSyncExternalStore(
    sansSuite,
    () => true,
    () => false,
  )

const valeurs = (formulaire: HTMLFormElement) =>
  Object.fromEntries([...new FormData(formulaire)].map(([nom, valeur]) => [nom, String(valeur)]))

const estUnChamp = (element: unknown) =>
  element instanceof HTMLInputElement ||
  element instanceof HTMLTextAreaElement ||
  element instanceof HTMLSelectElement

type Reglages = {
  /** Nom du brouillon dans ce navigateur : un par tâche, note ou article. */
  cle: string
  enregistrer: (donnees: FormData) => Promise<Reponse>
  /** Ajoute un bouton pour supprimer ce qu'on modifie. */
  supprimer?: () => Promise<Reponse>
  ensuite?: () => void
  className?: string
  /** Le bouton d'envoi reste inactif tant que `pret` est faux. */
  children: (etat: { erreurs: Erreurs; pret: boolean }) => React.ReactNode
}

/**
 * Un formulaire qui ne perd rien : son brouillon reste dans le navigateur jusqu'à l'enregistrement. Après un refus,
 * le curseur va au premier champ à reprendre.
 */
export function Formulaire(reglages: Reglages) {
  const { cle, enregistrer, supprimer, ensuite, className, children } = reglages
  const formulaire = useRef<HTMLFormElement>(null)
  const [enCours, lancer] = useAction()
  // Envoyé avant que la page réponde, le texte partirait dans l'adresse, et serait perdu.
  const pret = useChargee() && !enCours
  const [erreurs, setErreurs] = useState<Erreurs>({})
  const laisse = useBrouillonLaisse(cle)
  const [efface, setEfface] = useState(false)

  useEffect(() => {
    for (const [nom, valeur] of Object.entries(laisse ?? {})) {
      const champ = formulaire.current!.elements.namedItem(nom)
      if (estUnChamp(champ)) champ.value = valeur
    }
  }, [laisse])

  // Dans un effet : avant, le message d'erreur n'est pas forcément affiché.
  useEffect(() => {
    formulaire.current!.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [erreurs])

  function terminer() {
    brouillons.effacer(cle)
    ensuite?.()
  }

  function recommencer() {
    brouillons.effacer(cle)
    formulaire.current!.reset()
    setErreurs({})
    setEfface(true)
  }

  return (
    <>
      {/* Toujours là : un lecteur d'écran n'annonce que ce qui change dans une zone connue. */}
      <div role="status">
        {laisse && !efface && (
          <p className="mb-5 flex flex-wrap items-baseline gap-x-3 text-[0.9375rem] text-doux">
            Brouillon retrouvé.
            <button type="button" className="lien min-h-6" onClick={recommencer}>
              Effacer ce brouillon
            </button>
          </p>
        )}
      </div>
      {/* onSubmit et non action : React viderait les champs après une erreur. */}
      <form
        ref={formulaire}
        noValidate
        className={className}
        onInput={(evenement) => brouillons.garder(cle, valeurs(evenement.currentTarget))}
        onSubmit={(evenement) => {
          evenement.preventDefault()
          const donnees = new FormData(evenement.currentTarget)
          lancer(
            () => enregistrer(donnees),
            (reponse) => (reponse.ok ? terminer() : setErreurs(reponse.erreurs ?? {})),
          )
        }}
      >
        {children({ erreurs, pret })}
      </form>
      {supprimer && (
        <div className="mt-6 border-t border-trait pt-6">
          <Supprimer action={supprimer} ensuite={terminer} className="max-sm:w-full" />
        </div>
      )}
    </>
  )
}
