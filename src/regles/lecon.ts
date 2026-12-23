import { textesDuBloc, type Module } from '@/contenu/modules/modele'

export type Morceau = { genre: 'texte' | 'code' | 'gras'; texte: string }

/** Sépare le `code` et le **gras** du reste. Le contenu du code n'est jamais interprété. */
export function decouper(texte: string): Morceau[] {
  return texte
    .split(/(`[^`]+`|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((morceau): Morceau => {
      if (/^`[^`]+`$/.test(morceau)) return { genre: 'code', texte: morceau.slice(1, -1) }
      if (/^\*\*[^*]+\*\*$/.test(morceau)) return { genre: 'gras', texte: morceau.slice(2, -2) }
      return { genre: 'texte', texte: morceau }
    })
}

const MOTS_PAR_MINUTE = 180

/** Lecture seule, avec une minute par bloc de commandes pour les essayer. */
export function minutesDeLecture({ lecon, astuces }: Module): number {
  const textes = [...lecon.flatMap(textesDuBloc), ...astuces]
  const mots = textes.join(' ').split(/\s+/).length
  const commandes = lecon.filter((bloc) => typeof bloc === 'object' && 'code' in bloc).length
  return Math.round(mots / MOTS_PAR_MINUTE + commandes)
}
