import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Client, InStatement } from '@libsql/client'
import { SEMAINES } from '@/contenu/semaines'

/**
 * `prisma migrate deploy` ne sait pas parler à Turso. Ces quelques lignes font le même travail, à l'identique
 * sur l'ordinateur et en ligne : chaque étape passe en entier ou pas du tout, et une seule fois.
 */
const DOSSIER = 'prisma/migrations'
const PROGRAMME = 'programme-2027'

async function dejaFaites(client: Client): Promise<Set<string>> {
  await client.execute('CREATE TABLE IF NOT EXISTS "_etapes" ("nom" TEXT NOT NULL PRIMARY KEY)')
  const { rows } = await client.execute('SELECT "nom" FROM "_etapes"')
  return new Set(rows.map((ligne) => String(ligne.nom)))
}

const noter = (nom: string): InStatement => ({
  sql: 'INSERT INTO "_etapes" ("nom") VALUES (?)',
  args: [nom],
})

const instructions = (sql: string): string[] =>
  sql
    .replace(/^--.*$/gm, '')
    .split(/;\s*$/m)
    .map((instruction) => instruction.trim())
    .filter(Boolean)

/** Renvoie le nom des migrations appliquées. */
export async function appliquerMigrations(client: Client): Promise<string[]> {
  const faites = await dejaFaites(client)
  const nouvelles = readdirSync(DOSSIER, { withFileTypes: true })
    .filter((entree) => entree.isDirectory() && !faites.has(entree.name))
    .map((entree) => entree.name)
    .sort()
  for (const nom of nouvelles) {
    const sql = readFileSync(join(DOSSIER, nom, 'migration.sql'), 'utf8')
    await client.batch([...instructions(sql), noter(nom)], 'write')
  }
  return nouvelles
}

/** Crée les tâches des 52 semaines. Une seule fois : ensuite, le planning appartient à Julien. */
export async function amorcerProgramme(client: Client): Promise<boolean> {
  if ((await dejaFaites(client)).has(PROGRAMME)) return false
  const taches = SEMAINES.flatMap(({ numero, taches }) =>
    taches.map((tache): InStatement => ({
      sql: 'INSERT INTO "Tache" ("semaine", "jour", "genre", "titre", "competence", "minutes", "lien") VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [
        numero,
        tache.jour,
        tache.genre,
        tache.titre,
        tache.competence,
        tache.minutes,
        tache.lien,
      ],
    })),
  )
  await client.batch([...taches, noter(PROGRAMME)], 'write')
  return true
}
