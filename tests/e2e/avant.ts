import { execFile } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import { promisify } from 'node:util'

/** Les deux bases de départ, copiées pour chaque test. */
export const MODELES = 'node_modules/.cache/rootpath'

const lancer = promisify(execFile)
const tsx = ['--conditions=react-server', '--import=tsx']

export default async function avant() {
  mkdirSync(MODELES, { recursive: true })
  rmSync(`${MODELES}/neuve.db`, { force: true })
  await Promise.all([
    lancer(process.execPath, ['node_modules/next/dist/bin/next', 'build']),
    lancer(process.execPath, [...tsx, 'scripts/demo.ts', `${MODELES}/demo.db`]),
    lancer(process.execPath, [...tsx, 'scripts/migrer.ts'], {
      env: { ...process.env, TURSO_DATABASE_URL: `file:${MODELES}/neuve.db` },
    }),
  ])
}
