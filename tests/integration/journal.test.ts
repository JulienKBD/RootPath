import { beforeEach, describe, expect, it } from 'vitest'
import { base } from '@/donnees/base'
import { enregistrerNote, lireNotes, resoudre, supprimerNote } from '@/donnees/journal'
import { lireSaisieNote, lireSolution } from '@/donnees/saisie'
import { exporter, restaurer } from '@/donnees/sauvegarde'

const BLOCAGE = {
  genre: 'blocage' as const,
  titre: 'Élever ses droits',
  competence: 'LIN-2',
  texte: 'Rien dans `sudo -l`.',
  essaye: 'SUID',
  solution: null,
}
const LE = '2027-02-10'
const lire = (id: number) => base.note.findUniqueOrThrow({ where: { id } })

beforeEach(() => base.note.deleteMany())

describe('un blocage', () => {
  it('reste ouvert jusqu’à sa solution, écrite une seule fois', async () => {
    const id = await enregistrerNote(null, BLOCAGE, LE)
    expect(await lire(id)).toMatchObject({ ...BLOCAGE, ecritLe: LE, resoluLe: null })

    await resoudre(id, 'Un script cron modifiable.', '2027-02-12')
    expect(await lire(id)).toMatchObject({
      solution: 'Un script cron modifiable.',
      ecritLe: LE,
      resoluLe: '2027-02-12',
    })
    await expect(resoudre(id, 'Autre chose', '2027-02-13')).rejects.toThrow('déjà')
    expect((await lire(id)).solution).toBe('Un script cron modifiable.')
  })

  it('garde la date de la première solution, sauf s’il est rouvert', async () => {
    const id = await enregistrerNote(null, { ...BLOCAGE, solution: 'Trouvé.' }, LE)
    expect((await lire(id)).resoluLe).toBe(LE)

    await enregistrerNote(id, { ...BLOCAGE, solution: 'Mieux expliqué.' }, '2027-02-20')
    expect(await lire(id)).toMatchObject({ solution: 'Mieux expliqué.', resoluLe: LE, ecritLe: LE })

    await enregistrerNote(id, BLOCAGE, '2027-02-21')
    expect(await lire(id)).toMatchObject({ solution: null, resoluLe: null })
    await enregistrerNote(id, { ...BLOCAGE, solution: 'Pour de bon.' }, '2027-02-22')
    expect((await lire(id)).resoluLe).toBe('2027-02-22')
  })

  it('supprimé ailleurs, il le dit', async () => {
    const id = await enregistrerNote(null, BLOCAGE, LE)
    await supprimerNote(id)
    await supprimerNote(id)
    await expect(enregistrerNote(id, BLOCAGE, LE)).rejects.toThrow("n'existe plus")
    await expect(resoudre(id, 'x', LE)).rejects.toThrow('supprimé')
    expect(await lireNotes()).toEqual([])
  })
})

it('est dans la sauvegarde ; celles d’avant se relisent encore', async () => {
  await enregistrerNote(null, BLOCAGE, LE)
  await enregistrerNote(null, { ...BLOCAGE, solution: 'Trouvé.\n```\nid\n```' }, LE)
  const copie = JSON.parse(JSON.stringify(await exporter()))
  expect(copie.version).toBe(4)
  await base.note.deleteMany()
  await restaurer(copie)
  expect(JSON.parse(JSON.stringify(await exporter()))).toEqual(copie)

  const { notes: _sans, ...ancienne } = copie
  await restaurer({ ...ancienne, version: 3 })
  expect(await base.note.count()).toBe(0)
  expect(await base.tache.count()).toBe(copie.taches.length)
})

describe('lireSaisieNote', () => {
  const formulaire = (champs: Record<string, string> = {}) => {
    const donnees = new FormData()
    const defaut = { ...BLOCAGE, solution: '' }
    for (const [cle, valeur] of Object.entries({ ...defaut, ...champs })) donnees.set(cle, valeur)
    return donnees
  }

  it('laisse vides la compétence, les essais et la solution', () => {
    expect(lireSaisieNote(formulaire()).saisie).toEqual(BLOCAGE)
    expect(lireSaisieNote(formulaire({ competence: '', essaye: ' \r\n ' })).saisie).toMatchObject({
      competence: null,
      essaye: null,
    })
  })

  it('demande de quoi se relire', () => {
    const { erreurs } = lireSaisieNote(
      formulaire({ titre: ' ', texte: '\r\n', competence: 'ZZZ-9' }),
    )
    expect(Object.keys(erreurs!).sort()).toEqual(['competence', 'texte', 'titre'])
    expect(lireSaisieNote(formulaire({ genre: 'pirate' })).erreurs).toBeDefined()
  })

  it('garde les commandes au caractère près, sans les fins de ligne de Windows', () => {
    const texte =
      '   Active: failed\r\n  Process: 12\r\n```\r\nsudo -l \\\r\n  -U bob\r\n```\r\n\r\n'
    expect(lireSaisieNote(formulaire({ texte: `\r\n${texte}` })).saisie?.texte).toBe(
      '   Active: failed\n  Process: 12\n```\nsudo -l \\\n  -U bob\n```',
    )
  })

  it('dit de combien un texte dépasse, en comptant comme l’écran', () => {
    // Une fin de ligne compte pour un caractère, même envoyée sur deux.
    expect(lireSaisieNote(formulaire({ texte: 'a\r\n'.repeat(2000) })).erreurs).toBeUndefined()
    const { erreurs } = lireSaisieNote(formulaire({ essaye: 'a'.repeat(5230) }))
    expect(erreurs?.essaye).toMatch(/5\s230.*4\s000/)
  })

  it('une note n’a ni essais ni solution', () => {
    const { saisie } = lireSaisieNote(formulaire({ genre: 'note', solution: 'x' }))
    expect(saisie).toMatchObject({ genre: 'note', essaye: null, solution: null })
    expect(lireSaisieNote(formulaire({ genre: 'note', texte: '' })).erreurs?.texte).toBeDefined()
  })

  it('« J’ai trouvé » demande une réponse', () => {
    const solution = (texte: string) => {
      const donnees = new FormData()
      donnees.set('solution', texte)
      return lireSolution(donnees)
    }
    expect(solution(' Un cron.\r\n').saisie).toEqual({ solution: ' Un cron.' })
    expect(solution('  ').erreurs?.solution).toBeDefined()
  })
})
