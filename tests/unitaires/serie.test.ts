import { expect, it } from 'vitest'
import { serie } from '@/regles/serie'

const semaines = (...s: [number, number][]) => new Map(s)

it('compte une semaine dès 3 h, le mode minimum', () => {
  expect(serie(semaines([5, 180]), 6).actuelle).toBe(1)
  expect(serie(semaines([5, 179]), 6).actuelle).toBe(0)
})

it('ne casse pas la série pendant la semaine en cours', () => {
  expect(serie(semaines([4, 180], [5, 300]), 6).actuelle).toBe(2)
  expect(serie(semaines([4, 180], [5, 300], [6, 60]), 6).actuelle).toBe(2)
  expect(serie(semaines([4, 180], [5, 300], [6, 180]), 6).actuelle).toBe(3)
})

it("s'arrête à la première semaine manquée", () => {
  expect(serie(semaines([1, 540], [2, 540], [4, 540], [5, 540]), 6).actuelle).toBe(2)
})

it('traverse la marge et le déménagement sans les compter', () => {
  expect(serie(semaines([20, 200], [25, 200]), 25).actuelle).toBe(2)
  expect(serie(semaines([20, 200]), 23).actuelle).toBe(1)
  expect(serie(semaines([20, 200], [22, 200], [25, 200]), 26).actuelle).toBe(3)
})

it('retient la meilleure série, même perdue depuis', () => {
  const minutes = semaines([1, 200], [2, 200], [3, 200], [4, 200], [6, 200])
  expect(serie(minutes, 7)).toEqual({ actuelle: 1, meilleure: 4 })
  expect(serie(semaines([19, 200], [20, 200], [25, 200]), 27).meilleure).toBe(3)
  expect(serie(semaines(), 1)).toEqual({ actuelle: 0, meilleure: 0 })
})
