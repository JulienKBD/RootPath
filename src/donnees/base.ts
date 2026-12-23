import 'server-only'
import { PrismaClient } from '@/prisma/client'
import { reglagesBase } from './connexion'

// En développement, chaque modification recharge ce fichier : on garde la même connexion.
const memoire = globalThis as { base?: PrismaClient }

/** En ligne, la version « web » parle à Turso en HTTP : pas de module natif SQLite à embarquer. */
async function adaptateur() {
  const reglages = reglagesBase()
  const { PrismaLibSql } = reglages.url.startsWith('file:')
    ? await import('@prisma/adapter-libsql')
    : await import('@prisma/adapter-libsql/web')
  return new PrismaLibSql(reglages)
}

export const base = (memoire.base ??= new PrismaClient({ adapter: await adaptateur() }))

/** Une erreur dont le message est écrit pour Julien. Les autres restent dans les journaux du serveur. */
export class Refus extends Error {}
