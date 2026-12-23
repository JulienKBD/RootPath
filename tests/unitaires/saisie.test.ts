import { expect, it } from 'vitest'
import { lireSaisieTache } from '@/donnees/saisie'

const formulaire = (champs: Record<string, string> = {}) => {
  const donnees = new FormData()
  const defaut = {
    titre: 'Relire mes notes',
    genre: 'fiche',
    competence: 'NET-1',
    semaine: '6',
    jour: '3',
    minutes: '30',
    lien: '',
  }
  for (const [cle, valeur] of Object.entries({ ...defaut, ...champs })) donnees.set(cle, valeur)
  return donnees
}

it('lit un formulaire complet', () => {
  expect(lireSaisieTache(formulaire({ lien: 'https://tryhackme.com/room/nmap01' }))).toEqual({
    saisie: {
      titre: 'Relire mes notes',
      genre: 'fiche',
      competence: 'NET-1',
      semaine: 6,
      jour: 3,
      minutes: 30,
      lien: 'https://tryhackme.com/room/nmap01',
    },
  })
})

it('accepte de laisser vides la compétence, le jour et le lien', () => {
  const { saisie } = lireSaisieTache(formulaire({ competence: '', jour: '', lien: '  ' }))
  expect(saisie).toMatchObject({ competence: null, jour: null, lien: null })
})

it('refuse un lien piégé ou incomplet', () => {
  for (const lien of [
    'javascript:alert(1)',
    'data:text/html,x',
    'JaVaScRiPt:alert(1)',
    'tryhackme',
  ])
    expect(lireSaisieTache(formulaire({ lien })).erreurs?.lien).toMatch(/https/)
})

it('explique chaque champ refusé', () => {
  expect(lireSaisieTache(formulaire({ titre: '   ' })).erreurs?.titre).toBe(
    'Donne un titre à la tâche.',
  )
  expect(lireSaisieTache(formulaire({ titre: 'a'.repeat(201) })).erreurs?.titre).toMatch(/200/)
  expect(lireSaisieTache(formulaire({ minutes: '0' })).erreurs?.minutes).toMatch(/5/)
  expect(lireSaisieTache(formulaire({ minutes: 'abc' })).erreurs?.minutes).toMatch(/5/)
  for (const [champ, valeur] of [
    ['semaine', '53'],
    ['jour', '8'],
    ['genre', 'pirate'],
    ['competence', 'ZZZ-9'],
  ] as const)
    expect(lireSaisieTache(formulaire({ [champ]: valeur })).erreurs?.[champ]).toBeTruthy()
})
