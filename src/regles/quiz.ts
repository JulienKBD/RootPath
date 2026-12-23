import type { Question } from '@/contenu/modules/modele'

export const QUESTIONS_PAR_QUIZ = 5
export const SEUIL = 4

/** Une question tirée : son numéro dans la réserve, et ses choix dans le désordre. */
export type QuestionTiree = Question & { numero: number; choix: string[] }
export type ReponseQuiz = { numero: number; choix: string }

function melanger<T>(liste: readonly T[]): T[] {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j]!, copie[i]!]
  }
  return copie
}

export const tirer = (questions: readonly Question[]): QuestionTiree[] =>
  melanger(questions.map((question, numero) => ({ ...question, numero })))
    .slice(0, QUESTIONS_PAR_QUIZ)
    .map((question) => ({ ...question, choix: melanger([question.bonne, ...question.autres]) }))

/** null : l'envoi ne correspond pas à un quiz complet. */
export function corriger(
  questions: readonly Question[],
  reponses: readonly ReponseQuiz[],
): { bonnes: number; reussi: boolean } | null {
  const numeros = new Set(reponses.map(({ numero }) => numero))
  if (reponses.length !== QUESTIONS_PAR_QUIZ || numeros.size !== QUESTIONS_PAR_QUIZ) return null
  if (reponses.some(({ numero }) => !questions[numero])) return null
  const bonnes = reponses.filter(({ numero, choix }) => questions[numero]!.bonne === choix).length
  return { bonnes, reussi: bonnes >= SEUIL }
}
