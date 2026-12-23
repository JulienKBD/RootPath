import { beforeEach, expect, it } from 'vitest'
import { base } from '@/donnees/base'
import { marquerCertification } from '@/donnees/etapes'
import { lireEtat } from '@/donnees/lecture'
import { exporter, restaurer } from '@/donnees/sauvegarde'

const AUJOURDHUI = '2027-11-20'
beforeEach(() => base.certification.deleteMany())

it('enregistre la date et la preuve, puis les corrige', async () => {
  await marquerCertification('pt1', '2027-11-15', ' https://exemple.test/c ', AUJOURDHUI)
  await marquerCertification('pt1', '2027-11-16', 'certificat.pdf', AUJOURDHUI)
  expect((await lireEtat()).certifications).toEqual({
    pt1: { obtenueLe: '2027-11-16', preuve: 'certificat.pdf' },
  })
})

it('refuse une date impossible ou future, une preuve vide, un nom inconnu', async () => {
  const essais = [
    ['pt1', '2027-02-30', 'x'],
    ['pt1', '2027-11-21', 'x'],
    ['pt1', 'hier', 'x'],
    ['pt1', '2027-11-15', '  '],
    ['cissp', '2027-11-15', 'x'],
  ] as const
  for (const [id, le, preuve] of essais)
    await expect(marquerCertification(id, le, preuve, AUJOURDHUI)).rejects.toThrow()
  expect(await base.certification.count()).toBe(0)
})

it('se retire', async () => {
  await marquerCertification('ejpt', '2027-11-15', 'x', AUJOURDHUI)
  await marquerCertification('ejpt', null, null, AUJOURDHUI)
  expect((await lireEtat()).certifications).toEqual({})
})

it('est dans la sauvegarde, et une ancienne sauvegarde se relit encore', async () => {
  await marquerCertification('pt1', '2027-11-15', 'x', AUJOURDHUI)
  const copie = await exporter()
  expect(copie.version).toBe(3)
  await base.certification.deleteMany()
  await restaurer(JSON.parse(JSON.stringify(copie)))
  expect(await base.certification.count()).toBe(1)

  const { certifications: _sans, ...ancienne } = copie
  await restaurer({ ...ancienne, version: 1 })
  expect(await base.tache.count()).toBe(copie.taches.length)
  expect(await base.certification.count()).toBe(0)
})
