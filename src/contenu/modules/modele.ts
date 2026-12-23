import type { CleLien } from '../liens'

/** Dans les textes, `code` et **gras** sont mis en forme. Rien d'autre. */
export type Bloc =
  | string
  | { titre: string }
  | { code: string; legende?: string }
  | { liste: string[] }
  | { tableau: { entete: string[]; lignes: string[][] } }

export type Question = {
  question: string
  bonne: string
  /** Trois réponses fausses, mais crédibles. L'ordre est mélangé à l'affichage. */
  autres: [string, string, string]
  explication: string
}

/** Un lien pour pratiquer, avec les compétences qu'il fait travailler. */
export type Entrainement = { lien: CleLien; quoi: string; competences: string[] }

export type Module = {
  code: string
  /** Ce que la leçon permet de faire, en une phrase. */
  promesse: string
  lecon: Bloc[]
  astuces: string[]
  liens: Entrainement[]
  quiz: Question[]
}

export function textesDuBloc(bloc: Bloc): string[] {
  if (typeof bloc === 'string') return [bloc]
  if ('titre' in bloc) return [bloc.titre]
  if ('liste' in bloc) return bloc.liste
  if ('tableau' in bloc) return [...bloc.tableau.entete, ...bloc.tableau.lignes.flat()]
  return bloc.legende ? [bloc.legende] : []
}

export const textesDuModule = ({ promesse, lecon, astuces, liens, quiz }: Module): string[] => [
  promesse,
  ...lecon.flatMap(textesDuBloc),
  ...astuces,
  ...liens.map(({ quoi }) => quoi),
  ...quiz.flatMap((q) => [q.question, q.bonne, ...q.autres, q.explication]),
]

export const q = (
  question: string,
  bonne: string,
  autres: Question['autres'],
  explication: string,
): Question => ({ question, bonne, autres, explication })
