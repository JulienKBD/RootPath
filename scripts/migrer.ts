/** Met la base à jour, sur l'ordinateur comme en ligne : `pnpm migrer`. Sans effet si tout est déjà fait. */
import { ouvrirClient } from '../src/donnees/connexion'
import { amorcerProgramme, appliquerMigrations } from '../src/donnees/migrations'

const client = ouvrirClient()
const nouvelles = await appliquerMigrations(client)
const amorce = await amorcerProgramme(client)
client.close()

if (nouvelles.length > 0) console.log(`Migrations appliquées : ${nouvelles.join(', ')}`)
if (amorce) console.log('Programme des 52 semaines ajouté.')
if (nouvelles.length === 0 && !amorce) console.log('Base déjà à jour.')
