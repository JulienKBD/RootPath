import { ajouterJours, jourDeSemaine, quand, type Jour } from './dates'
import { duree } from './textes'

type Prevue = { jour: number | null; minutes: number; faitLe: Jour | null }

const total = (taches: Prevue[]) => duree(taches.reduce((somme, { minutes }) => somme + minutes, 0))

/** Ce qu'il y a à faire en ouvrant l'application, en une phrase. null : rien n'est prévu cette semaine. */
export function phraseDuJour(taches: readonly Prevue[], aujourdhui: Jour): string | null {
  if (taches.length === 0) return null
  const restantes = taches.filter((tache) => !tache.faitLe)
  if (restantes.length === 0) return 'Semaine bouclée. Bien joué.'

  const numero = jourDeSemaine(aujourdhui)
  const duJour = restantes.filter((tache) => tache.jour === numero)
  if (duJour.length > 0) return `Aujourd'hui : ${total(duJour)} au programme.`

  const datees = restantes.flatMap(({ jour }) => jour ?? [])
  if (datees.length === 0)
    return `Il reste ${total(restantes)} à placer quand tu veux cette semaine.`

  const debut = taches.some(({ jour }) => jour === numero)
    ? 'Séance du jour faite.'
    : "Repos aujourd'hui."
  const suivants = datees.filter((jour) => jour > numero)
  if (suivants.length === 0)
    return `${debut} Il reste ${total(restantes)} des jours passés, si tu as le temps.`
  const prochaine = ajouterJours(aujourdhui, Math.min(...suivants) - numero)
  return `${debut} Prochaine séance ${quand(prochaine, aujourdhui)}.`
}

export function phraseDesRevisions(nombre: number): string {
  if (nombre === 0) return ''
  return nombre === 1 ? "1 révision t'attend." : `${nombre} révisions t'attendent.`
}
