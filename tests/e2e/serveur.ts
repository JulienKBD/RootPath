import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { encode } from 'next-auth/jwt'
import { empreinteCourte } from '../../src/acces/mot-de-passe'

/** Des valeurs de test, sans lien avec les vraies. */
export const MOT_DE_PASSE = 'mot de passe de test'
const SECRET = 'secret-de-test-qui-ne-sert-nulle-part-ailleurs'
const EMPREINTE =
  'scrypt:131072:8:1:c2VsLWRlLXRlc3QtMTIzNA:NfEF4-zmria8wYONCt9depq0TAAsdY4vCIp2ZpjHhYM'

export type Serveur = { adresse: string; arreter: () => Promise<void> }

/** Un serveur de production par test, sur sa propre base : ils tournent en parallèle sans se gêner. */
export async function lancer(
  base: string,
  port: number,
  horloge: string,
  reglages: Record<string, string> = {},
): Promise<Serveur> {
  const enfant = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(port)],
    {
      env: {
        ...process.env,
        NODE_ENV: 'production',
        TURSO_DATABASE_URL: `file:${base}`,
        ROOTPATH_HORLOGE: horloge,
        AUTH_SECRET: SECRET,
        MOT_DE_PASSE_HACHE: EMPREINTE,
        ...reglages,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  // Si les tests s'interrompent, le serveur ne leur survit pas.
  const couper = () => enfant.kill()
  process.once('exit', couper)
  let journal = ''
  for (const flux of [enfant.stdout, enfant.stderr])
    flux.on('data', (morceau: Buffer) => (journal += morceau.toString()))

  const adresse = `http://localhost:${port}`
  const limite = Date.now() + 20_000
  while (!(await fetch(`${adresse}/manifest.webmanifest`).catch(() => null))) {
    if (enfant.exitCode !== null || Date.now() > limite) {
      enfant.kill()
      throw new Error(`Le serveur n'a pas démarré :\n${journal}`)
    }
    await new Promise((suite) => setTimeout(suite, 50))
  }
  return {
    adresse,
    arreter: async () => {
      if (enfant.exitCode !== null) return
      process.off('exit', couper)
      const fin = once(enfant, 'exit')
      enfant.kill()
      await fin
    },
  }
}

const COOKIE = 'authjs.session-token'

/** Une session déjà ouverte : seuls les tests de connexion passent par le formulaire. */
export async function cookieDeSession(empreinte = EMPREINTE) {
  const token = { sub: 'proprietaire', id: 'session-de-test', marque: empreinteCourte(empreinte) }
  return {
    name: COOKIE,
    value: await encode({ token, secret: SECRET, salt: COOKIE }),
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    secure: false,
    sameSite: 'Lax' as const,
    expires: -1,
  }
}
