'use client'

import { useActionState } from 'react'
import { seConnecter } from './actions'

export function FormulaireConnexion({ retour }: { retour: string }) {
  const [etat, envoyer, enCours] = useActionState(seConnecter, {})
  return (
    <form action={envoyer}>
      <input type="hidden" name="retour" value={retour} />
      <input type="text" autoComplete="username" value="rootpath" readOnly hidden />
      <label htmlFor="motDePasse">Mot de passe</label>
      <input
        id="motDePasse"
        name="motDePasse"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        aria-describedby={etat.erreur ? 'erreur' : undefined}
        aria-invalid={Boolean(etat.erreur)}
      />
      {etat.erreur && (
        <p id="erreur" role="alert">
          {etat.erreur}
        </p>
      )}
      <button disabled={enCours}>{enCours ? 'Connexion…' : 'Se connecter'}</button>
    </form>
  )
}
