import { BRANCHES, competence } from '@/contenu/competences'
import { GENRES, type Genre } from '@/contenu/genres'
import { PHASES } from '@/contenu/phases'
import type { Etat } from '@/donnees/lecture'
import type { Bilan } from './bilan'
import { NIVEAU_MAX } from './maitrise'
import { XP } from './xp'

/** Objectif de la feuille de route. */
export const PART_DE_PRATIQUE = 0.6
const PRATIQUE: Genre[] = ['guide', 'lab', 'projet']

export function dresserProgression(etat: Etat, bilan: Bilan) {
  const faites = etat.taches.filter((tache) => tache.faitLe)
  const competences = Object.values(etat.competences)
  const total = (genres: readonly string[]) =>
    faites
      .filter((tache) => genres.includes(tache.genre))
      .reduce((somme, tache) => somme + tache.minutes, 0)

  const genres = (Object.keys(GENRES) as Genre[]).map((genre) => ({
    genre,
    nom: GENRES[genre],
    minutes: total([genre]),
  }))
  const minutes = genres.reduce((somme, genre) => somme + genre.minutes, 0)

  const source = (nom: string, nombre: number, valeur: number) => ({
    nom,
    nombre,
    valeur,
    points: nombre * valeur,
  })

  return {
    minutes,
    minutesPrevues: PHASES.reduce((somme, phase) => somme + phase.heures * 60, 0),
    genres,
    /** De 0 à 1. null tant que rien n'est fait : 0 % serait un reproche injuste. */
    pratique: minutes > 0 ? total(PRATIQUE) / minutes : null,
    xp: [
      source('Tâches faites', faites.length, XP.tache),
      source(
        'Compétences au niveau 3',
        competences.filter((c) => c.niveau === NIVEAU_MAX).length,
        XP.acquise,
      ),
      source(
        "« Je sais l'expliquer »",
        competences.filter((c) => c.expliqueeLe).length,
        XP.expliquee,
      ),
      source('Projets terminés', Object.keys(etat.projets).length, XP.projet),
    ],
    /** Les plus faibles d'abord, parmi les phases ouvertes et ce qui se travaille toute l'année. */
    aRenforcer: BRANCHES.filter(
      ({ phase }) => phase === null || bilan.phases[phase] !== 'verrouillee',
    )
      .flatMap(({ codes }) => codes)
      .map((code) => ({
        code,
        titre: competence(code)!.titre,
        niveau: bilan.niveaux[code] ?? 0,
      }))
      .filter(({ niveau }) => niveau < NIVEAU_MAX)
      .sort((a, b) => a.niveau - b.niveau),
  }
}
