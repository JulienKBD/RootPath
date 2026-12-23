import { beforeEach, describe, expect, it } from 'vitest'
import { base } from '@/donnees/base'
import {
  ajouterTache,
  marquerAppris,
  marquerFait,
  modifierTache,
  reporterTache,
  supprimerTache,
} from '@/donnees/taches'

const SAISIE = {
  titre: 'Relire mes notes',
  genre: 'fiche',
  competence: 'NET-1',
  semaine: 6,
  jour: 3,
  minutes: 30,
  lien: null,
} as const

const lire = (id: number) => base.tache.findUniqueOrThrow({ where: { id } })
const revision = (code: string) => base.competence.findUnique({ where: { code } })

beforeEach(async () => {
  await base.tache.deleteMany()
  await base.competence.deleteMany()
})

describe('fait', () => {
  it('garde la date du premier appareil quand le second coche aussi', async () => {
    const id = await ajouterTache(SAISIE)
    await marquerFait(id, true, '2027-02-10')
    await marquerFait(id, true, '2027-02-12')
    expect((await lire(id)).faitLe).toBe('2027-02-10')
  })

  it('se décoche, même deux fois', async () => {
    const id = await ajouterTache(SAISIE)
    await marquerFait(id, true, '2027-02-10')
    await marquerFait(id, false, '2027-02-10')
    await marquerFait(id, false, '2027-02-10')
    expect((await lire(id)).faitLe).toBeNull()
  })

  it('refuse une tâche supprimée entre-temps', async () => {
    await expect(marquerFait(999_999, true, '2027-02-10')).rejects.toThrow("n'existe plus")
  })
})

describe('appris', () => {
  it('programme la première révision le lendemain', async () => {
    const id = await ajouterTache(SAISIE)
    await marquerAppris(id, true, '2027-02-10')
    expect((await lire(id)).apprisLe).toBe('2027-02-10')
    expect(await revision('NET-1')).toMatchObject({ etape: 1, reviserLe: '2027-02-11' })
  })

  it('reste distinct de « fait »', async () => {
    const id = await ajouterTache(SAISIE)
    await marquerAppris(id, true, '2027-02-10')
    expect((await lire(id)).faitLe).toBeNull()
  })

  it('annule la révision si on décoche avant de l’avoir faite', async () => {
    const id = await ajouterTache(SAISIE)
    await marquerAppris(id, true, '2027-02-10')
    await marquerAppris(id, false, '2027-02-10')
    expect(await revision('NET-1')).toMatchObject({ etape: 0, reviserLe: null })
  })

  it('garde une révision déjà avancée, ou lancée aussi par une autre tâche', async () => {
    const premiere = await ajouterTache(SAISIE)
    const seconde = await ajouterTache(SAISIE)
    await marquerAppris(premiere, true, '2027-02-10')
    await marquerAppris(seconde, true, '2027-02-10')
    await marquerAppris(premiere, false, '2027-02-10')
    expect(await revision('NET-1')).toMatchObject({ etape: 1, reviserLe: '2027-02-11' })

    await base.competence.update({
      where: { code: 'NET-1' },
      data: { etape: 2, reviserLe: '2027-02-17' },
    })
    await marquerAppris(seconde, false, '2027-02-12')
    expect(await revision('NET-1')).toMatchObject({ etape: 2, reviserLe: '2027-02-17' })
  })

  it('accepte une tâche sans compétence', async () => {
    const id = await ajouterTache({ ...SAISIE, competence: null })
    await marquerAppris(id, true, '2027-02-10')
    expect(await base.competence.count()).toBe(0)
  })
})

describe('planning', () => {
  it('modifie et supprime', async () => {
    const id = await ajouterTache(SAISIE)
    await modifierTache(id, { ...SAISIE, titre: 'Autre titre', jour: null, minutes: 45 })
    expect(await lire(id)).toMatchObject({ titre: 'Autre titre', jour: null, minutes: 45 })
    await supprimerTache(id)
    await supprimerTache(id)
    expect(await base.tache.count()).toBe(0)
  })

  it('reporte à la semaine de travail suivante, en sautant la pause', async () => {
    const id = await ajouterTache(SAISIE)
    expect(await reporterTache(id)).toBe(7)
    expect(await lire(id)).toMatchObject({ semaine: 7, jour: 3 })

    const avantLaPause = await ajouterTache({ ...SAISIE, semaine: 20 })
    expect(await reporterTache(avantLaPause)).toBe(25)
  })

  it('ne reporte pas au-delà de la dernière semaine', async () => {
    const id = await ajouterTache({ ...SAISIE, semaine: 52 })
    await expect(reporterTache(id)).rejects.toThrow('dernière semaine')
    expect((await lire(id)).semaine).toBe(52)
  })
})
