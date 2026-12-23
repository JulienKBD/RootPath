import type { Genre } from '../genres'
import { LIENS, type CleLien } from '../liens'

export type TachePrevue = {
  /** 1 = lundi, 7 = dimanche */
  jour: number
  genre: Genre
  titre: string
  competence: string | null
  minutes: number
  lien: string | null
}

export type Semaine = { numero: number; mission: string; taches: TachePrevue[] }

type Reglages = { lien?: CleLien; genre?: Genre; minutes?: number }

/** [compétence visée, titre, réglages qui changent de la semaine type] */
type Ligne = [competence: string | null, titre: string, reglages?: Reglages]

type Jours = { lun?: Ligne; mar?: Ligne; jeu?: Ligne; sam?: Ligne; dim?: Ligne }

/** La semaine type de 9 h. Le dimanche se partage entre la fiche et la veille. */
const SEMAINE_TYPE = {
  lun: { jour: 1, genre: 'lecon', minutes: 60 },
  mar: { jour: 2, genre: 'guide', minutes: 90 },
  jeu: { jour: 4, genre: 'lab', minutes: 90 },
  sam: { jour: 6, genre: 'lab', minutes: 240 },
  dim: { jour: 7, genre: 'fiche', minutes: 40 },
} as const satisfies Record<keyof Jours, { jour: number; genre: Genre; minutes: number }>

const VEILLE: TachePrevue = {
  jour: 7,
  genre: 'veille',
  titre: 'Résumer une vulnérabilité récente en 5 lignes',
  competence: 'VEI-1',
  minutes: 20,
  lien: LIENS.certfr.url,
}

export function semaine(numero: number, mission: string, jours: Jours): Semaine {
  const taches = (Object.keys(SEMAINE_TYPE) as (keyof Jours)[]).flatMap((cle): TachePrevue[] => {
    const ligne = jours[cle]
    if (!ligne) return []
    const [competence, titre, { lien, ...reglages } = {}] = ligne
    const url = lien ? LIENS[lien].url : null
    return [{ ...SEMAINE_TYPE[cle], ...reglages, titre, competence, lien: url }]
  })
  return { numero, mission, taches: [...taches, VEILLE] }
}

export const pause = (numero: number, mission: string): Semaine => ({
  numero,
  mission,
  taches: [],
})
