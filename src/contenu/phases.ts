export type PhaseId = 'P0' | 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6'

export type Phase = {
  id: PhaseId
  /** Nom court, pour les endroits étroits. */
  nom: string
  titre: string
  /** Première et dernière semaine, comprises. */
  de: number
  a: number
  heures: number
  jalon: string
}

export const PHASES: Phase[] = [
  {
    id: 'P0',
    nom: 'Installation',
    titre: 'Installation et diagnostic',
    de: 1,
    a: 1,
    heures: 10,
    jalon: 'Labo prêt, niveau mesuré',
  },
  {
    id: 'P1',
    nom: 'Fondamentaux',
    titre: 'Révision des fondamentaux',
    de: 2,
    a: 8,
    heures: 60,
    jalon: 'Chaque notion expliquée sans notes',
  },
  {
    id: 'P2',
    nom: 'Web et API',
    titre: 'Web et API',
    de: 9,
    a: 20,
    heures: 110,
    jalon: 'Premier audit web',
  },
  {
    id: 'P3',
    nom: 'Réseau',
    titre: 'Réseau et élévation de privilèges',
    de: 25,
    a: 33,
    heures: 80,
    jalon: 'Première machine compromise seul',
  },
  {
    id: 'P4',
    nom: 'Active Directory',
    titre: 'Windows et Active Directory',
    de: 34,
    a: 41,
    heures: 70,
    jalon: 'Labo AD audité',
  },
  {
    id: 'P5',
    nom: 'Consolidation',
    titre: 'Consolidation',
    de: 42,
    a: 47,
    heures: 50,
    jalon: 'Examen blanc réussi avec rapport',
  },
  {
    id: 'P6',
    nom: 'Portfolio',
    titre: 'Portfolio et stage',
    de: 48,
    a: 52,
    heures: 20,
    jalon: 'CV et rapport prêts',
  },
]

/** Semaine de marge, puis déménagement : aucune heure prévue, la série n'y perd rien. */
export const SEMAINES_NEUTRES: ReadonlyMap<number, string> = new Map([
  [21, 'Semaine de marge'],
  [22, 'Pause déménagement'],
  [23, 'Pause déménagement'],
  [24, 'Pause déménagement'],
])

export const phaseDeLaSemaine = (semaine: number): Phase | null =>
  PHASES.find((phase) => semaine >= phase.de && semaine <= phase.a) ?? null
