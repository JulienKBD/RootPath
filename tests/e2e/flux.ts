import { createServer } from 'node:http'

type Titre = { titre: string; chemin: string; le: string; resume?: string }

const HOTES = {
  certfr: 'www.cert.cyber.gouv.fr',
  cisa: 'www.cisa.gov',
  portswigger: 'portswigger.net',
}
export type NomDeFlux = keyof typeof HOTES

const echapper = (texte: string) =>
  texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

export const rss = (source: NomDeFlux, titres: Titre[]) =>
  `<rss version="2.0"><channel>${titres
    .map(
      ({ titre, chemin, le, resume = 'Un court résumé.' }) =>
        `<item><title>${echapper(titre)}</title><link>https://${HOTES[source]}${chemin}</link><description>${echapper(resume)}</description><pubDate>${new Date(le).toUTCString()}</pubDate></item>`,
    )
    .join('')}</channel></rss>`

export const ALERTE = 'Vulnérabilité dans un VPN très répandu'
export const RECHERCHE = 'Smuggling requests past a proxy'

/** Une semaine ordinaire, autour du mercredi 10 février 2027. */
const ORDINAIRE: Record<NomDeFlux, string> = {
  certfr: rss('certfr', [
    { titre: `${ALERTE} (09 février 2027)`, chemin: '/alerte/ALE-1/', le: '2027-02-09' },
    { titre: 'Multiples vulnérabilités dans un tableur', chemin: '/avis/AVI-1/', le: '2027-02-08' },
    { titre: 'Une alerte trop ancienne', chemin: '/alerte/ALE-0/', le: '2026-12-01' },
  ]),
  cisa: rss('cisa', [
    {
      titre: 'CISA Adds One Known Exploited Vulnerability to Catalog',
      chemin: '/news-events/alerts/1',
      le: '2027-02-08',
      resume:
        '<ul><li><a href="#">CVE-2027-1234</a> Example Product Injection Vulnerability</li></ul>',
    },
    { titre: 'Un automate', chemin: '/news-events/ics-advisories/1', le: '2027-02-09' },
  ]),
  portswigger: rss('portswigger', [
    { titre: RECHERCHE, chemin: '/research/smuggling', le: '2027-02-05' },
  ]),
}

export type FauxFlux = {
  adresse: string
  /** null : la source est en panne. */
  contenu: Record<NomDeFlux, string | null>
  /** Millisecondes avant chaque réponse. */
  lenteur: number
  demandes: number
  fermer: () => Promise<void>
}

export async function ouvrirFlux(port: number): Promise<FauxFlux> {
  const serveur = createServer((requete, reponse) => {
    flux.demandes++
    const nom = requete.url!.slice(1).replace('.xml', '') as NomDeFlux
    setTimeout(() => {
      const xml = flux.contenu[nom]
      if (xml === null) reponse.writeHead(503).end()
      else reponse.end(xml)
    }, flux.lenteur)
  })
  const flux: FauxFlux = {
    adresse: `http://127.0.0.1:${port}`,
    contenu: { ...ORDINAIRE },
    lenteur: 0,
    demandes: 0,
    fermer: () =>
      new Promise((fin) => {
        serveur.closeAllConnections()
        serveur.close(() => fin())
      }),
  }
  await new Promise<void>((pret) => serveur.listen(port, '127.0.0.1', pret))
  return flux
}
