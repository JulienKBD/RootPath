import { ajouterJours, jourEtMois, lundiDe, type Jour } from './dates'

function nomDeSemaine(lundi: Jour, aujourdhui: Jour): string {
  const courant = lundiDe(aujourdhui)
  if (lundi === courant) return 'Cette semaine'
  if (lundi === ajouterJours(courant, -7)) return 'La semaine dernière'
  return `Semaine du ${jourEtMois(lundi)}`
}

/** Regroupe par semaine, dans l'ordre reçu : trier avant, du plus récent au plus ancien. */
export function parSemaine<T>(
  elements: readonly T[],
  jourDe: (element: T) => Jour,
  aujourdhui: Jour,
): { lundi: Jour; nom: string; elements: T[] }[] {
  const semaines = new Map<Jour, T[]>()
  for (const element of elements) {
    const lundi = lundiDe(jourDe(element))
    semaines.set(lundi, [...(semaines.get(lundi) ?? []), element])
  }
  return [...semaines].map(([lundi, siens]) => ({
    lundi,
    nom: nomDeSemaine(lundi, aujourdhui),
    elements: siens,
  }))
}
