import { codesDeLaPhase } from '@/contenu/competences'
import { PHASES, type PhaseId } from '@/contenu/phases'
import { NIVEAU_MAX, type Niveaux } from './maitrise'

export type EtatPhase = 'finie' | 'en-cours' | 'verrouillee'

type Avancee = { niveaux: Niveaux; jalons: ReadonlySet<string> }

/** Ce qu'il manque pour finir une phase. */
export const resteDansLaPhase = (phase: PhaseId, { niveaux, jalons }: Avancee) => ({
  competences: codesDeLaPhase(phase).filter((code) => (niveaux[code] ?? 0) < NIVEAU_MAX).length,
  jalon: !jalons.has(phase),
})

/**
 * Une phase s'ouvre quand la précédente est finie, ou quand sa semaine arrive : les dates sont indicatives,
 * mais on ne reste pas bloqué pour une compétence en retard.
 */
export function etatsDesPhases(avancee: Avancee & { semaine: number }): Record<PhaseId, EtatPhase> {
  const etats = {} as Record<PhaseId, EtatPhase>
  let precedenteFinie = true
  for (const { id, de } of PHASES) {
    const reste = resteDansLaPhase(id, avancee)
    const finie = reste.competences === 0 && !reste.jalon
    const ouverte = precedenteFinie || avancee.semaine >= de
    etats[id] = finie ? 'finie' : ouverte ? 'en-cours' : 'verrouillee'
    precedenteFinie = finie
  }
  return etats
}
