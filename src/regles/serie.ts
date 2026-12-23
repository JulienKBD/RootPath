import { SEMAINES_NEUTRES } from '@/contenu/phases'

/** Le mode minimum de la feuille de route : 3 h. */
export const MINUTES_SERIE = 180

/**
 * Semaines d'affilée avec au moins 3 h de travail. La semaine en cours ne compte qu'une fois tenue, et les
 * semaines de pause prévues ne comptent que si elles sont travaillées.
 */
export function serie(
  minutes: ReadonlyMap<number, number>,
  semaine: number,
): { actuelle: number; meilleure: number } {
  let actuelle = 0
  let meilleure = 0
  for (let s = 1; s <= semaine; s++) {
    const tenue = (minutes.get(s) ?? 0) >= MINUTES_SERIE
    if (tenue) actuelle++
    else if (s !== semaine && !SEMAINES_NEUTRES.has(s)) actuelle = 0
    meilleure = Math.max(meilleure, actuelle)
  }
  return { actuelle, meilleure }
}
