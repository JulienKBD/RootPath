import type { PhaseId } from './phases'

export type Projet = {
  id: string
  nom: string
  livrable: string
  /** Condition de fin, mot pour mot celle de la feuille de route. */
  fini: string
  /** Phase pendant laquelle il se termine. */
  phase: PhaseId
}

export const PROJETS: Projet[] = [
  {
    id: '1',
    nom: 'Outil de reconnaissance',
    livrable: 'Code Python, tests, export JSON et HTML',
    fini: "Refuse toute cible hors d'une liste autorisée ; un tiers peut l'installer avec le README",
    phase: 'P3',
  },
  {
    id: '2',
    nom: "Audit et correction d'une appli web",
    livrable: 'Rapport et correctifs',
    fini: '5 vulnérabilités prouvées, corrigées, revérifiées',
    phase: 'P2',
  },
  {
    id: '3',
    nom: 'Audit de MiddleCloud',
    livrable: 'Modèle de menaces et rapport interne',
    fini: "Les secrets, l'authentification et l'API sont passés en revue",
    phase: 'P3',
  },
  {
    id: '4',
    nom: 'Labo Active Directory et rapport final',
    livrable: 'Rapport de pentest anonymisé',
    fini: 'Chaque faille a preuve, gravité, correction et détection',
    phase: 'P6',
  },
]
