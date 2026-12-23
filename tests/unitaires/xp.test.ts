import { expect, it } from 'vitest'
import { NIVEAUX, niveauPour, totalXp } from '@/regles/xp'

it('applique le barème de la feuille de route', () => {
  expect(totalXp({ taches: 1, acquises: 0, expliquees: 0, projets: 0 })).toBe(10)
  expect(totalXp({ taches: 0, acquises: 1, expliquees: 0, projets: 0 })).toBe(50)
  expect(totalXp({ taches: 0, acquises: 0, expliquees: 1, projets: 0 })).toBe(30)
  expect(totalXp({ taches: 0, acquises: 0, expliquees: 0, projets: 1 })).toBe(200)
  expect(totalXp({ taches: 3, acquises: 2, expliquees: 1, projets: 1 })).toBe(360)
})

it('reprend la maquette : 620 XP, niveau 4, Scout, prochain à 800', () => {
  expect(niveauPour(620)).toEqual({ numero: 4, nom: 'Scout', seuil: 500, prochain: 800 })
})

it('change de niveau pile au seuil', () => {
  expect(niveauPour(0).numero).toBe(1)
  expect(niveauPour(99).numero).toBe(1)
  expect(niveauPour(100).numero).toBe(2)
  expect(niveauPour(799).numero).toBe(4)
  expect(niveauPour(800).numero).toBe(5)
})

it("s'arrête au dernier niveau, atteignable avec le programme complet", () => {
  expect(niveauPour(5700)).toEqual({ numero: 12, nom: 'Root', seuil: 5700, prochain: null })
  expect(niveauPour(99_999).numero).toBe(12)
  const tout = totalXp({ taches: 225, acquises: 47, expliquees: 47, projets: 4 })
  expect(tout).toBeGreaterThan(NIVEAUX.at(-1)!.seuil)
})
