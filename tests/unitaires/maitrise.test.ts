import { describe, expect, it } from 'vitest'
import { codesDeLaPhase, TOUS_LES_CODES } from '@/contenu/competences'
import { courbePrevue, courbeReelle, domaines, part } from '@/regles/maitrise'

const niveaux = (codes: string[], niveau: number) =>
  Object.fromEntries(codes.map((code) => [code, niveau]))

describe('part', () => {
  it('rapporte la somme des niveaux au maximum', () => {
    expect(part({}, ['NET-1', 'NET-2'])).toBe(0)
    expect(part({ 'NET-1': 3 }, ['NET-1', 'NET-2'])).toBe(0.5)
    expect(part(niveaux(TOUS_LES_CODES, 3), TOUS_LES_CODES)).toBe(1)
  })
})

describe('courbePrevue', () => {
  const courbe = courbePrevue()

  it('part de 0 et atteint 100 à la semaine 47', () => {
    expect(courbe).toHaveLength(53)
    expect(courbe[0]).toBe(0)
    expect(courbe[46]).toBeLessThan(100)
    expect(courbe[47]).toBeCloseTo(100)
    expect(courbe[52]).toBeCloseTo(100)
  })

  it('ne descend jamais et reste à plat pendant les pauses', () => {
    for (let s = 1; s <= 52; s++) expect(courbe[s]!).toBeGreaterThanOrEqual(courbe[s - 1]!)
    expect(courbe[21]).toBe(courbe[20])
    expect(courbe[24]).toBe(courbe[20])
    expect(courbe[25]!).toBeGreaterThan(courbe[24]!)
  })

  it('attend toutes les compétences de P1 à la fin de P1', () => {
    const transversales = (7 / 47) * (8 / 43)
    expect(courbe[8]).toBeCloseTo(100 * (12 / 47 + transversales))
  })
})

describe('courbeReelle', () => {
  it('suit les relevés, y compris une baisse, et part toujours de 0', () => {
    const releves = [
      { competence: 'NET-1', niveau: 1, le: '2026-12-30' },
      { competence: 'NET-1', niveau: 3, le: '2027-01-13' },
      { competence: 'NET-1', niveau: 2, le: '2027-01-20' },
    ]
    const un = 100 / (3 * TOUS_LES_CODES.length)
    const courbe = courbeReelle(releves, 4)
    expect(courbe).toHaveLength(5)
    ;[0, un, 3 * un, 2 * un, 2 * un].forEach((attendu, s) => expect(courbe[s]).toBeCloseTo(attendu))
  })

  it('garde le dernier relevé du jour', () => {
    const releves = [
      { competence: 'NET-1', niveau: 3, le: '2027-01-04' },
      { competence: 'NET-1', niveau: 1, le: '2027-01-04' },
    ]
    expect(courbeReelle(releves, 1)[1]).toBeCloseTo(100 / (3 * TOUS_LES_CODES.length))
  })
})

describe('domaines', () => {
  it('couvre chaque compétence une seule fois', () => {
    const codes = domaines({}).flatMap((domaine) => domaine.codes)
    expect([...codes].sort()).toEqual([...TOUS_LES_CODES].sort())
  })

  it('calcule la part de chacun', () => {
    const web = domaines(niveaux(codesDeLaPhase('P2'), 3)).find((d) => d.nom === 'Web')
    expect(web?.part).toBe(1)
  })
})
