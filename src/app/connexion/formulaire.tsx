'use client'

import { useActionState } from 'react'
import { seConnecter } from './actions'

export function FormulaireConnexion({ retour }: { retour: string }) {
  const [etat, envoyer, enCours] = useActionState(seConnecter, {})
  return (
    <form action={envoyer} className="mt-8 grid gap-2">
      <input type="hidden" name="retour" value={retour} />
      {/* Pour que le gestionnaire de mots de passe reconnaisse le site. */}
      <input type="text" autoComplete="username" value="rootpath" readOnly hidden />
      <label htmlFor="motDePasse" className="text-[0.9375rem] text-doux">
        Mot de passe
      </label>
      <input
        id="motDePasse"
        name="motDePasse"
        type="password"
        autoComplete="current-password"
        className="champ min-h-12 bg-carte"
        required
        autoFocus
        aria-describedby={etat.erreur ? 'erreur' : undefined}
        aria-invalid={Boolean(etat.erreur)}
      />
      <div role="alert">
        {etat.erreur && (
          <p id="erreur" className="text-[0.9375rem] text-rouge">
            {etat.erreur}
          </p>
        )}
      </div>
      <button className="bouton bouton-vert mt-2 min-h-12 w-full" disabled={enCours}>
        {enCours ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  )
}
