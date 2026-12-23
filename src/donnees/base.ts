import 'server-only'
import { PrismaLibSql } from '@prisma/adapter-libsql'
import { PrismaClient } from '@/prisma/client'
import { reglagesBase } from './connexion'

// En développement, chaque modification recharge ce fichier : on garde la même connexion.
const memoire = globalThis as { base?: PrismaClient }

export const base = (memoire.base ??= new PrismaClient({
  adapter: new PrismaLibSql(reglagesBase()),
}))

/** Une erreur dont le message est écrit pour Julien. Les autres restent dans les journaux du serveur. */
export class Refus extends Error {}
