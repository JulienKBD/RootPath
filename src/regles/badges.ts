import { codesDeLaPhase } from '@/contenu/competences'
import { PHASES_PT1 } from '@/contenu/certifications'
import { NIVEAU_MAX, type Niveaux } from './maitrise'

export type Badge = { id: string; nom: string; obtenu: boolean; detail: string }

const RESEAU = ['NET-1', 'NET-2', 'NET-3', 'NET-4']
const SEMAINES_REGULIERES = 4

/** Un badge récompense une preuve : tout se déduit de ce qui est déjà enregistré. */
export function badges(etat: {
  niveaux: Niveaux
  jalons: ReadonlySet<string>
  projets: ReadonlySet<string>
  certifications: ReadonlySet<string>
  meilleureSerie: number
}): Badge[] {
  const acquises = (codes: string[]) =>
    codes.filter((code) => (etat.niveaux[code] ?? 0) === NIVEAU_MAX).length

  const reseau = acquises(RESEAU)
  const codesPt1 = PHASES_PT1.flatMap(codesDeLaPhase)
  const versPt1 = acquises(codesPt1)
  const certifie = etat.certifications.has('pt1')
  const regulieres = Math.min(etat.meilleureSerie, SEMAINES_REGULIERES)

  const badge = (id: string, nom: string, obtenu: boolean, manque: string, gagne = 'débloqué') => ({
    id,
    nom,
    obtenu,
    detail: obtenu ? gagne : manque,
  })

  return [
    badge('labo', 'Labo prêt', etat.jalons.has('P0'), 'jalon de P0'),
    badge(
      'regulier',
      '4 semaines',
      regulieres === SEMAINES_REGULIERES,
      `${regulieres} sur ${SEMAINES_REGULIERES}`,
    ),
    badge('reseau', 'Réseau', reseau === RESEAU.length, `${reseau} sur ${RESEAU.length}`),
    badge('audit', 'Premier audit', etat.projets.has('2'), 'projet 2'),
    // La condition de la feuille de route : toutes les compétences de P1 à P4, et un examen blanc réussi.
    badge(
      'pt1',
      'PT1',
      certifie || (versPt1 === codesPt1.length && etat.jalons.has('P5')),
      versPt1 === codesPt1.length ? 'examen blanc à réussir' : `${versPt1} sur ${codesPt1.length}`,
      certifie ? 'obtenue' : 'prêt à la passer',
    ),
  ]
}
