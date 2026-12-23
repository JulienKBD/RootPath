import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient, type Client } from '@libsql/client'

const BASE_LOCALE = 'file:./donnees/rootpath.db'

/** Turso en ligne, un fichier SQLite sur l'ordinateur. */
export function reglagesBase(): { url: string; authToken?: string } {
  const url = process.env.TURSO_DATABASE_URL
  if (url) return { url, authToken: process.env.TURSO_AUTH_TOKEN }
  // Sur Vercel, un fichier disparaîtrait à chaque mise en ligne : mieux vaut un échec visible.
  if (process.env.VERCEL) throw new Error('TURSO_DATABASE_URL manque dans les réglages de Vercel.')
  return { url: BASE_LOCALE }
}

/** Accès direct, sans Prisma : réservé aux migrations. */
export function ouvrirClient(): Client {
  const reglages = reglagesBase()
  if (reglages.url.startsWith('file:'))
    mkdirSync(dirname(reglages.url.slice('file:'.length)), { recursive: true })
  return createClient(reglages)
}
