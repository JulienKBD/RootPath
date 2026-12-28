import { describe, expect, it } from 'vitest'
import { codesDeLaPhase, competence } from '@/contenu/competences'
import { MODULES } from '@/contenu/modules'
import { textesDuModule } from '@/contenu/modules/modele'
import { decouper, minutesDeLecture } from '@/regles/lecon'

const modules = Object.values(MODULES).filter((module) => module !== undefined)

it('couvre les fondamentaux, le web, la reconnaissance, l’annuaire et la défense', () => {
  const web = ['WEB-1', 'WEB-2', 'WEB-3', 'WEB-4', 'WEB-5', 'WEB-10', 'WEB-11', 'WEB-12']
  const reseau = [
    'PEN-1',
    'PEN-2',
    'PEN-3',
    'PEN-4',
    'PEN-5',
    'PEN-6',
    'PEN-7',
    'PEN-8',
    'PEN-9',
    'PEN-10',
    'AD-1',
    'AD-2',
    'AD-3',
    'AD-4',
    'AD-5',
    'AD-6',
  ]
  const transversal = ['REP-1', 'REP-2', 'REP-3', 'REP-4', 'DEF-1', 'DEF-2', 'VEI-1']
  for (const code of [...codesDeLaPhase('P1'), ...web, ...reseau, ...transversal])
    expect(MODULES[code], code).toBeDefined()
  for (const [code, module] of Object.entries(MODULES)) {
    expect(competence(code), code).toBeDefined()
    expect(module?.code).toBe(code)
  }
})

describe.each(modules)('$code', (module) => {
  it('se lit en quelques minutes et propose de quoi pratiquer', () => {
    const minutes = minutesDeLecture(module)
    expect(minutes).toBeGreaterThanOrEqual(3)
    expect(minutes).toBeLessThanOrEqual(15)
    expect(module.astuces.length).toBeGreaterThanOrEqual(3)
    expect(module.liens.length).toBeGreaterThanOrEqual(1)
  })

  it('a au moins dix questions bien formées', () => {
    expect(module.quiz.length).toBeGreaterThanOrEqual(10)
    expect(new Set(module.quiz.map((q) => q.question)).size).toBe(module.quiz.length)
    for (const { question, bonne, autres, explication } of module.quiz) {
      expect(new Set([bonne, ...autres]).size, question).toBe(4)
      expect(explication.length, question).toBeGreaterThan(20)
    }
  })

  it('ne trahit pas la bonne réponse par sa longueur', () => {
    const plusLongues = module.quiz.filter(
      ({ bonne, autres }) => bonne.length > Math.max(...autres.map((choix) => choix.length)),
    )
    expect(plusLongues.length / module.quiz.length).toBeLessThanOrEqual(0.4)
  })

  it('ferme toutes ses mises en forme', () => {
    for (const texte of textesDuModule(module)) {
      const reste = decouper(texte)
        .filter((morceau) => morceau.genre !== 'code')
        .map((morceau) => morceau.texte)
        .join('')
      expect(reste, texte).not.toMatch(/`|\*\*/)
    }
  })
})

it('découpe le code et le gras', () => {
  expect(decouper('Tape `ls -l` pour **tout** voir')).toEqual([
    { genre: 'texte', texte: 'Tape ' },
    { genre: 'code', texte: 'ls -l' },
    { genre: 'texte', texte: ' pour ' },
    { genre: 'gras', texte: 'tout' },
    { genre: 'texte', texte: ' voir' },
  ])
  expect(decouper('`a ** b`')).toEqual([{ genre: 'code', texte: 'a ** b' }])
})
