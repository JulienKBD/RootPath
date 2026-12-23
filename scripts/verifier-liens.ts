/**
 * Contrôle chaque adresse proposée dans les tâches : `pnpm liens`.
 * Une page absente fait échouer la commande ; un site qui bloque les robots est signalé, à ouvrir à la main.
 */
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net'
import { LIENS } from '../src/contenu/liens'

// Par défaut, Node abandonne une connexion après 250 ms : trop court entre Taïwan et l'Europe.
setDefaultAutoSelectFamilyAttemptTimeout(5_000)

const NAVIGATEUR = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36'
const FILTRES = [401, 403, 429, 503]

async function controler([cle, { url }]: [string, { url: string }]) {
  try {
    const reponse = await fetch(url, {
      headers: { 'user-agent': NAVIGATEUR },
      signal: AbortSignal.timeout(20_000),
    })
    const page = await reponse.text()
    const titre = /<title[^>]*>([^<]*)/i.exec(page)?.[1]?.trim().slice(0, 70) ?? ''
    const filtre = FILTRES.includes(reponse.status) || /not a bot/i.test(titre)
    const etat = filtre ? 'filtré' : reponse.ok ? 'ok' : 'absent'
    const deplace = reponse.redirected && new URL(reponse.url).pathname !== new URL(url).pathname
    return { cle, etat, detail: `${reponse.status} ${deplace ? `→ ${reponse.url}` : titre}` }
  } catch (erreur) {
    return { cle, etat: 'absent', detail: String(erreur) }
  }
}

const resultats = await Promise.all(Object.entries(LIENS).map(controler))
for (const { cle, etat, detail } of resultats.sort((a, b) => a.etat.localeCompare(b.etat)))
  console.log(etat.padEnd(8), cle.padEnd(16), detail)

const absents = resultats.filter((resultat) => resultat.etat === 'absent')
console.log(`\n${resultats.length} adresses, ${absents.length} absentes.`)
process.exitCode = absents.length > 0 ? 1 : 0
