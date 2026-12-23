import { describe, expect, it } from 'vitest'
import type { Etat } from '@/donnees/lecture'
import { dresserBilan } from '@/regles/bilan'

const VIDE: Etat = {
  taches: [],
  competences: {},
  releves: [],
  jalons: {},
  projets: {},
  certifications: {},
}

let numero = 0
const tache = (t: Partial<Etat['taches'][number]>): Etat['taches'][number] => ({
  id: ++numero,
  semaine: 6,
  jour: 1,
  genre: 'lab',
  titre: 'Un lab',
  competence: 'NET-1',
  minutes: 90,
  lien: null,
  faitLe: null,
  apprisLe: null,
  ...t,
})

const competence = (c: Partial<Etat['competences'][string]> & { code: string }) => ({
  [c.code]: {
    niveau: 0,
    preuve: null,
    acquiseLe: null,
    confirmeeLe: null,
    etape: 0,
    reviserLe: null,
    expliqueeLe: null,
    ...c,
  },
})

describe('dresserBilan', () => {
  it('reste utile avant le départ : semaine 1 et compte à rebours', () => {
    const bilan = dresserBilan(VIDE, '2026-12-23')
    expect(bilan).toMatchObject({ semaine: 1, joursAvantDepart: 12, termine: false, xp: 0 })
    expect(bilan.niveau.numero).toBe(1)
    expect(bilan.phases.P0).toBe('en-cours')
    expect(bilan.courbes.reelle).toEqual([0, 0])
  })

  it('reste utile après la fin : semaine 52, année terminée', () => {
    const bilan = dresserBilan(VIDE, '2028-03-01')
    expect(bilan).toMatchObject({ semaine: 52, joursAvantDepart: 0, termine: true })
    expect(bilan.courbes.reelle).toHaveLength(53)
  })

  it('additionne les XP des tâches, compétences, explications et projets', () => {
    const etat: Etat = {
      ...VIDE,
      taches: [tache({ faitLe: '2027-02-08' }), tache({ apprisLe: '2027-02-08' })],
      competences: {
        ...competence({ code: 'NET-1', niveau: 3, acquiseLe: '2027-02-08' }),
        ...competence({ code: 'NET-2', niveau: 2, expliqueeLe: '2027-02-08' }),
      },
      projets: { 2: { termineLe: '2027-02-08', preuve: 'lien' } },
    }
    expect(dresserBilan(etat, '2027-02-10').xp).toBe(10 + 50 + 30 + 200)
  })

  it('compte les heures dans la semaine où elles sont faites, pas dans celle prévue', () => {
    const taches = [
      tache({ semaine: 5, faitLe: '2027-02-08', minutes: 90 }),
      tache({ semaine: 6, faitLe: '2027-02-09', minutes: 60 }),
      tache({ semaine: 1, faitLe: '2026-12-28', minutes: 200 }),
    ]
    const bilan = dresserBilan({ ...VIDE, taches }, '2027-02-10')
    expect(bilan.minutes.get(6)).toBe(150)
    expect(bilan.minutes.get(5)).toBeUndefined()
    expect(bilan.minutes.get(1)).toBe(200)
    expect(bilan.serie).toEqual({ actuelle: 0, meilleure: 1 })
  })

  it('liste les révisions et exercices dus, les plus anciens d’abord', () => {
    const competences = {
      ...competence({ code: 'NET-1', etape: 2, reviserLe: '2027-03-10' }),
      ...competence({ code: 'NET-2', etape: 1, reviserLe: '2027-03-08' }),
      ...competence({ code: 'NET-3', etape: 3, reviserLe: '2027-03-15' }),
      ...competence({ code: 'LIN-1', niveau: 3, acquiseLe: '2027-02-09' }),
      ...competence({ code: 'LIN-2', niveau: 3, acquiseLe: '2027-03-01' }),
    }
    const bilan = dresserBilan({ ...VIDE, competences }, '2027-03-10')
    expect(bilan.aRevoir).toEqual([
      { code: 'NET-2', genre: 'expliquer', etape: 1, le: '2027-03-08' },
      { code: 'LIN-1', genre: 'exercice', etape: 0, le: '2027-03-09' },
      { code: 'NET-1', genre: 'expliquer', etape: 2, le: '2027-03-10' },
    ])
    expect(bilan.prochain).toEqual({
      code: 'NET-3',
      genre: 'expliquer',
      etape: 3,
      le: '2027-03-15',
    })
  })
})
