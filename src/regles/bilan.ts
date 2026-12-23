import type { Etat } from '@/donnees/lecture'
import { badges } from './badges'
import { ecart, NB_SEMAINES, PREMIER_JOUR, semaineAffichee, semaineDe, type Jour } from './dates'
import { courbePrevue, courbeReelle, domaines, NIVEAU_MAX, type Niveaux } from './maitrise'
import { etatsDesPhases } from './phases'
import { exerciceDu, type Etape } from './revisions'
import { serie } from './serie'
import { niveauPour, totalXp } from './xp'

export type RendezVous = {
  code: string
  /** L'expliquer sans notes, ou refaire un exercice pour garder le niveau 3. */
  genre: 'expliquer' | 'exercice'
  etape: Etape
  le: Jour
}

function rendezVous(etat: Etat): RendezVous[] {
  const liste = Object.values(etat.competences).flatMap((competence): RendezVous[] => {
    const { code, reviserLe } = competence
    const etape = competence.etape as Etape
    const exercice = exerciceDu(competence)
    return [
      ...(reviserLe ? [{ code, genre: 'expliquer' as const, etape, le: reviserLe }] : []),
      ...(exercice ? [{ code, genre: 'exercice' as const, etape: 0 as const, le: exercice }] : []),
    ]
  })
  return liste.sort((a, b) => a.le.localeCompare(b.le) || a.code.localeCompare(b.code))
}

/** Les heures comptent dans la semaine où elles sont faites. Avant le départ, dans la première. */
export function minutesParSemaine(taches: Etat['taches']): Map<number, number> {
  const minutes = new Map<number, number>()
  for (const tache of taches) {
    if (!tache.faitLe) continue
    const semaine = Math.max(1, semaineDe(tache.faitLe))
    minutes.set(semaine, (minutes.get(semaine) ?? 0) + tache.minutes)
  }
  return minutes
}

/** Tout ce que montrent les pages, déduit de l'état : aucun chiffre n'est enregistré à part. */
export function dresserBilan(etat: Etat, aujourdhui: Jour) {
  const semaine = semaineAffichee(aujourdhui)
  const semaineReelle = Math.max(1, semaineDe(aujourdhui))
  const competences = Object.values(etat.competences)
  const niveaux: Niveaux = Object.fromEntries(competences.map((c) => [c.code, c.niveau]))
  const jalons = new Set(Object.keys(etat.jalons))
  const projets = new Set(Object.keys(etat.projets))
  const minutes = minutesParSemaine(etat.taches)
  const suite = serie(minutes, semaineReelle)
  const agenda = rendezVous(etat)

  const xp = totalXp({
    taches: etat.taches.filter((tache) => tache.faitLe).length,
    acquises: competences.filter((c) => c.niveau === NIVEAU_MAX).length,
    expliquees: competences.filter((c) => c.expliqueeLe).length,
    projets: projets.size,
  })

  return {
    aujourdhui,
    semaine,
    /** Continue après 52, quand l'année est finie. */
    semaineReelle,
    joursAvantDepart: Math.max(0, ecart(aujourdhui, PREMIER_JOUR)),
    termine: semaineReelle > NB_SEMAINES,
    xp,
    niveau: niveauPour(xp),
    serie: suite,
    minutes,
    niveaux,
    phases: etatsDesPhases({ niveaux, jalons, semaine }),
    aRevoir: agenda.filter(({ le }) => le <= aujourdhui),
    prochain: agenda.find(({ le }) => le > aujourdhui) ?? null,
    badges: badges({
      niveaux,
      jalons,
      projets,
      certifications: new Set(Object.keys(etat.certifications)),
      meilleureSerie: suite.meilleure,
    }),
    courbes: { prevue: courbePrevue(), reelle: courbeReelle(etat.releves, semaine) },
    domaines: domaines(niveaux),
  }
}

export type Bilan = ReturnType<typeof dresserBilan>
