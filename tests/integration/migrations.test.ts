import { expect, it } from 'vitest'
import { SEMAINES } from '@/contenu/semaines'
import { base } from '@/donnees/base'
import { ouvrirClient } from '@/donnees/connexion'
import { amorcerProgramme, appliquerMigrations } from '@/donnees/migrations'

const prevues = SEMAINES.flatMap((semaine) => semaine.taches)

it('remplit la base avec le programme complet', async () => {
  expect(await base.tache.count()).toBe(prevues.length)
  const premiere = await base.tache.findFirstOrThrow({
    where: { semaine: 6 },
    orderBy: { id: 'asc' },
  })
  expect(premiere).toMatchObject({
    jour: 1,
    genre: 'lecon',
    titre: 'DNS, DHCP et NAT',
    competence: 'NET-3',
    minutes: 60,
    faitLe: null,
    apprisLe: null,
  })
})

it('ne refait rien la deuxième fois : une tâche supprimée ne revient pas', async () => {
  const { id } = await base.tache.findFirstOrThrow()
  await base.tache.delete({ where: { id } })

  const client = ouvrirClient()
  expect(await appliquerMigrations(client)).toEqual([])
  expect(await amorcerProgramme(client)).toBe(false)
  client.close()

  expect(await base.tache.count()).toBe(prevues.length - 1)
})
