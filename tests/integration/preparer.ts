import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll } from 'vitest'

// Avant tout import de la base : chaque fichier de test a la sienne.
const dossier = mkdtempSync(join(tmpdir(), 'rootpath-'))
process.env.TURSO_DATABASE_URL = `file:${join(dossier, 'test.db')}`

beforeAll(async () => {
  const { ouvrirClient } = await import('@/donnees/connexion')
  const { appliquerMigrations, amorcerProgramme } = await import('@/donnees/migrations')
  const client = ouvrirClient()
  await appliquerMigrations(client)
  await amorcerProgramme(client)
  client.close()
})

afterAll(async () => {
  const { base } = await import('@/donnees/base')
  await base.$disconnect()
  rmSync(dossier, { recursive: true, force: true })
})
