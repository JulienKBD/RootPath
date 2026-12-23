import { expect, it } from 'vitest'
import { phraseDesRevisions, phraseDuJour } from '@/regles/seance'

// Semaine 6 : lundi 8 février au dimanche 14
const semaine = (...faites: number[]) =>
  [1, 2, 4, 6, 7].map((jour) => ({ jour, minutes: 90, faitLe: faites.includes(jour) ? 'x' : null }))

const LUNDI = '2027-02-08'
const MERCREDI = '2027-02-10'
const DIMANCHE = '2027-02-14'

it('annonce la séance du jour et sa durée', () => {
  expect(phraseDuJour(semaine(), LUNDI)).toBe("Aujourd'hui : 1 h 30 au programme.")
  const deuxLeMemeJour = [...semaine(), { jour: 1, minutes: 20, faitLe: null }]
  expect(phraseDuJour(deuxLeMemeJour, LUNDI)).toBe("Aujourd'hui : 1 h 50 au programme.")
})

it('dit quand on peut se reposer, et quand ça reprend', () => {
  expect(phraseDuJour(semaine(1, 2), MERCREDI)).toBe("Repos aujourd'hui. Prochaine séance demain.")
  expect(phraseDuJour(semaine(1), LUNDI)).toBe('Séance du jour faite. Prochaine séance demain.')
  expect(phraseDuJour(semaine(1, 2, 4), LUNDI)).toBe(
    'Séance du jour faite. Prochaine séance samedi.',
  )
})

it('rappelle sans gronder ce qui reste des jours passés', () => {
  expect(phraseDuJour(semaine(2, 4, 6, 7), DIMANCHE)).toBe(
    'Séance du jour faite. Il reste 1 h 30 des jours passés, si tu as le temps.',
  )
})

it('ferme la semaine quand tout est fait', () => {
  expect(phraseDuJour(semaine(1, 2, 4, 6, 7), DIMANCHE)).toBe('Semaine bouclée. Bien joué.')
})

it('tient compte des tâches sans jour précis', () => {
  const libre = [{ jour: null, minutes: 60, faitLe: null }]
  expect(phraseDuJour(libre, MERCREDI)).toBe('Il reste 1 h à placer quand tu veux cette semaine.')
})

it('ne dit rien quand rien n’est prévu', () => {
  expect(phraseDuJour([], MERCREDI)).toBeNull()
})

it('annonce les révisions dues, sans rien dire quand il n’y en a pas', () => {
  expect(phraseDesRevisions(0)).toBe('')
  expect(phraseDesRevisions(1)).toBe("1 révision t'attend.")
  expect(phraseDesRevisions(3)).toBe("3 révisions t'attendent.")
})
