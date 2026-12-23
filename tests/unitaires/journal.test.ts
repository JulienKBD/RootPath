import { describe, expect, it } from 'vitest'
import type { Note } from '@/prisma/client'
import { codesDuJournal, decouperNote, etatDe, separerLeCode, trierJournal } from '@/regles/journal'

const LE = '2027-02-10' // un mercredi
let id = 0
const note = (n: Partial<Note>): Note => ({
  id: ++id,
  genre: 'blocage',
  titre: 'Un blocage',
  competence: null,
  ecritLe: LE,
  texte: 'Ça coince.',
  essaye: null,
  solution: null,
  resoluLe: null,
  ...n,
})
const TOUT = { recherche: '', code: null }
const titres = (notes: Note[]) => notes.map(({ titre }) => titre)

describe('trierJournal', () => {
  it('sépare les blocages ouverts du reste, les plus récents d’abord', () => {
    const { ouverts, semaines, nombre } = trierJournal(
      [
        note({ titre: 'vieux', ecritLe: '2027-01-20' }),
        note({ titre: 'résolu', solution: 'Trouvé.', resoluLe: LE }),
        note({ titre: 'récent', ecritLe: '2027-02-09' }),
        note({ titre: 'idée', genre: 'note' }),
      ],
      TOUT,
      LE,
    )
    expect(titres(ouverts)).toEqual(['récent', 'vieux'])
    expect(semaines.map(({ nom, notes }) => [nom, titres(notes)])).toEqual([
      ['Cette semaine', ['idée', 'résolu']],
    ])
    expect(nombre).toBe(4)
  })

  it('range un blocage dans la semaine où il a été résolu', () => {
    const { semaines } = trierJournal(
      [
        note({ titre: 'note', genre: 'note', ecritLe: '2027-02-04' }),
        note({ titre: 'long', ecritLe: '2027-01-05', solution: 'Trouvé.', resoluLe: LE }),
        note({ titre: 'ancienne', genre: 'note', ecritLe: '2027-01-27' }),
      ],
      TOUT,
      LE,
    )
    expect(semaines.map(({ nom, notes }) => [nom, titres(notes)])).toEqual([
      ['Cette semaine', ['long']],
      ['La semaine dernière', ['note']],
      ['Semaine du 25 janvier', ['ancienne']],
    ])
  })

  it('ne garde que la compétence demandée', () => {
    const notes = [
      note({ titre: 'droits', competence: 'LIN-2' }),
      note({ titre: 'dns', competence: 'NET-3', genre: 'note' }),
      note({ titre: 'libre' }),
    ]
    const { ouverts, semaines } = trierJournal(notes, { recherche: '', code: 'LIN-2' }, LE)
    expect(titres(ouverts)).toEqual(['droits'])
    expect(semaines).toEqual([])
    expect(codesDuJournal(notes)).toEqual(['LIN-2', 'NET-3'])
  })
})

describe('la recherche', () => {
  const cible = note({
    titre: 'Élever ses droits',
    competence: 'LIN-2',
    texte: 'Le service n’est pas exécutable.',
    essaye: 'Tâches cron',
    solution: '`sudo -l` montrait vim, au cœur du problème.',
    resoluLe: LE,
  })
  const trouve = (recherche: string) =>
    trierJournal([cible], { recherche, code: null }, LE).nombre === 1

  it('ignore les accents et les majuscules, partout', () => {
    for (const mots of ['elever', 'ÉLEVER', 'executable', 'taches CRON', 'sudo -l', 'lin-2'])
      expect(trouve(mots), mots).toBe(true)
  })

  it('demande tous les mots, dans n’importe quel ordre', () => {
    expect(trouve('  vim   droits ')).toBe(true)
    expect(trouve('vim windows')).toBe(false)
  })

  it('trouve un texte tapé sur un téléphone, et l’inverse', () => {
    for (const mots of ["n'est pas", 'n’est pas', 'coeur', 'cœur'])
      expect(trouve(mots), mots).toBe(true)
  })

  it('prend les signes au pied de la lettre', () => {
    for (const mots of ['.*', '[a-z]', '(', '\\', '%', '_']) expect(trouve(mots), mots).toBe(false)
  })
})

describe('etatDe', () => {
  it('compte les jours, sans jamais annoncer le futur', () => {
    const ouvert = (ecritLe: string) => etatDe(note({ ecritLe }), LE)
    expect(ouvert(LE)).toBe("ouvert aujourd'hui")
    expect(ouvert('2027-02-09')).toBe('ouvert depuis hier')
    expect(ouvert('2027-02-07')).toBe('ouvert depuis 3 jours')
    // Écrit à Taïwan, relu en atterrissant à Paris la veille au soir.
    expect(ouvert('2027-02-11')).toBe("ouvert aujourd'hui")
  })

  it('dit quand et en combien de temps', () => {
    const resolu = (ecritLe: string) =>
      etatDe(note({ ecritLe, solution: 'Trouvé.', resoluLe: '2027-02-09' }), LE)
    expect(resolu('2027-02-09')).toBe('résolu le 9 février, le jour même')
    expect(resolu('2027-02-08')).toBe('résolu le 9 février, en 1 jour')
    expect(resolu('2027-02-01')).toBe('résolu le 9 février, en 8 jours')
    expect(etatDe(note({ genre: 'note', ecritLe: '2027-02-01' }), LE)).toBe('1er février')
  })
})

describe('decouperNote', () => {
  it('laisse un texte simple tel quel', () => {
    const texte = '  aligné\n\n<b>pas du HTML</b> et **pas de gras**'
    expect(decouperNote(texte)).toEqual([{ genre: 'texte', texte }])
  })

  it('sort les blocs de commandes, au caractère près', () => {
    expect(
      decouperNote('Avant :\n\n```bash\nfind / -perm -4000 \\\n  2>/dev/null\n```\n\nAprès.'),
    ).toEqual([
      { genre: 'texte', texte: 'Avant :' },
      { genre: 'bloc', texte: 'find / -perm -4000 \\\n  2>/dev/null' },
      { genre: 'texte', texte: 'Après.' },
    ])
  })

  it('garde un bloc jamais fermé, et oublie un bloc vide', () => {
    expect(decouperNote('```\nid\nwhoami')).toEqual([{ genre: 'bloc', texte: 'id\nwhoami' }])
    expect(decouperNote('Rien :\n```\n```')).toEqual([{ genre: 'texte', texte: 'Rien :' }])
  })

  it('ne prend pas du code sur une ligne pour un bloc', () => {
    expect(decouperNote('```sudo -l```')).toEqual([{ genre: 'texte', texte: '```sudo -l```' }])
    expect(separerLeCode('```sudo -l```')).toEqual([{ genre: 'code', texte: 'sudo -l' }])
  })
})

describe('separerLeCode', () => {
  it('sépare le code du reste', () => {
    expect(separerLeCode('Tape `ls **/*.conf` ici')).toEqual([
      { genre: 'texte', texte: 'Tape ' },
      { genre: 'code', texte: 'ls **/*.conf' },
      { genre: 'texte', texte: ' ici' },
    ])
  })

  it('laisse un accent grave isolé, ou à cheval sur deux lignes', () => {
    for (const texte of ['un ` seul', 'a ` b\nc ` d', '``', '````'])
      expect(separerLeCode(texte)).toEqual([{ genre: 'texte', texte }])
  })

  it('reste rapide sur un texte tordu', () => {
    const depart = performance.now()
    for (const motif of ['`', '`a', '``a', '` ']) separerLeCode(motif.repeat(4000))
    expect(performance.now() - depart).toBeLessThan(200)
  })
})
