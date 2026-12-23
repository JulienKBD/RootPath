import { expect, it } from 'vitest'
import { AUCUNE_REVISION, demarrer, exerciceDu, repondre } from '@/regles/revisions'

it('programme J+1, J+7 puis J+30', () => {
  const j1 = demarrer(AUCUNE_REVISION, '2027-02-01')
  expect(j1).toEqual({ etape: 1, reviserLe: '2027-02-02', expliqueeLe: null })
  const j7 = repondre(j1, true, '2027-02-02')
  expect(j7).toEqual({ etape: 2, reviserLe: '2027-02-08', expliqueeLe: null })
  const j30 = repondre(j7, true, '2027-02-08')
  expect(j30).toEqual({ etape: 3, reviserLe: '2027-03-03', expliqueeLe: null })
  expect(repondre(j30, true, '2027-03-03')).toEqual({
    etape: 0,
    reviserLe: null,
    expliqueeLe: '2027-03-03',
  })
})

it("garde l'espacement quand une révision est faite en retard", () => {
  const j1 = demarrer(AUCUNE_REVISION, '2027-02-01')
  expect(repondre(j1, true, '2027-02-05').reviserLe).toBe('2027-02-11')
})

it('repart à J+1 après un échec, à toutes les étapes', () => {
  for (const etape of [1, 2, 3] as const) {
    const avant = { etape, reviserLe: '2027-02-08', expliqueeLe: null }
    expect(repondre(avant, false, '2027-02-08')).toEqual({
      etape: 1,
      reviserLe: '2027-02-09',
      expliqueeLe: null,
    })
  }
})

it('ne recommence pas un cycle en cours ou déjà réussi', () => {
  const encours = { etape: 2, reviserLe: '2027-02-08', expliqueeLe: null } as const
  expect(demarrer(encours, '2027-02-05')).toEqual(encours)
  const reussie = { etape: 0, reviserLe: null, expliqueeLe: '2027-03-03' } as const
  expect(demarrer(reussie, '2027-04-01')).toEqual(reussie)
})

it('ignore une réponse envoyée deux fois ou trop tôt', () => {
  const j7 = { etape: 2, reviserLe: '2027-02-08', expliqueeLe: null } as const
  expect(repondre(j7, true, '2027-02-02')).toEqual(j7)
  expect(repondre(AUCUNE_REVISION, true, '2027-02-02')).toEqual(AUCUNE_REVISION)
})

it("redemande l'exercice 28 jours après le niveau 3, une seule fois", () => {
  const acquise = { niveau: 3, acquiseLe: '2027-02-01', confirmeeLe: null }
  expect(exerciceDu(acquise)).toBe('2027-03-01')
  expect(exerciceDu({ ...acquise, confirmeeLe: '2027-03-01' })).toBeNull()
  expect(exerciceDu({ ...acquise, niveau: 2 })).toBeNull()
})
