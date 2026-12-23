import { describe, expect, it } from 'vitest'
import {
  ajouterJours,
  aujourdhui,
  ecart,
  estUnJour,
  fuseauOuDefaut,
  intervalle,
  jourDeSemaine,
  joursDeLaSemaine,
  libelleJour,
  quand,
  semaineAffichee,
  semaineDe,
} from '@/regles/dates'

describe('aujourdhui', () => {
  it("suit le fuseau de l'appareil : lundi 7 h à Taipei est encore dimanche en UTC", () => {
    const instant = new Date('2027-02-07T23:00:00Z')
    expect(aujourdhui('Asia/Taipei', instant)).toBe('2027-02-08')
    expect(aujourdhui('Europe/Paris', instant)).toBe('2027-02-08')
    expect(aujourdhui('UTC', instant)).toBe('2027-02-07')
  })

  it("ne se trompe pas le jour du changement d'heure à Paris", () => {
    expect(aujourdhui('Europe/Paris', new Date('2027-03-27T23:30:00Z'))).toBe('2027-03-28')
    expect(aujourdhui('Europe/Paris', new Date('2027-10-31T22:59:00Z'))).toBe('2027-10-31')
  })
})

describe('fuseauOuDefaut', () => {
  it('garde un fuseau valide et remplace un cookie trafiqué', () => {
    expect(fuseauOuDefaut('Asia/Taipei')).toBe('Asia/Taipei')
    expect(fuseauOuDefaut('Mars/Olympus')).toBe('Europe/Paris')
    expect(fuseauOuDefaut(undefined)).toBe('Europe/Paris')
  })
})

describe('jours et semaines', () => {
  it('compte les jours à travers les mois et les années', () => {
    expect(ajouterJours('2027-02-26', 3)).toBe('2027-03-01')
    expect(ajouterJours('2027-01-01', -1)).toBe('2026-12-31')
    expect(ecart('2026-12-23', '2027-01-04')).toBe(12)
  })

  it('numérote les semaines à partir du lundi 4 janvier 2027', () => {
    expect(semaineDe('2027-01-04')).toBe(1)
    expect(semaineDe('2027-01-10')).toBe(1)
    expect(semaineDe('2027-01-11')).toBe(2)
    expect(semaineDe('2027-01-03')).toBe(0)
    expect(semaineDe('2028-01-02')).toBe(52)
    expect(semaineDe('2028-01-03')).toBe(53)
  })

  it('reste dans le calendrier avant le départ et après la fin', () => {
    expect(semaineAffichee('2026-12-23')).toBe(1)
    expect(semaineAffichee('2027-02-10')).toBe(6)
    expect(semaineAffichee('2028-03-01')).toBe(52)
  })

  it('donne les sept jours, du lundi au dimanche', () => {
    expect(joursDeLaSemaine(6)).toEqual([
      '2027-02-08',
      '2027-02-09',
      '2027-02-10',
      '2027-02-11',
      '2027-02-12',
      '2027-02-13',
      '2027-02-14',
    ])
    expect(jourDeSemaine('2027-02-08')).toBe(1)
    expect(jourDeSemaine('2027-02-14')).toBe(7)
    expect(jourDeSemaine('2026-12-23')).toBe(3)
  })

  it('reconnaît un vrai jour', () => {
    expect(estUnJour('2027-02-28')).toBe(true)
    expect(estUnJour('2027-02-30')).toBe(false)
    expect(estUnJour('28/02/2027')).toBe(false)
  })
})

describe('libellés', () => {
  it('écrit les jours et les semaines en français', () => {
    expect(libelleJour('2027-02-08')).toBe('lundi 8 février')
    expect(libelleJour('2027-03-01')).toBe('lundi 1er mars')
    expect(intervalle(6)).toBe('du 8 au 14 février')
    expect(intervalle(22)).toBe('du 31 mai au 6 juin')
    expect(intervalle(8)).toBe('du 22 au 28 février')
    expect(intervalle(9)).toBe('du 1er au 7 mars')
  })

  it('situe un jour par rapport à aujourd’hui', () => {
    expect(quand('2027-02-10', '2027-02-10')).toBe("aujourd'hui")
    expect(quand('2027-02-11', '2027-02-10')).toBe('demain')
    expect(quand('2027-02-09', '2027-02-10')).toBe('hier')
    expect(quand('2027-02-15', '2027-02-10')).toBe('lundi')
    expect(quand('2027-02-17', '2027-02-10')).toBe('le 17 février')
    expect(quand('2027-02-07', '2027-02-10')).toBe('il y a 3 jours')
  })
})
