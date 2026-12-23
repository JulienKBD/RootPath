import { beforeEach, describe, expect, it } from 'vitest'
import { base } from '@/donnees/base'
import {
  demarrerRevision,
  noterCompetence,
  passerQuiz,
  repondreExercice,
  repondreRevision,
} from '@/donnees/competences'
import { marquerJalon, marquerProjet } from '@/donnees/etapes'
import { lireEtat } from '@/donnees/lecture'

const lire = (code: string) => base.competence.findUniqueOrThrow({ where: { code } })
const releves = () => base.releve.findMany({ orderBy: { id: 'asc' } })

beforeEach(async () => {
  await base.competence.deleteMany()
  await base.releve.deleteMany()
  await base.jalon.deleteMany()
  await base.projet.deleteMany()
})

describe('niveau', () => {
  it('garde un relevé par changement, pas par clic', async () => {
    await noterCompetence('NET-1', 1, null, '2027-01-08')
    await noterCompetence('NET-1', 1, null, '2027-01-09')
    await noterCompetence('NET-1', 2, null, '2027-01-20')
    expect(await releves()).toMatchObject([
      { competence: 'NET-1', niveau: 1, le: '2027-01-08' },
      { competence: 'NET-1', niveau: 2, le: '2027-01-20' },
    ])
  })

  it('refuse le niveau 3 sans preuve', async () => {
    for (const preuve of [null, '', '   '])
      await expect(noterCompetence('NET-1', 3, preuve, '2027-02-01')).rejects.toThrow('preuve')
    expect(await base.competence.count()).toBe(0)
    expect(await releves()).toEqual([])
  })

  it('refuse un code inconnu', async () => {
    await expect(noterCompetence('ZZZ-9', 1, null, '2027-02-01')).rejects.toThrow('inconnue')
  })

  it('retient la date du niveau 3, et ne la bouge pas en corrigeant la preuve', async () => {
    await noterCompetence('NET-1', 3, 'notes/net-1.md', '2027-02-01')
    await noterCompetence('NET-1', 3, 'captures/net-1.pcap', '2027-02-10')
    expect(await lire('NET-1')).toMatchObject({
      niveau: 3,
      preuve: 'captures/net-1.pcap',
      acquiseLe: '2027-02-01',
    })
    expect(await releves()).toHaveLength(1)
  })
})

describe('exercice à refaire après 28 jours', () => {
  beforeEach(() => noterCompetence('NET-1', 3, 'notes', '2027-02-01'))

  it('confirme le niveau 3', async () => {
    await repondreExercice('NET-1', true, '2027-03-02')
    expect(await lire('NET-1')).toMatchObject({ niveau: 3, confirmeeLe: '2027-03-02' })
  })

  it('redescend au niveau 2 après un blocage, avec un relevé', async () => {
    await repondreExercice('NET-1', false, '2027-03-02')
    expect(await lire('NET-1')).toMatchObject({ niveau: 2, acquiseLe: null, confirmeeLe: null })
    expect((await releves()).at(-1)).toMatchObject({ niveau: 2, le: '2027-03-02' })
  })

  it('ignore une réponse avant la date ou envoyée deux fois', async () => {
    await repondreExercice('NET-1', false, '2027-02-20')
    expect(await lire('NET-1')).toMatchObject({ niveau: 3, confirmeeLe: null })
    await repondreExercice('NET-1', true, '2027-03-02')
    await repondreExercice('NET-1', false, '2027-03-02')
    expect(await lire('NET-1')).toMatchObject({ niveau: 3, confirmeeLe: '2027-03-02' })
  })
})

describe('révisions', () => {
  it('mène à « je sais l’expliquer » en trois réussites', async () => {
    await demarrerRevision('NET-1', '2027-02-01')
    await repondreRevision('NET-1', true, '2027-02-02')
    await repondreRevision('NET-1', true, '2027-02-08')
    expect(await lire('NET-1')).toMatchObject({ etape: 3, reviserLe: '2027-03-03' })
    await repondreRevision('NET-1', true, '2027-03-03')
    expect(await lire('NET-1')).toMatchObject({ etape: 0, expliqueeLe: '2027-03-03' })
  })

  it('ne touche pas au niveau de la compétence', async () => {
    await noterCompetence('NET-1', 2, null, '2027-01-20')
    await demarrerRevision('NET-1', '2027-02-01')
    await repondreRevision('NET-1', false, '2027-02-02')
    expect(await lire('NET-1')).toMatchObject({ niveau: 2, etape: 1, reviserLe: '2027-02-03' })
  })

  it('ne compte pas deux fois un double clic', async () => {
    await demarrerRevision('NET-1', '2027-02-01')
    await Promise.all([
      repondreRevision('NET-1', true, '2027-02-02'),
      repondreRevision('NET-1', true, '2027-02-02'),
    ])
    expect(await lire('NET-1')).toMatchObject({ etape: 2, reviserLe: '2027-02-08' })
  })
})

describe('jalons et projets', () => {
  it('garde la première date et se retire', async () => {
    await marquerJalon('P0', true, '2027-01-10')
    await marquerJalon('P0', true, '2027-01-15')
    expect((await lireEtat()).jalons).toEqual({ P0: '2027-01-10' })
    await marquerJalon('P0', false, '2027-01-15')
    expect((await lireEtat()).jalons).toEqual({})
  })

  it('demande une preuve pour terminer un projet', async () => {
    await expect(marquerProjet('2', true, ' ', '2027-05-20')).rejects.toThrow('preuve')
    await marquerProjet('2', true, 'https://github.com/exemple/audit', '2027-05-20')
    expect((await lireEtat()).projets).toEqual({
      2: { termineLe: '2027-05-20', preuve: 'https://github.com/exemple/audit' },
    })
    await marquerProjet('2', false, null, '2027-05-21')
    expect((await lireEtat()).projets).toEqual({})
  })
})

describe('quiz', () => {
  it('fait avancer une révision due, une seule fois', async () => {
    await demarrerRevision('NET-1', '2027-02-01')
    expect(await passerQuiz('NET-1', true, '2027-02-02')).toMatchObject({ etape: 2 })
    expect(await passerQuiz('NET-1', true, '2027-02-02')).toBeNull()
    expect(await lire('NET-1')).toMatchObject({ etape: 2, reviserLe: '2027-02-08' })
  })

  it('renvoie à demain une révision ratée', async () => {
    await demarrerRevision('NET-1', '2027-02-01')
    await passerQuiz('NET-1', true, '2027-02-02')
    await passerQuiz('NET-1', false, '2027-02-08')
    expect(await lire('NET-1')).toMatchObject({ etape: 1, reviserLe: '2027-02-09' })
  })

  it('reste un simple entraînement hors échéance', async () => {
    expect(await passerQuiz('NET-1', false, '2027-02-01')).toBeNull()
    expect(await base.competence.count()).toBe(0)
  })
})
