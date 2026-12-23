import { expect, it } from 'vitest'
import { accorder, duree, insecables } from '@/regles/textes'

it('écrit les durées comme on les dit', () => {
  expect(duree(20)).toBe('20 min')
  expect(duree(60)).toBe('1 h')
  expect(duree(90)).toBe('1 h 30')
  expect(duree(65)).toBe('1 h 05')
  expect(duree(0)).toBe('0 h')
  expect(duree(540)).toBe('9 h')
})

it('ne laisse pas un deux-points seul en début de ligne', () => {
  expect(insecables('Burp : intercepter ; et après ?')).toBe(
    'Burp\u00a0: intercepter\u00a0; et après\u00a0?',
  )
  expect(insecables('Top 10:2025')).toBe('Top 10:2025')
})

it('accorde au singulier et au pluriel', () => {
  expect(accorder(0, 'tâche')).toBe('0 tâche')
  expect(accorder(1, 'tâche')).toBe('1 tâche')
  expect(accorder(3, 'tâche')).toBe('3 tâches')
})
