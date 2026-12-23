import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BRANCHES, COMPETENCES, TOUS_LES_CODES } from '@/contenu/competences'
import { LIENS } from '@/contenu/liens'
import { PHASES, SEMAINES_NEUTRES } from '@/contenu/phases'
import { PROJETS } from '@/contenu/projets'
import { SEMAINES } from '@/contenu/semaines'

const feuilleDeRoute = readFileSync('.claude/CLAUDE.md', 'utf8')
const taches = SEMAINES.flatMap((s) => s.taches.map((tache) => ({ ...tache, semaine: s.numero })))

describe('compétences', () => {
  it('reprend exactement les codes de la feuille de route, dans le même ordre', () => {
    const attendus = [...feuilleDeRoute.matchAll(/^- \[ \] \*\*([A-Z]+-\d+)\*\*/gm)].map(
      (m) => m[1],
    )
    expect(attendus).toHaveLength(47)
    expect(TOUS_LES_CODES).toEqual(attendus)
  })

  it('range chaque compétence dans une seule branche', () => {
    expect(BRANCHES.flatMap((branche) => branche.codes)).toEqual(TOUS_LES_CODES)
    expect(COMPETENCES.every(({ titre, critere }) => titre && critere.endsWith('.'))).toBe(true)
  })
})

describe('phases', () => {
  it('reprend les heures et les jalons de la feuille de route', () => {
    for (const { titre, heures, jalon } of PHASES) {
      const ligne = feuilleDeRoute.split('\n').find((l) => l.startsWith('| P') && l.includes(titre))
      expect(ligne, titre).toContain(`| ${heures} |`)
      expect(ligne, titre).toContain(jalon)
    }
  })

  it('couvre les 52 semaines avec les pauses, sans trou ni chevauchement', () => {
    const couvertes = PHASES.flatMap(({ de, a }) =>
      Array.from({ length: a - de + 1 }, (_, i) => de + i),
    )
    const toutes = [...couvertes, ...SEMAINES_NEUTRES.keys()].sort((a, b) => a - b)
    expect(toutes).toEqual(Array.from({ length: 52 }, (_, i) => i + 1))
  })
})

describe('projets', () => {
  it('reprend les quatre projets et leur condition de fin', () => {
    expect(PROJETS.map((projet) => projet.id)).toEqual(['1', '2', '3', '4'])
    for (const { fini } of PROJETS) expect(feuilleDeRoute).toContain(fini)
  })
})

describe('semaines', () => {
  it('a 52 missions, toutes différentes sauf la pause', () => {
    expect(SEMAINES.map((s) => s.numero)).toEqual(Array.from({ length: 52 }, (_, i) => i + 1))
    const missions = SEMAINES.filter((s) => !SEMAINES_NEUTRES.has(s.numero)).map((s) => s.mission)
    expect(new Set(missions).size).toBe(missions.length)
  })

  it('laisse vides les semaines de marge et de déménagement, et elles seules', () => {
    const vides = SEMAINES.filter((s) => s.taches.length === 0).map((s) => s.numero)
    expect(vides).toEqual([...SEMAINES_NEUTRES.keys()])
  })

  it('tient les heures de chaque phase à 5 % près', () => {
    for (const { id, de, a, heures } of PHASES) {
      const minutes = taches
        .filter(({ semaine }) => semaine >= de && semaine <= a)
        .reduce((somme, tache) => somme + tache.minutes, 0)
      expect(Math.abs(minutes / 60 - heures) / heures, `${id} : ${minutes / 60} h`).toBeLessThan(
        0.05,
      )
    }
  })

  it('fait pratiquer au moins 60 % du temps', () => {
    const total = taches.reduce((somme, tache) => somme + tache.minutes, 0)
    const pratique = taches
      .filter((tache) => ['guide', 'lab', 'projet'].includes(tache.genre))
      .reduce((somme, tache) => somme + tache.minutes, 0)
    expect(pratique / total).toBeGreaterThan(0.6)
  })

  it('travaille chaque compétence au moins deux fois', () => {
    for (const code of TOUS_LES_CODES) {
      const nombre = taches.filter((tache) => tache.competence === code).length
      expect(nombre, code).toBeGreaterThanOrEqual(2)
    }
  })

  it('ne cite que des compétences qui existent, avec des titres qui tiennent à l’écran', () => {
    for (const { competence, titre } of taches) {
      if (competence) expect(TOUS_LES_CODES).toContain(competence)
      expect(titre.length, titre).toBeLessThanOrEqual(80)
      expect(titre, titre).not.toMatch(/[.]$|^\s|\s$|—/)
    }
  })

  it('prévoit la veille chaque semaine travaillée et un CTF par trimestre', () => {
    for (const s of SEMAINES.filter((s) => s.taches.length > 0))
      expect(s.taches.filter((tache) => tache.genre === 'veille')).toHaveLength(1)
    const ctf = taches.filter((tache) => tache.titre.startsWith('CTF du trimestre'))
    expect(ctf.map(({ semaine }) => Math.ceil(semaine / 13))).toEqual([1, 2, 3, 4])
  })
})

it('ne propose que des adresses en https', () => {
  for (const { nom, url } of Object.values(LIENS)) {
    expect(nom).toBeTruthy()
    expect(new URL(url).protocol).toBe('https:')
  }
})
