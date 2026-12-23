import { beforeEach, expect, it } from 'vitest'
import { compterEssai, oublierEssais } from '@/acces/tentatives'
import { base } from '@/donnees/base'

const a = (minutes: number) => new Date(Date.UTC(2027, 1, 10, 12, minutes))
const ICI = '203.0.113.7'

beforeEach(() => base.tentative.deleteMany())

it('laisse cinq essais, puis bloque un quart d’heure à partir du premier', async () => {
  for (let i = 0; i < 5; i++) expect(await compterEssai(ICI, a(i))).toBeNull()
  expect(await compterEssai(ICI, a(6))).toEqual(a(15))
  expect(await compterEssai(ICI, a(14))).toEqual(a(15))
  expect(await compterEssai(ICI, a(15))).toBeNull()
})

it('ne laisse pas passer une rafale simultanée', async () => {
  const reponses = await Promise.all(Array.from({ length: 20 }, () => compterEssai(ICI, a(0))))
  expect(reponses.filter((blocage) => blocage === null)).toHaveLength(5)
})

it('ne bloque pas les autres adresses', async () => {
  for (let i = 0; i < 6; i++) await compterEssai(ICI, a(0))
  expect(await compterEssai('198.51.100.1', a(0))).toBeNull()
})

it('repart de zéro après une connexion réussie', async () => {
  for (let i = 0; i < 4; i++) await compterEssai(ICI, a(0))
  await oublierEssais(ICI)
  for (let i = 0; i < 5; i++) expect(await compterEssai(ICI, a(1))).toBeNull()
})

it('ne garde aucune adresse plus d’un quart d’heure', async () => {
  await compterEssai(ICI, a(0))
  await compterEssai('198.51.100.1', a(20))
  expect(await base.tentative.findMany()).toMatchObject([{ adresse: '198.51.100.1' }])
})
