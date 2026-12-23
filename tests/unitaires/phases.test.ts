import { expect, it } from 'vitest'
import { codesDeLaPhase, TOUS_LES_CODES } from '@/contenu/competences'
import { badges } from '@/regles/badges'
import { etatsDesPhases, resteDansLaPhase } from '@/regles/phases'

const a3 = (codes: string[]) => Object.fromEntries(codes.map((code) => [code, 3]))
const jalons = (...ids: string[]) => new Set(ids)

it('ouvre la première phase dès le départ et verrouille la suite', () => {
  expect(etatsDesPhases({ niveaux: {}, jalons: jalons(), semaine: 1 })).toEqual({
    P0: 'en-cours',
    P1: 'verrouillee',
    P2: 'verrouillee',
    P3: 'verrouillee',
    P4: 'verrouillee',
    P5: 'verrouillee',
    P6: 'verrouillee',
  })
})

it('débloque la suivante en avance quand la phase est finie', () => {
  const etats = etatsDesPhases({ niveaux: {}, jalons: jalons('P0'), semaine: 1 })
  expect(etats.P0).toBe('finie')
  expect(etats.P1).toBe('en-cours')
  expect(etats.P2).toBe('verrouillee')
})

it('ouvre une phase quand sa semaine arrive, même si la précédente traîne', () => {
  const etats = etatsDesPhases({ niveaux: {}, jalons: jalons('P0'), semaine: 9 })
  expect(etats.P1).toBe('en-cours')
  expect(etats.P2).toBe('en-cours')
  expect(etats.P3).toBe('verrouillee')
})

it('demande toutes les compétences au niveau 3 et le jalon', () => {
  const p1 = codesDeLaPhase('P1')
  const base = { jalons: jalons('P0', 'P1'), semaine: 8 }
  expect(etatsDesPhases({ ...base, niveaux: a3(p1) }).P1).toBe('finie')
  expect(etatsDesPhases({ ...base, niveaux: a3(p1.slice(1)) }).P1).toBe('en-cours')
  expect(etatsDesPhases({ niveaux: a3(p1), jalons: jalons('P0'), semaine: 8 }).P1).toBe('en-cours')
  expect(resteDansLaPhase('P1', { niveaux: a3(p1.slice(3)), jalons: jalons() })).toEqual({
    competences: 3,
    jalon: true,
  })
})

it('calcule les cinq badges de la maquette', () => {
  const lire = (e: Partial<Parameters<typeof badges>[0]>) =>
    Object.fromEntries(
      badges({
        niveaux: {},
        jalons: jalons(),
        projets: new Set(),
        certifications: new Set(),
        meilleureSerie: 0,
        ...e,
      }).map((badge) => [badge.id, badge]),
    )

  const debut = lire({})
  expect(Object.keys(debut)).toEqual(['labo', 'regulier', 'reseau', 'audit', 'pt1'])
  expect(Object.values(debut).every((badge) => !badge.obtenu)).toBe(true)

  const avance = lire({
    niveaux: a3(['NET-1', 'NET-2', 'NET-3']),
    jalons: jalons('P0'),
    meilleureSerie: 5,
  })
  expect(avance.labo).toMatchObject({ obtenu: true, detail: 'débloqué' })
  expect(avance.regulier).toMatchObject({ obtenu: true })
  expect(avance.reseau).toMatchObject({ obtenu: false, detail: '3 sur 4' })
  expect(avance.pt1).toMatchObject({ obtenu: false, detail: '3 sur 40' })

  const pret = lire({ niveaux: a3(TOUS_LES_CODES), jalons: jalons('P5'), projets: new Set(['2']) })
  expect(pret.audit?.obtenu).toBe(true)
  expect(pret.pt1).toMatchObject({ obtenu: true, detail: 'prêt à la passer' })
  const certifie = lire({ certifications: new Set(['pt1']) })
  expect(certifie.pt1).toMatchObject({ obtenu: true, detail: 'obtenue' })
})
