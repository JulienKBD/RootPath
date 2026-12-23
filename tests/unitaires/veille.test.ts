import { describe, expect, it } from 'vitest'
import type { Article } from '@/prisma/client'
import { aVerifier, trierVeille } from '@/regles/veille'
import { depuis } from '@/regles/dates'

let id = 0
const article = (a: Partial<Article>): Article => ({
  id: ++id,
  lien: `https://exemple.test/${id}`,
  source: 'certfr',
  genre: 'alerte',
  titre: 'Un titre',
  resume: 'Un résumé.',
  publieLe: '2027-02-08',
  majLe: null,
  marque: 'x',
  luLe: null,
  ...a,
})
const LE = '2027-02-10' // un mercredi

describe('trierVeille', () => {
  it('met dans « À lire » l’essentiel non lu, du plus récent au plus ancien', () => {
    const { aLire } = trierVeille(
      [
        article({ titre: 'ancienne', publieLe: '2027-01-20' }),
        article({ titre: 'avis', genre: 'avis' }),
        article({ titre: 'lue', luLe: '2027-02-09' }),
        article({ titre: 'récente', genre: 'recherche', publieLe: '2027-02-09' }),
        article({ titre: 'remise à jour', publieLe: '2026-12-01', majLe: '2027-02-10' }),
      ],
      LE,
    )
    expect(aLire.map((a) => a.titre)).toEqual(['remise à jour', 'récente', 'ancienne'])
  })

  it('laisse partir un titre après 30 jours', () => {
    expect(trierVeille([article({ publieLe: '2027-01-11' })], LE).aLire).toHaveLength(1)
    expect(trierVeille([article({ publieLe: '2027-01-10' })], LE).aLire).toHaveLength(0)
  })

  it('garde sous la main ce qui a été lu aujourd’hui', () => {
    const { lusAujourdhui } = trierVeille(
      [
        article({ luLe: LE }),
        article({ luLe: '2027-02-09' }),
        article({ luLe: LE, genre: 'avis' }),
      ],
      LE,
    )
    expect(lusAujourdhui).toHaveLength(1)
  })

  it('groupe tout par semaine, avis compris', () => {
    const { semaines } = trierVeille(
      [
        article({ publieLe: '2027-02-08' }),
        article({ publieLe: '2027-02-07', genre: 'avis' }),
        article({ publieLe: '2027-02-01' }),
        article({ publieLe: '2027-01-31' }),
      ],
      LE,
    )
    expect(semaines.map(({ nom, articles }) => [nom, articles.length])).toEqual([
      ['Cette semaine', 1],
      ['La semaine dernière', 2],
      ['Semaine du 25 janvier', 1],
    ])
  })
})

describe('aVerifier', () => {
  const h = (heures: number, minutes = 0) => new Date(Date.UTC(2027, 1, 10, heures, minutes))
  const tous = (etat: { essayeLe: Date; reussiLe: Date | null }) =>
    ['certfr', 'cisa', 'portswigger'].map((source) => ({ source, erreur: null, ...etat }))

  it('au premier passage, puis toutes les 3 h', () => {
    expect(aVerifier([], h(8))).toBe(true)
    expect(aVerifier(tous({ essayeLe: h(8), reussiLe: h(8) }), h(10, 59))).toBe(false)
    expect(aVerifier(tous({ essayeLe: h(8), reussiLe: h(8) }), h(11))).toBe(true)
  })

  it('réessaie une source en panne après 10 minutes', () => {
    expect(aVerifier(tous({ essayeLe: h(8), reussiLe: null }), h(8, 9))).toBe(false)
    expect(aVerifier(tous({ essayeLe: h(8), reussiLe: null }), h(8, 10))).toBe(true)
  })

  it('part aussi quand une source vient d’être ajoutée', () => {
    expect(aVerifier(tous({ essayeLe: h(8), reussiLe: h(8) }).slice(1), h(8, 1))).toBe(true)
  })
})

it('dit depuis quand, simplement', () => {
  const avant = (minutes: number) => new Date(Date.UTC(2027, 1, 10) - minutes * 60_000)
  const maintenant = new Date(Date.UTC(2027, 1, 10))
  expect(depuis(avant(0), maintenant)).toBe("à l'instant")
  expect(depuis(avant(12), maintenant)).toBe('il y a 12 min')
  expect(depuis(avant(60), maintenant)).toBe('il y a 1 h')
  expect(depuis(avant(60 * 23), maintenant)).toBe('il y a 23 h')
  expect(depuis(avant(60 * 24), maintenant)).toBe('il y a 1 jour')
  expect(depuis(avant(60 * 80), maintenant)).toBe('il y a 3 jours')
})
