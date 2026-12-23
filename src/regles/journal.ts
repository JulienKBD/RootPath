import { TOUS_LES_CODES } from '@/contenu/competences'
import type { Note } from '@/prisma/client'
import { ecart, jourEtMois, type Jour } from './dates'
import { parSemaine } from './par-semaine'

/** Un blocage reste ouvert tant que ce qui a débloqué n'est pas écrit. */
export const estOuvert = ({ genre, solution }: Pick<Note, 'genre' | 'solution'>): boolean =>
  genre === 'blocage' && solution === null

/** Résolu, un blocage compte pour le jour de sa solution : il arrive en haut du journal, pas loin derrière. */
const dernierJour = ({ ecritLe, resoluLe }: Note): Jour => resoluLe ?? ecritLe

export const recentesDAbord = (a: Note, b: Note): number =>
  dernierJour(b).localeCompare(dernierJour(a)) || b.id - a.id

/** Sans accents, majuscules ni apostrophes typographiques : un téléphone et un ordinateur écrivent pareil. */
const aplatir = (texte: string): string =>
  texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’ʼ]/g, "'")
    .replace(/œ/g, 'oe')

function contient(note: Note, mots: string[]): boolean {
  const { titre, competence, texte, essaye, solution } = note
  const tout = aplatir([titre, competence, texte, essaye, solution].join('\n'))
  return mots.every((mot) => tout.includes(mot))
}

export type Filtre = { recherche: string; code: string | null }

export function trierJournal(
  notes: readonly Note[],
  { recherche, code }: Filtre,
  aujourdhui: Jour,
) {
  const mots = aplatir(recherche).split(/\s+/).filter(Boolean)
  const retenues = notes
    .filter((note) => (!code || note.competence === code) && contient(note, mots))
    .sort(recentesDAbord)
  return {
    nombre: retenues.length,
    ouverts: retenues.filter(estOuvert),
    semaines: parSemaine(
      retenues.filter((note) => !estOuvert(note)),
      dernierJour,
      aujourdhui,
    ).map(({ elements, ...semaine }) => ({ ...semaine, notes: elements })),
  }
}

/** Les compétences présentes dans le journal, dans l'ordre du parcours. */
export function codesDuJournal(notes: readonly Note[]): string[] {
  const presents = new Set(notes.map(({ competence }) => competence))
  return TOUS_LES_CODES.filter((code) => presents.has(code))
}

/** « ouvert depuis 3 jours », « résolu le 9 février, en 2 jours » */
export function etatDe(note: Note, aujourdhui: Jour): string {
  const { genre, ecritLe, resoluLe } = note
  if (genre === 'note') return jourEtMois(ecritLe)
  if (resoluLe) {
    const jours = ecart(ecritLe, resoluLe)
    const duree = jours > 0 ? `en ${jours} jour${jours > 1 ? 's' : ''}` : 'le jour même'
    return `résolu le ${jourEtMois(resoluLe)}, ${duree}`
  }
  const jours = ecart(ecritLe, aujourdhui)
  if (jours <= 0) return "ouvert aujourd'hui"
  return `ouvert depuis ${jours === 1 ? 'hier' : `${jours} jours`}`
}

export type Passage = { genre: 'texte' | 'bloc'; texte: string }

/** Une ligne de trois accents graves ouvre un bloc, avec ou sans nom de langage. Seule, elle le ferme. */
const OUVRE = /^\s*```[^`]*$/
const FERME = /^\s*```\s*$/

/** Sépare les blocs de commandes du reste. Rien d'autre n'est interprété. */
export function decouperNote(texte: string): Passage[] {
  const passages: { genre: Passage['genre']; lignes: string[] }[] = [{ genre: 'texte', lignes: [] }]
  for (const ligne of texte.split('\n')) {
    const courant = passages.at(-1)!
    if (courant.genre === 'texte' && OUVRE.test(ligne)) passages.push({ genre: 'bloc', lignes: [] })
    else if (courant.genre === 'bloc' && FERME.test(ligne))
      passages.push({ genre: 'texte', lignes: [] })
    else courant.lignes.push(ligne)
  }
  return passages
    .map(({ genre, lignes }) => ({ genre, texte: sansLignesVidesAutour(lignes.join('\n')) }))
    .filter(({ texte }) => texte !== '')
}

/** L'alignement de la première ligne compte : on ne retire que des lignes entières. */
export const sansLignesVidesAutour = (texte: string): string =>
  texte.replace(/^(?:[^\S\n]*\n)+/, '').trimEnd()

export type Morceau = { genre: 'texte' | 'code'; texte: string }

/** Sépare le `code` du reste, sur une même ligne. */
export const separerLeCode = (texte: string): Morceau[] =>
  texte
    .split(/((?<!`)`+[^`\n]+`+)/)
    // split intercale ce que capture la parenthèse : un morceau sur deux est du code.
    .map((morceau, rang): Morceau =>
      rang % 2 === 1
        ? { genre: 'code', texte: morceau.replace(/^`+|`+$/g, '') }
        : { genre: 'texte', texte: morceau },
    )
    .filter(({ texte }) => texte !== '')
