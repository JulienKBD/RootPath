/**
 * Fabrique une base d'exemple au mercredi de la semaine 6, comme sur la maquette : `pnpm demo`.
 * Sert aux captures et aux tests de bout en bout. Ta vraie base n'est jamais touchée.
 */
import { rmSync } from 'node:fs'
import { ajouterJours, joursDeLaSemaine } from '../src/regles/dates'

const fichier = process.argv[2] ?? 'donnees/demo.db'
rmSync(fichier, { force: true })
process.env.TURSO_DATABASE_URL = `file:${fichier}`

const { ouvrirClient } = await import('../src/donnees/connexion')
const { amorcerProgramme, appliquerMigrations } = await import('../src/donnees/migrations')
const client = ouvrirClient()
await appliquerMigrations(client)
await amorcerProgramme(client)
client.close()

const { base } = await import('../src/donnees/base')
const { demarrerRevision, noterCompetence, repondreRevision } =
  await import('../src/donnees/competences')
const { marquerJalon } = await import('../src/donnees/etapes')
const { enregistrerNote, resoudre } = await import('../src/donnees/journal')
const { marquerAppris, marquerFait } = await import('../src/donnees/taches')

const taches = await base.tache.findMany({ where: { semaine: { lte: 6 } }, orderBy: { id: 'asc' } })
for (const { id, semaine, jour } of taches) {
  const prevueLe = joursDeLaSemaine(semaine)[jour! - 1]!
  if (prevueLe <= '2027-02-09') await marquerFait(id, true, prevueLe)
}

const DIAGNOSTIC = ['LIN-1', 'LIN-2', 'NET-1', 'CRY-1', 'WIN-1', 'SCR-2', 'WEB-1']
for (const code of DIAGNOSTIC) await noterCompetence(code, 1, null, '2027-01-09')
await marquerJalon('P0', true, '2027-01-10')

const PROGRES: [string, 1 | 2 | 3, string][] = [
  ['LIN-1', 2, '2027-01-12'],
  ['LIN-1', 3, '2027-01-17'],
  ['LIN-2', 2, '2027-01-19'],
  ['LIN-3', 2, '2027-01-21'],
  ['LIN-3', 3, '2027-01-23'],
  ['LIN-2', 3, '2027-01-24'],
  ['SCR-1', 2, '2027-01-26'],
  ['SCR-1', 3, '2027-01-30'],
  ['NET-1', 2, '2027-02-02'],
  ['NET-2', 2, '2027-02-04'],
  ['NET-4', 1, '2027-02-06'],
  ['NET-1', 3, '2027-02-07'],
  ['NET-3', 1, '2027-02-08'],
  ['PEN-3', 1, '2027-02-09'],
]
for (const [code, niveau, le] of PROGRES)
  await noterCompetence(code, niveau, niveau === 3 ? `notes/${code.toLowerCase()}.md` : null, le)

/** Révisions réussies à l'heure, jusqu'au nombre donné. */
async function reviser(code: string, appriseLe: string, reussites: number) {
  await demarrerRevision(code, appriseLe)
  for (const jours of [1, 7, 30].slice(0, reussites))
    await repondreRevision(code, true, ajouterJours(appriseLe, jours))
}
await reviser('LIN-1', '2027-01-11', 2)
await reviser('LIN-3', '2027-01-18', 2)
await reviser('NET-1', '2027-02-01', 2)

const lecon = taches.find((tache) => tache.semaine === 6 && tache.genre === 'lecon')!
await marquerAppris(lecon.id, true, '2027-02-08')

const journal = [
  {
    titre: 'Retrouver un fichier par son propriétaire',
    competence: 'LIN-1',
    texte: '`find / -user web` noie la réponse sous des centaines de « Permission denied ».',
    essaye: '`sudo`, mais le but est de s’en passer.',
    ecritLe: '2027-01-14',
    solution: `Envoyer les erreurs ailleurs :
\`\`\`bash
find / -user web -type f 2>/dev/null
\`\`\`
\`2>\` redirige la sortie d'erreur, pas la sortie normale.`,
    resoluLe: '2027-01-16',
  },
  {
    titre: 'Un service refuse de démarrer',
    competence: 'LIN-3',
    texte: '`systemctl status nginx` dit « failed », sans raison.',
    essaye: null,
    ecritLe: '2027-01-21',
    solution: '`journalctl -xeu nginx` : le port 80 était déjà pris. `ss -ltnp` montre par qui.',
    resoluLe: '2027-01-21',
  },
  {
    titre: 'Scanner ton labo avec Nmap',
    competence: 'PEN-3',
    texte: '`nmap -sV 192.168.56.10` dit « Host seems down », alors que la page s’ouvre.',
    essaye: 'Redémarrer la cible. Changer de carte réseau.',
    ecritLe: '2027-02-09',
  },
]
for (const { ecritLe, solution, resoluLe, ...blocage } of journal) {
  const id = await enregistrerNote(null, { ...blocage, genre: 'blocage', solution: null }, ecritLe)
  if (solution) await resoudre(id, solution, resoluLe)
}
await enregistrerNote(
  null,
  {
    genre: 'note',
    titre: 'Toujours commencer un script par là',
    competence: 'SCR-1',
    texte: `\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail
\`\`\`
Sans \`pipefail\`, une erreur au milieu d'un pipe passe inaperçue.`,
    essaye: null,
    solution: null,
  },
  '2027-02-01',
)

await base.$disconnect()
console.log(`Base d'exemple prête : ${fichier}`)
