import { describe, expect, it } from 'vitest'
import { codesDeLaPhase } from '@/contenu/competences'
import type { Etat } from '@/donnees/lecture'
import { dresserBilan } from '@/regles/bilan'
import { conditionsPt1, dresserCollection } from '@/regles/collection'
import { dresserProgression } from '@/regles/progression'

const VIDE: Etat = {
  taches: [],
  competences: {},
  releves: [],
  jalons: {},
  projets: {},
  certifications: {},
}
let numero = 0
const tache = (faitLe: string | null, minutes = 180, genre = 'lab'): Etat['taches'][number] => ({
  id: ++numero,
  semaine: 1,
  jour: 1,
  genre,
  titre: 't',
  competence: null,
  minutes,
  lien: null,
  faitLe,
  apprisLe: null,
})
const acquise = (code: string, acquiseLe: string, plus = {}) => ({
  [code]: {
    code,
    niveau: 3,
    preuve: 'p',
    acquiseLe,
    confirmeeLe: null,
    etape: 0,
    reviserLe: null,
    expliqueeLe: null,
    ...plus,
  },
})
const badges = (etat: Etat, le = '2027-02-10') =>
  Object.fromEntries(dresserCollection(etat, dresserBilan(etat, le)).map((b) => [b.id, b]))

describe('collection', () => {
  it('a 23 badges différents, aucun débloqué au départ', () => {
    const liste = dresserCollection(VIDE, dresserBilan(VIDE, '2026-12-24'))
    expect(new Set(liste.map((b) => b.id)).size).toBe(23)
    expect(liste.filter((b) => b.etat === 'debloque')).toEqual([])
  })

  it('date une phase finie du dernier élément obtenu', () => {
    const competences = Object.assign(
      {},
      ...codesDeLaPhase('P1').map((code, i) => acquise(code, `2027-02-0${(i % 9) + 1}`)),
    )
    const avecP0 = { ...VIDE, competences, jalons: { P0: '2027-01-10', P1: '2027-02-05' } }
    const { 'phase-P0': p0, 'phase-P1': p1, 'phase-P2': p2 } = badges(avecP0)
    expect(p0).toMatchObject({ etat: 'debloque', le: '2027-01-10' })
    expect(p1).toMatchObject({ etat: 'debloque', le: '2027-02-09', fait: 13, total: 13 })
    expect(p2).toMatchObject({ etat: 'en-cours', le: null, fait: 0, total: 13 })
    expect(badges(avecP0)['phase-P3']?.etat).toBe('verrouille')
  })

  it('date une série du jour où les 3 h de la dernière semaine sont atteintes', () => {
    const taches = [
      tache('2027-01-05'),
      tache('2027-01-12'),
      tache('2027-01-19'),
      tache('2027-01-26', 100),
      tache('2027-01-28', 100),
      tache('2027-01-30', 100),
    ]
    const obtenus = badges({ ...VIDE, taches })
    expect(obtenus['serie-4']).toMatchObject({ etat: 'debloque', le: '2027-01-28' })
    expect(obtenus['serie-8']).toMatchObject({ etat: 'en-cours', total: 8 })
    expect(obtenus['serie-16']?.etat).toBe('verrouille')
  })

  it('garde une série gagnée puis perdue, et traverse la pause', () => {
    const jours = ['2027-01-05', '2027-01-12', '2027-01-19', '2027-01-26']
    const taches = jours.map((jour) => tache(jour))
    expect(badges({ ...VIDE, taches }, '2027-05-05')['serie-4']?.etat).toBe('debloque')
    // Semaines 19 et 20, puis 25 et 26 : la pause entre les deux est neutre.
    const pause = ['2027-05-11', '2027-05-18', '2027-06-22', '2027-06-29'].map((j) => tache(j))
    expect(badges({ ...VIDE, taches: pause }, '2027-07-01')['serie-4']?.le).toBe('2027-06-29')
  })

  it('garde le premier niveau 3 même s’il redescend ensuite', () => {
    const releves = [
      { competence: 'NET-1', niveau: 3, le: '2027-02-01' },
      { competence: 'NET-1', niveau: 2, le: '2027-03-01' },
    ]
    const etat = { ...VIDE, releves }
    expect(badges(etat, '2027-03-02')['premier-niveau-3']).toMatchObject({
      etat: 'debloque',
      le: '2027-02-01',
    })
  })

  it('débloque un domaine, une explication et un projet', () => {
    const etat = {
      ...VIDE,
      competences: Object.assign(
        {},
        ...codesDeLaPhase('P4').map((code) => acquise(code, '2027-09-01')),
        acquise('NET-1', '2027-02-01', { expliqueeLe: '2027-03-03' }),
      ),
      projets: { 2: { termineLe: '2027-05-20', preuve: 'x' } },
    }
    const obtenus = badges(etat, '2027-09-02')
    expect(obtenus['domaine-ad']).toMatchObject({ etat: 'debloque', le: '2027-09-01' })
    expect(obtenus['domaine-net']).toMatchObject({ etat: 'en-cours', fait: 1, total: 4 })
    expect(obtenus['premiere-explication']?.le).toBe('2027-03-03')
    expect(obtenus['projet-2']).toMatchObject({ etat: 'debloque', le: '2027-05-20' })
  })
})

it('PT1 demande 40 compétences et l’examen blanc', () => {
  const tout = Object.assign(
    {},
    ...(['P1', 'P2', 'P3', 'P4'] as const)
      .flatMap(codesDeLaPhase)
      .map((code) => acquise(code, '2027-10-01')),
  )
  const lire = (etat: Etat) => conditionsPt1(etat, dresserBilan(etat, '2027-11-01'))
  expect(lire(VIDE)).toMatchObject({ acquises: 0, total: 40, examenBlanc: false, prete: false })
  expect(lire({ ...VIDE, competences: tout })).toMatchObject({ acquises: 40, prete: false })
  expect(lire({ ...VIDE, competences: tout, jalons: { P5: '2027-10-30' } }).prete).toBe(true)
})

describe('progression', () => {
  const lire = (etat: Etat, le = '2027-02-10') => dresserProgression(etat, dresserBilan(etat, le))

  it('compte les heures faites et la part de pratique', () => {
    const taches = [
      tache('2027-01-05', 60, 'lecon'),
      tache('2027-01-06', 90, 'guide'),
      tache('2027-01-07', 90, 'projet'),
      tache(null, 500),
    ]
    const p = lire({ ...VIDE, taches })
    expect(p).toMatchObject({ minutes: 240, minutesPrevues: 24_000, pratique: 0.75 })
    expect(p.genres.find((g) => g.genre === 'lecon')?.minutes).toBe(60)
    expect(lire(VIDE).pratique).toBeNull()
  })

  it('décompose les XP sans en perdre', () => {
    const etat = {
      ...VIDE,
      taches: [tache('2027-01-05'), tache('2027-01-06')],
      competences: acquise('NET-1', '2027-02-01', { expliqueeLe: '2027-02-02' }),
      projets: { 1: { termineLe: '2027-02-03', preuve: 'x' } },
    }
    const { xp } = lire(etat)
    expect(xp.map((source) => source.points)).toEqual([20, 50, 30, 200])
    expect(xp.reduce((s, source) => s + source.points, 0)).toBe(dresserBilan(etat, '2027-02-10').xp)
  })

  it('propose les plus faibles des phases ouvertes, jamais celles d’une phase verrouillée', () => {
    const competences = {
      ...acquise('LIN-1', '2027-02-01'),
      ...acquise('LIN-2', '2027-02-01', { niveau: 2 }),
      ...acquise('LIN-3', '2027-02-01', { niveau: 1 }),
    }
    const { aRenforcer } = lire({ ...VIDE, competences, jalons: { P0: '2027-01-10' } })
    const codes = aRenforcer.map(({ code }) => code)
    expect(codes).not.toContain('LIN-1')
    expect(codes).not.toContain('WEB-1')
    expect(codes[0]).toBe('NET-1')
    expect(codes).toContain('REP-1')
    expect(codes.slice(-2)).toEqual(['LIN-3', 'LIN-2'])
  })
})
