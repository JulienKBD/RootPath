export type SourceId = 'certfr' | 'cisa' | 'portswigger'
export type GenreArticle = 'alerte' | 'exploitee' | 'menace' | 'actualite' | 'recherche' | 'avis'

export const GENRES_ARTICLE: Record<GenreArticle, string> = {
  alerte: 'Alerte',
  exploitee: 'Failles exploitées',
  menace: 'Menace',
  actualite: 'Actualité',
  recherche: 'Recherche',
  avis: 'Avis',
}

export type Source = {
  id: SourceId
  nom: string
  url: string
  /** Les seuls sites vers lesquels ce flux a le droit de pointer ou de rediriger. */
  hotes: string[]
  langue: 'fr' | 'en'
  /** null : hors sujet, l'article est ignoré. */
  classer: (chemin: string, titre: string) => GenreArticle | null
}

const RUBRIQUES_CERTFR: Record<string, GenreArticle> = {
  alerte: 'alerte',
  avis: 'avis',
  cti: 'menace',
  ioc: 'menace',
}

export const FLUX: Source[] = [
  {
    id: 'certfr',
    nom: 'CERT-FR',
    url: 'https://cert.cyber.gouv.fr/feed/',
    hotes: ['cert.cyber.gouv.fr', 'www.cert.cyber.gouv.fr'],
    langue: 'fr',
    classer: (chemin) => RUBRIQUES_CERTFR[chemin.split('/')[1] ?? ''] ?? 'actualite',
  },
  {
    id: 'cisa',
    nom: 'CISA',
    url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml',
    hotes: ['www.cisa.gov'],
    langue: 'en',
    classer(chemin, titre) {
      // Automates industriels et matériel médical : plus des deux tiers du flux, loin de l'objectif.
      if (/\/ics-/.test(chemin)) return null
      return /known exploited vulnerabilit/i.test(titre) ? 'exploitee' : 'alerte'
    },
  },
  {
    id: 'portswigger',
    nom: 'PortSwigger',
    url: 'https://portswigger.net/research/rss',
    hotes: ['portswigger.net'],
    langue: 'en',
    classer: () => 'recherche',
  },
]

export const trouverSource = (id: string): Source | undefined =>
  FLUX.find((source) => source.id === id)
