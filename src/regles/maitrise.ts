import { codesDeLaPhase, TOUS_LES_CODES } from '@/contenu/competences'
import { PHASES, SEMAINES_NEUTRES } from '@/contenu/phases'
import { NB_SEMAINES, semaineDe, type Jour } from './dates'

export const NIVEAU_MAX = 3

/** Niveau de 0 à 3 par code. Absent : 0. */
export type Niveaux = Readonly<Record<string, number>>

export type Releve = { competence: string; niveau: number; le: Jour }

/** De 0 à 1 : somme des niveaux rapportée au maximum. */
export const part = (niveaux: Niveaux, codes: readonly string[]): number =>
  codes.reduce((somme, code) => somme + (niveaux[code] ?? 0), 0) / (codes.length * NIVEAU_MAX)

/** Tout doit être acquis à la fin de P5, avant de préparer les candidatures. */
const FIN_DU_PREVU = 47

/** Part des semaines de travail déjà passées, de 0 à 1. */
function avancement(de: number, a: number, semaine: number): number {
  let faites = 0
  let total = 0
  for (let s = de; s <= a; s++) {
    if (SEMAINES_NEUTRES.has(s)) continue
    total++
    if (s <= semaine) faites++
  }
  return faites / total
}

const blocs = [
  ...PHASES.map(({ id, de, a }) => ({ nombre: codesDeLaPhase(id).length, de, a })),
  { nombre: codesDeLaPhase(null).length, de: 1, a: FIN_DU_PREVU },
].filter((bloc) => bloc.nombre > 0)

/** En pourcentage, à la fin de chaque semaine, de 0 (le départ) à 52. */
export const courbePrevue = (): number[] =>
  Array.from(
    { length: NB_SEMAINES + 1 },
    (_, semaine) =>
      (100 * blocs.reduce((s, { nombre, de, a }) => s + nombre * avancement(de, a, semaine), 0)) /
      TOUS_LES_CODES.length,
  )

/** En pourcentage, du départ à la semaine donnée. Les relevés sont dans l'ordre où ils ont été faits. */
export function courbeReelle(releves: readonly Releve[], semaine: number): number[] {
  const niveaux: Record<string, number> = {}
  const courbe = [0]
  let suivant = 0
  for (let s = 1; s <= semaine; s++) {
    // Le travail d'avant le départ compte dans la première semaine.
    while (suivant < releves.length && semaineDe(releves[suivant]!.le) <= s) {
      const { competence, niveau } = releves[suivant++]!
      niveaux[competence] = niveau
    }
    courbe.push(100 * part(niveaux, TOUS_LES_CODES))
  }
  return courbe
}

const DOMAINES = [
  { id: 'systemes', nom: 'Systèmes', familles: ['LIN', 'WIN'] },
  { id: 'net', nom: 'Réseau', familles: ['NET'] },
  { id: 'scripts', nom: 'Scripts et crypto', familles: ['SCR', 'CRY'] },
  { id: 'web', nom: 'Web', familles: ['WEB'] },
  { id: 'pentest', nom: 'Pentest', familles: ['PEN'] },
  { id: 'ad', nom: 'Active Directory', familles: ['AD'] },
  { id: 'rapport', nom: 'Rapport et veille', familles: ['REP', 'DEF', 'VEI'] },
].map(({ id, nom, familles }) => ({
  id,
  nom,
  codes: TOUS_LES_CODES.filter((code) => familles.includes(code.split('-')[0]!)),
}))

export const domaines = (niveaux: Niveaux) =>
  DOMAINES.map((domaine) => ({ ...domaine, part: part(niveaux, domaine.codes) }))
