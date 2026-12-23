'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { jourActuel } from '@/acces/appareil'
import { exigerSession, fermerSession } from '@/acces/session'
import { MODULES } from '@/contenu/modules'
import { quand, type Jour } from '@/regles/dates'
import { corriger, QUESTIONS_PAR_QUIZ, type ReponseQuiz } from '@/regles/quiz'
import { XP } from '@/regles/xp'
import { Refus } from './base'
import * as competences from './competences'
import * as etapes from './etapes'
import * as journal from './journal'
import * as resumes from './resumes'
import {
  lireSaisieNote,
  lireSaisieResume,
  lireSaisieTache,
  lireSolution,
  type ErreursNote,
  type ErreursResume,
  type ErreursTache,
} from './saisie'
import * as taches from './taches'
import * as veille from './veille'

export type Reponse =
  | { ok: true; message?: string }
  | { ok: false; erreur: string; erreurs?: ErreursTache & ErreursResume & ErreursNote }

// Les arguments d'une action viennent du navigateur : TypeScript ne les garantit pas.
const numero = z.number().int().positive()
const booleen = z.boolean()
const code = z.string().max(10)
const preuve = z.string().max(2000).nullable()
const niveau = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)])

async function agir(travail: (le: Jour) => Promise<string | undefined>): Promise<Reponse> {
  await exigerSession()
  try {
    const message = await travail(await jourActuel())
    return { ok: true, ...(message && { message }) }
  } catch (erreur) {
    if (erreur instanceof Refus) return { ok: false, erreur: erreur.message }
    console.error(erreur)
    return { ok: false, erreur: "L'enregistrement a échoué. Réessaie dans un instant." }
  } finally {
    // Même après un refus : la page affichait peut-être un état dépassé.
    revalidatePath('/', 'layout')
  }
}

export const marquerFait = async (id: number, fait: boolean) =>
  agir(async (le) => {
    const change = await taches.marquerFait(numero.parse(id), booleen.parse(fait), le)
    if (fait) return change ? `+${XP.tache} XP` : 'Déjà cochée sur un autre appareil.'
  })

export const marquerAppris = async (id: number, appris: boolean) =>
  agir(async (le) => {
    const revision = await taches.marquerAppris(numero.parse(id), booleen.parse(appris), le)
    if (revision) return `${revision} revient demain pour une première révision.`
  })

export async function enregistrerTache(id: number | null, formulaire: FormData): Promise<Reponse> {
  await exigerSession()
  const { saisie, erreurs } = lireSaisieTache(formulaire)
  if (erreurs) return { ok: false, erreur: 'Vérifie les champs signalés.', erreurs }
  return agir(async () => {
    if (id === null) {
      await taches.ajouterTache(saisie)
      return `Tâche ajoutée en semaine ${saisie.semaine}.`
    }
    await taches.modifierTache(numero.parse(id), saisie)
    return 'Tâche modifiée.'
  })
}

export const supprimerTache = async (id: number) =>
  agir(async () => {
    await taches.supprimerTache(numero.parse(id))
    return 'Tâche supprimée.'
  })

export const reporterTache = async (id: number) =>
  agir(async () => `Tâche reportée à la semaine ${await taches.reporterTache(numero.parse(id))}.`)

export const noterCompetence = async (cible: string, valeur: number, texte: string | null) =>
  agir(async (le) => {
    const gagne = await competences.noterCompetence(
      code.parse(cible),
      niveau.parse(valeur),
      preuve.parse(texte),
      le,
    )
    return gagne ? `${cible} au niveau 3 : +${XP.acquise} XP` : `${cible} enregistrée.`
  })

export const demarrerRevision = async (cible: string) =>
  agir(async (le) => {
    await competences.demarrerRevision(code.parse(cible), le)
    return `${cible} revient demain pour une première révision.`
  })

const reponsesQuiz = z
  .array(z.object({ numero: z.number().int().nonnegative(), choix: z.string().max(500) }))
  .max(QUESTIONS_PAR_QUIZ)

/** Le serveur corrige lui-même : le navigateur n'envoie que les réponses choisies. */
export const passerQuiz = async (cible: string, reponses: ReponseQuiz[]) =>
  agir(async (le) => {
    const questions = MODULES[code.parse(cible)]?.quiz
    const resultat = questions && corriger(questions, reponsesQuiz.parse(reponses))
    if (!resultat) throw new Refus('Ce quiz a changé entre-temps. Recommence-le.')
    const revision = await competences.passerQuiz(cible, resultat.reussi, le)
    if (!revision) return
    if (revision.expliqueeLe) return `${cible} : tu sais l'expliquer. +${XP.expliquee} XP`
    return `${cible} : prochaine révision ${quand(revision.reviserLe!, le)}.`
  })

export const repondreRevision = async (cible: string, reussi: boolean) =>
  agir(async (le) => {
    if (reussi && MODULES[cible])
      throw new Refus(`${code.parse(cible)} se valide maintenant avec son quiz.`)
    const { reviserLe, expliqueeLe } = await competences.repondreRevision(
      code.parse(cible),
      booleen.parse(reussi),
      le,
    )
    if (expliqueeLe) return `${cible} : tu sais l'expliquer. +${XP.expliquee} XP`
    if (reviserLe) return `${cible} : prochaine révision ${quand(reviserLe, le)}.`
  })

export const repondreExercice = async (cible: string, reussi: boolean) =>
  agir(async (le) => {
    await competences.repondreExercice(code.parse(cible), booleen.parse(reussi), le)
    return reussi
      ? `${cible} : niveau 3 confirmé.`
      : `${cible} repasse au niveau 2, à retravailler.`
  })

export const marquerJalon = async (phase: string, atteint: boolean) =>
  agir(async (le) => {
    await etapes.marquerJalon(code.parse(phase), booleen.parse(atteint), le)
    if (atteint) return `Jalon de ${phase} atteint.`
  })

export const marquerProjet = async (id: string, termine: boolean, texte: string | null) =>
  agir(async (le) => {
    await etapes.marquerProjet(code.parse(id), booleen.parse(termine), preuve.parse(texte), le)
    if (termine) return `Projet ${id} terminé : +${XP.projet} XP`
  })

export const marquerCertification = async (
  id: string,
  obtenueLe: string | null,
  texte: string | null,
) =>
  agir(async (le) => {
    const jour = z.string().max(10).nullable().parse(obtenueLe)
    await etapes.marquerCertification(code.parse(id), jour, preuve.parse(texte), le)
    return jour ? 'Certification enregistrée. Bravo !' : 'Certification retirée.'
  })

export const basculerLu = async (id: number, lu: boolean) =>
  agir(async (le) => {
    if (booleen.parse(lu)) await veille.marquerLus([numero.parse(id)], le)
    else await veille.remettreALire(numero.parse(id))
    return undefined
  })

export const toutMarquerLu = async (ids: number[]) =>
  agir(async (le) => {
    await veille.marquerLus(z.array(numero).max(500).parse(ids), le)
    return 'Tout est marqué comme lu.'
  })

export async function enregistrerResume(
  id: number | null,
  article: number | null,
  formulaire: FormData,
): Promise<Reponse> {
  await exigerSession()
  const { saisie, erreurs } = lireSaisieResume(formulaire)
  if (erreurs) return { ok: false, erreur: 'Complète les lignes signalées.', erreurs }
  return agir(async (le) => {
    const { tacheCochee } = await resumes.enregistrerResume(
      numero.nullable().parse(id),
      saisie,
      numero.nullable().parse(article),
      le,
    )
    return tacheCochee
      ? `Résumé enregistré, veille de la semaine faite : +${XP.tache} XP`
      : 'Résumé enregistré.'
  })
}

export const supprimerResume = async (id: number) =>
  agir(async () => {
    await resumes.supprimerResume(numero.parse(id))
    return 'Résumé supprimé.'
  })

export async function enregistrerNote(id: number | null, formulaire: FormData): Promise<Reponse> {
  await exigerSession()
  const { saisie, erreurs } = lireSaisieNote(formulaire)
  if (erreurs) return { ok: false, erreur: 'Vérifie les champs signalés.', erreurs }
  return agir(async (le) => {
    await journal.enregistrerNote(numero.nullable().parse(id), saisie, le)
    if (id !== null) return 'Journal mis à jour.'
    if (saisie.genre === 'note') return 'Note enregistrée.'
    return saisie.solution ? 'Blocage noté, avec sa solution.' : 'Blocage noté.'
  })
}

export async function resoudreBlocage(id: number, formulaire: FormData): Promise<Reponse> {
  await exigerSession()
  const { saisie, erreurs } = lireSolution(formulaire)
  if (erreurs) return { ok: false, erreur: 'Écris ce qui a débloqué, même en une ligne.', erreurs }
  return agir(async (le) => {
    await journal.resoudre(numero.parse(id), saisie.solution, le)
    return 'Résolu. La solution est dans ton journal.'
  })
}

export const supprimerNote = async (id: number) =>
  agir(async () => {
    await journal.supprimerNote(numero.parse(id))
    return 'Supprimé du journal.'
  })

export async function seDeconnecter(): Promise<void> {
  await fermerSession()
}
