export const GENRES = {
  lecon: 'Leçon',
  guide: 'Lab guidé',
  lab: 'Lab',
  projet: 'Projet',
  fiche: 'Fiche',
  veille: 'Veille',
} as const

export type Genre = keyof typeof GENRES

export const estUnGenre = (texte: string): texte is Genre => Object.hasOwn(GENRES, texte)
