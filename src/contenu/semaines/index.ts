import type { Semaine } from './modele'
import { SEMAINES_P0_P1 } from './p0-p1'
import { SEMAINES_P2 } from './p2'
import { SEMAINES_P3 } from './p3'
import { SEMAINES_P4 } from './p4'
import { SEMAINES_P5_P6 } from './p5-p6'

export type { Semaine, TachePrevue } from './modele'

/** Le programme de l'année. Il remplit la base une seule fois : ensuite, Julien le modifie dans l'application. */
export const SEMAINES: Semaine[] = [
  ...SEMAINES_P0_P1,
  ...SEMAINES_P2,
  ...SEMAINES_P3,
  ...SEMAINES_P4,
  ...SEMAINES_P5_P6,
]

export const mission = (semaine: number): string => SEMAINES[semaine - 1]!.mission
