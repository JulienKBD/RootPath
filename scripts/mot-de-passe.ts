/**
 * Choisit le mot de passe de rootpath : `pnpm mot-de-passe`.
 * Seule son empreinte est gardée, dans .env.local, que git ignore. À recopier ensuite dans les réglages de Vercel.
 */
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { hacher } from '../src/acces/mot-de-passe'

const FICHIER = '.env.local'
const LONGUEUR_MIN = 14

/** Pose les questions sans afficher ce qui est tapé. */
function lecteur() {
  const muet = new Writable({ write: (_morceau, _encodage, suite) => suite() })
  const lignes = createInterface({
    input: process.stdin,
    output: muet,
    terminal: process.stdin.isTTY,
  })
  const arrivees = lignes[Symbol.asyncIterator]()
  return {
    async demander(question: string): Promise<string> {
      process.stdout.write(question)
      const { value } = await arrivees.next()
      process.stdout.write('\n')
      return value ?? ''
    },
    fermer: () => lignes.close(),
  }
}

function enregistrer(valeurs: Record<string, string>) {
  const lignes = existsSync(FICHIER) ? readFileSync(FICHIER, 'utf8').trimEnd().split('\n') : []
  for (const [cle, valeur] of Object.entries(valeurs)) {
    const rang = lignes.findIndex((ligne) => ligne.startsWith(`${cle}=`))
    if (rang === -1) lignes.push(`${cle}=${valeur}`)
    else lignes[rang] = `${cle}=${valeur}`
  }
  writeFileSync(FICHIER, `${lignes.filter(Boolean).join('\n')}\n`, { mode: 0o600 })
}

const { demander, fermer } = lecteur()
const motDePasse = await demander(`Nouveau mot de passe (${LONGUEUR_MIN} caractères au moins) : `)
const confirmation = await demander('Encore une fois : ')
fermer()

if (motDePasse.length < LONGUEUR_MIN) {
  console.error(
    `Trop court : ${LONGUEUR_MIN} caractères au moins. Une phrase de passe convient très bien.`,
  )
  process.exitCode = 1
} else if (motDePasse !== confirmation) {
  console.error('Les deux saisies sont différentes. Rien n’a été changé.')
  process.exitCode = 1
} else {
  const dejaUnSecret = existsSync(FICHIER) && /^AUTH_SECRET=./m.test(readFileSync(FICHIER, 'utf8'))
  enregistrer({
    MOT_DE_PASSE_HACHE: await hacher(motDePasse),
    ...(!dejaUnSecret && { AUTH_SECRET: randomBytes(32).toString('base64url') }),
  })
  console.log(
    `Enregistré dans ${FICHIER}. En ligne, recopie MOT_DE_PASSE_HACHE et AUTH_SECRET dans Vercel.`,
  )
}
