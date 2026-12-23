import { beforeEach, describe, expect, it } from 'vitest'
import { base } from '@/donnees/base'
import { enregistrerResume, supprimerResume } from '@/donnees/resumes'
import { lireSaisieResume } from '@/donnees/saisie'
import { exporter, restaurer } from '@/donnees/sauvegarde'

const SAISIE = {
  titre: 'Log4Shell',
  lien: 'https://nvd.nist.gov/vuln/detail/CVE-2021-44228',
  quoi: 'Une faille de Log4j.',
  comment: 'Un texte piégé fait charger du code.',
  impact: 'Exécution de code à distance.',
  qui: 'Les applications Java qui journalisent.',
  queFaire: 'Mettre à jour.',
}
// Semaine 6
const LE = '2027-02-10'
const veille = (semaine: number) =>
  base.tache.findFirstOrThrow({ where: { semaine, genre: 'veille' } })

beforeEach(async () => {
  await base.resume.deleteMany()
  await base.article.deleteMany()
  await base.tache.updateMany({ data: { faitLe: null } })
})

describe('enregistrerResume', () => {
  it('coche la tâche de veille de la semaine, une seule fois', async () => {
    expect(await enregistrerResume(null, SAISIE, null, LE)).toMatchObject({ tacheCochee: true })
    expect((await veille(6)).faitLe).toBe(LE)
    expect((await veille(7)).faitLe).toBeNull()
    expect(await enregistrerResume(null, SAISIE, null, LE)).toMatchObject({ tacheCochee: false })
    expect(await base.resume.count()).toBe(2)
  })

  it('compte en semaine 1 avant le départ, et ne casse pas pendant la pause', async () => {
    await enregistrerResume(null, SAISIE, null, '2026-12-27')
    expect((await veille(1)).faitLe).toBe('2026-12-27')
    expect(await enregistrerResume(null, SAISIE, null, '2027-06-09')).toMatchObject({
      tacheCochee: false,
    })
  })

  it('marque l’article comme lu', async () => {
    const { id } = await base.article.create({
      data: {
        lien: 'https://portswigger.net/research/x',
        source: 'portswigger',
        genre: 'recherche',
        titre: 'X',
        resume: '',
        publieLe: LE,
        marque: 'm',
      },
    })
    await enregistrerResume(null, SAISIE, id, LE)
    expect((await base.article.findUniqueOrThrow({ where: { id } })).luLe).toBe(LE)
    await base.article.delete({ where: { id } })
    await enregistrerResume(null, SAISIE, id, LE)
  })

  it('se corrige sans changer de date, ni recocher', async () => {
    const { id } = await enregistrerResume(null, SAISIE, null, LE)
    await base.tache.updateMany({ data: { faitLe: null } })
    await enregistrerResume(id, { ...SAISIE, quoi: 'Précisé.' }, null, '2027-02-20')
    expect(await base.resume.findUniqueOrThrow({ where: { id } })).toMatchObject({
      quoi: 'Précisé.',
      ecritLe: LE,
    })
    expect((await veille(7)).faitLe).toBeNull()
    await supprimerResume(id)
    await supprimerResume(id)
    await expect(enregistrerResume(id, SAISIE, null, LE)).rejects.toThrow("n'existe plus")
  })
})

it('sont dans la sauvegarde ; celles d’avant se relisent encore', async () => {
  await enregistrerResume(null, SAISIE, null, LE)
  const copie = JSON.parse(JSON.stringify(await exporter()))
  expect(copie.version).toBe(4)
  await base.resume.deleteMany()
  await restaurer(copie)
  expect(await base.resume.findFirstOrThrow()).toMatchObject(SAISIE)
  const { resumes: _sans, ...ancienne } = copie
  await restaurer({ ...ancienne, version: 2 })
  expect(await base.resume.count()).toBe(0)
})

describe('lireSaisieResume', () => {
  const formulaire = (champs = {}) => {
    const donnees = new FormData()
    for (const [cle, valeur] of Object.entries({ ...SAISIE, ...champs })) donnees.set(cle, valeur)
    return donnees
  }
  it('demande les cinq lignes et un lien sûr, qui reste facultatif', () => {
    expect(lireSaisieResume(formulaire()).saisie).toEqual(SAISIE)
    expect(lireSaisieResume(formulaire({ lien: '' })).saisie?.lien).toBeNull()
    const { erreurs } = lireSaisieResume(formulaire({ comment: '  ', lien: 'javascript:alert(1)' }))
    expect(Object.keys(erreurs!).sort()).toEqual(['comment', 'lien'])
    expect(lireSaisieResume(formulaire({ impact: 'a'.repeat(401) })).erreurs?.impact).toMatch(/400/)
  })
})
