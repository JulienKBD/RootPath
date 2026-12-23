import { expect, it } from 'vitest'
import type { Question } from '@/contenu/modules/modele'
import { corriger, tirer } from '@/regles/quiz'

const questions: Question[] = Array.from({ length: 10 }, (_, i) => ({
  question: `Question ${i}`,
  bonne: `juste ${i}`,
  autres: [`a${i}`, `b${i}`, `c${i}`],
  explication: 'Parce que.',
}))
const bonnes = (numeros: number[]) =>
  numeros.map((numero) => ({ numero, choix: `juste ${numero}` }))

it('tire cinq questions différentes, avec tous leurs choix', () => {
  const tirage = tirer(questions)
  expect(new Set(tirage.map(({ numero }) => numero)).size).toBe(5)
  for (const { numero, choix } of tirage)
    expect([...choix].sort()).toEqual(
      [`a${numero}`, `b${numero}`, `c${numero}`, `juste ${numero}`].sort(),
    )
})

it('mélange les questions et la place de la bonne réponse', () => {
  const places = new Set<number>()
  const premieres = new Set<number>()
  for (let i = 0; i < 200; i++) {
    const [premiere] = tirer(questions)
    premieres.add(premiere!.numero)
    places.add(premiere!.choix.indexOf(premiere!.bonne))
  }
  expect(places.size).toBe(4)
  expect(premieres.size).toBe(10)
})

it('réussit à 4 sur 5', () => {
  const reponses = bonnes([0, 3, 5, 7, 9])
  expect(corriger(questions, reponses)).toEqual({ bonnes: 5, reussi: true })
  reponses[0]!.choix = 'a0'
  expect(corriger(questions, reponses)).toEqual({ bonnes: 4, reussi: true })
  reponses[1]!.choix = 'a3'
  expect(corriger(questions, reponses)).toEqual({ bonnes: 3, reussi: false })
})

it('refuse un envoi trafiqué : répétition, manque, numéro inconnu', () => {
  expect(corriger(questions, bonnes([1, 1, 1, 1, 1]))).toBeNull()
  expect(corriger(questions, bonnes([1, 2, 3, 4]))).toBeNull()
  expect(corriger(questions, bonnes([1, 2, 3, 4, 99]))).toBeNull()
})
