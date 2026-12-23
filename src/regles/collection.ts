import { PHASES_PT1 } from '@/contenu/certifications'
import { codesDeLaPhase } from '@/contenu/competences'
import { PHASES, SEMAINES_NEUTRES } from '@/contenu/phases'
import { PROJETS } from '@/contenu/projets'
import type { Etat } from '@/donnees/lecture'
import type { Bilan } from './bilan'
import { jourEtMois, joursDeLaSemaine, semaineDe, type Jour } from './dates'
import { NIVEAU_MAX, type Niveaux } from './maitrise'
import { resteDansLaPhase } from './phases'
import { MINUTES_SERIE } from './serie'
import { accorder } from './textes'

export type BadgeCollection = {
  id: string
  groupe: 'Phases' | 'Projets' | 'Régularité' | 'Domaines' | 'Premières fois'
  nom: string
  etat: 'debloque' | 'en-cours' | 'verrouille'
  /** Ce qui manque, ou la condition d'ouverture. Vide une fois débloqué. */
  detail: string
  le: Jour | null
  fait: number
  total: number
}

const SERIES = [4, 8, 16]

const dernier = (jours: (Jour | null | undefined)[]): Jour | null =>
  jours.reduce<Jour | null>((max, jour) => (jour && (!max || jour > max) ? jour : max), null)
const premier = (jours: (Jour | null | undefined)[]): Jour | null =>
  jours.reduce<Jour | null>((min, jour) => (jour && (!min || jour < min) ? jour : min), null)

const acquises = (niveaux: Niveaux, codes: readonly string[]) =>
  codes.filter((code) => (niveaux[code] ?? 0) === NIVEAU_MAX).length

/** Le jour où les 3 h de la semaine ont été atteintes. */
function jourDesTroisHeures(taches: Etat['taches'], semaine: number): Jour | null {
  let minutes = 0
  const faites = taches
    .flatMap(({ faitLe, minutes }) => (faitLe ? [{ faitLe, minutes }] : []))
    .filter(({ faitLe }) => Math.max(1, semaineDe(faitLe)) === semaine)
    .sort((a, b) => a.faitLe.localeCompare(b.faitLe))
  for (const tache of faites) {
    minutes += tache.minutes
    if (minutes >= MINUTES_SERIE) return tache.faitLe
  }
  return null
}

/** Semaine où une série a atteint cette longueur pour la première fois. Mêmes règles que serie.ts. */
function semaineDeLaSerie({ minutes, semaineReelle }: Bilan, longueur: number): number | null {
  let suite = 0
  for (let s = 1; s <= semaineReelle; s++) {
    if ((minutes.get(s) ?? 0) >= MINUTES_SERIE) suite++
    else if (!SEMAINES_NEUTRES.has(s)) suite = 0
    if (suite >= longueur) return s
  }
  return null
}

/** Tous les badges, déduits de l'état. Une phase ou un domaine se referme si une compétence redescend. */
export function dresserCollection(etat: Etat, bilan: Bilan): BadgeCollection[] {
  const { niveaux, phases } = bilan
  const jalons = new Set(Object.keys(etat.jalons))
  const acquisLe = (codes: readonly string[]) =>
    codes.map((code) => etat.competences[code]?.acquiseLe)

  const desPhases = PHASES.map((phase): BadgeCollection => {
    const codes = codesDeLaPhase(phase.id)
    const reste = resteDansLaPhase(phase.id, { niveaux, jalons })
    const total = codes.length + 1
    const commun = {
      id: `phase-${phase.id}`,
      groupe: 'Phases' as const,
      nom: phase.nom,
      fait: total - reste.competences - (reste.jalon ? 1 : 0),
      total,
    }
    if (phases[phase.id] === 'finie')
      return {
        ...commun,
        etat: 'debloque',
        detail: '',
        le: dernier([etat.jalons[phase.id], ...acquisLe(codes)]),
      }
    if (phases[phase.id] === 'verrouillee')
      return {
        ...commun,
        etat: 'verrouille',
        detail: `s'ouvre le ${jourEtMois(joursDeLaSemaine(phase.de)[0]!)}`,
        le: null,
      }
    const manque = [
      reste.competences > 0 && accorder(reste.competences, 'compétence'),
      reste.jalon && 'le jalon',
    ]
    return {
      ...commun,
      etat: 'en-cours',
      detail: `reste ${manque.filter(Boolean).join(' et ')}`,
      le: null,
    }
  })

  const desProjets = PROJETS.map(({ id, nom, phase }): BadgeCollection => {
    const termine = etat.projets[id]
    const ouvert = phases[phase] !== 'verrouillee'
    return {
      id: `projet-${id}`,
      groupe: 'Projets',
      nom,
      etat: termine ? 'debloque' : ouvert ? 'en-cours' : 'verrouille',
      detail: termine ? '' : ouvert ? 'à terminer' : `à finir en ${phase}`,
      le: termine?.termineLe ?? null,
      fait: termine ? 1 : 0,
      total: 1,
    }
  })

  const desSeries = SERIES.map((longueur, rang): BadgeCollection => {
    const semaine = semaineDeLaSerie(bilan, longueur)
    const precedente = SERIES[rang - 1]
    const ouverte = !precedente || semaineDeLaSerie(bilan, precedente) !== null
    return {
      id: `serie-${longueur}`,
      groupe: 'Régularité',
      nom: `${longueur} semaines`,
      etat: semaine ? 'debloque' : ouverte ? 'en-cours' : 'verrouille',
      detail: semaine
        ? ''
        : ouverte
          ? `série de ${bilan.serie.actuelle} sur ${longueur}`
          : `après ${precedente} semaines`,
      le: semaine === null ? null : jourDesTroisHeures(etat.taches, semaine),
      fait: semaine ? longueur : bilan.serie.actuelle,
      total: longueur,
    }
  })

  const desDomaines = bilan.domaines.map(({ id, nom, codes, part }): BadgeCollection => {
    const fait = acquises(niveaux, codes)
    const complet = fait === codes.length
    return {
      id: `domaine-${id}`,
      groupe: 'Domaines',
      nom,
      etat: complet ? 'debloque' : part > 0 ? 'en-cours' : 'verrouille',
      detail: complet ? '' : `${fait} sur ${codes.length} au niveau 3`,
      le: complet ? dernier(acquisLe(codes)) : null,
      fait,
      total: codes.length,
    }
  })

  const premiereFois = (
    id: string,
    nom: string,
    jours: (Jour | null)[],
    detail: string,
  ): BadgeCollection => {
    const le = premier(jours)
    return {
      id,
      groupe: 'Premières fois',
      nom,
      etat: le ? 'debloque' : 'en-cours',
      detail: le ? '' : detail,
      le,
      fait: le ? 1 : 0,
      total: 1,
    }
  }

  return [
    ...desPhases,
    ...desProjets,
    ...desSeries,
    ...desDomaines,
    premiereFois(
      'premier-niveau-3',
      'Premier niveau 3',
      etat.releves.filter(({ niveau }) => niveau === NIVEAU_MAX).map(({ le }) => le),
      'une compétence faite seul',
    ),
    premiereFois(
      'premiere-explication',
      "Je sais l'expliquer",
      Object.values(etat.competences).map(({ expliqueeLe }) => expliqueeLe),
      'trois révisions réussies',
    ),
  ]
}

/** Ce que la feuille de route demande avant d'acheter PT1. */
export function conditionsPt1(etat: Etat, { niveaux }: Bilan) {
  const phases = PHASES_PT1.map((id) => {
    const codes = codesDeLaPhase(id)
    const { nom } = PHASES.find((phase) => phase.id === id)!
    return { id, nom, acquises: acquises(niveaux, codes), total: codes.length }
  })
  const fait = phases.reduce((somme, phase) => somme + phase.acquises, 0)
  const total = phases.reduce((somme, phase) => somme + phase.total, 0)
  const examenBlanc = 'P5' in etat.jalons
  return { phases, acquises: fait, total, examenBlanc, prete: fait === total && examenBlanc }
}
