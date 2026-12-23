import { expect, it } from 'vitest'
import { base } from '@/donnees/base'
import { noterCompetence } from '@/donnees/competences'
import { marquerJalon, marquerProjet } from '@/donnees/etapes'
import { exporter, restaurer } from '@/donnees/sauvegarde'
import { marquerAppris, marquerFait } from '@/donnees/taches'

it('rend exactement ce qui a été sauvegardé, même après une perte totale', async () => {
  const [une, deux] = await base.tache.findMany({ take: 2, orderBy: { id: 'asc' } })
  await marquerFait(une!.id, true, '2027-01-04')
  await marquerAppris(une!.id, true, '2027-01-04')
  await base.tache.delete({ where: { id: deux!.id } })
  await noterCompetence('NET-1', 2, null, '2027-01-05')
  await noterCompetence('NET-1', 3, 'notes', '2027-01-06')
  await marquerJalon('P0', true, '2027-01-10')
  await marquerProjet('2', true, 'lien', '2027-01-11')
  await base.tentative.create({ data: { adresse: '203.0.113.7' } })

  const copie = JSON.stringify(await exporter())
  expect(copie).not.toContain('203.0.113.7')

  for (const table of [base.tache, base.competence, base.releve, base.jalon, base.projet])
    await (table as typeof base.jalon).deleteMany()
  await restaurer(JSON.parse(copie))
  expect(JSON.stringify(await exporter())).toBe(copie)
})

it('refuse un fichier étranger sans rien effacer', async () => {
  const avant = await base.tache.count()
  for (const contenu of [null, {}, { version: 2 }, { version: 1, taches: 'non' }])
    await expect(restaurer(contenu)).rejects.toThrow('sauvegarde')
  expect(await base.tache.count()).toBe(avant)
})
