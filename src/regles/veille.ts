import { FLUX, type GenreArticle } from '@/contenu/flux'
import type { Article, Flux } from '@/prisma/client'
import { ajouterJours, jourEtMois, lundiDe, type Instant, type Jour } from './dates'
import { JOURS_GARDES } from './flux'

const MINUTE = 60_000
export const FRAICHEUR = 3 * 60 * MINUTE
export const AVANT_DE_REESSAYER = 10 * MINUTE

/** Les avis sont nombreux et se ressemblent : ils restent dans « Tout ». */
export const estEssentiel = ({ genre }: Pick<Article, 'genre'>): boolean =>
  (genre as GenreArticle) !== 'avis'

/** Un titre vaut par sa dernière nouveauté : sa publication, ou sa mise à jour. */
const dernierJour = ({ publieLe, majLe }: Article): Jour =>
  majLe && majLe > publieLe ? majLe : publieLe

function nomDeSemaine(lundi: Jour, aujourdhui: Jour): string {
  const courant = lundiDe(aujourdhui)
  if (lundi === courant) return 'Cette semaine'
  if (lundi === ajouterJours(courant, -7)) return 'La semaine dernière'
  return `Semaine du ${jourEtMois(lundi)}`
}

export function trierVeille(articles: readonly Article[], aujourdhui: Jour) {
  const tries = articles
    .map((article) => ({ article, jour: dernierJour(article) }))
    .sort((a, b) => b.jour.localeCompare(a.jour) || b.article.id - a.article.id)
  const limite = ajouterJours(aujourdhui, -JOURS_GARDES)
  const essentiels = tries.filter(({ article }) => estEssentiel(article))

  const semaines = new Map<Jour, Article[]>()
  for (const { article, jour } of tries) {
    const lundi = lundiDe(jour)
    semaines.set(lundi, [...(semaines.get(lundi) ?? []), article])
  }

  return {
    aLire: essentiels
      .filter(({ article, jour }) => !article.luLe && jour >= limite)
      .map(({ article }) => article),
    /** Sous la main, pour revenir sur un toucher de trop. */
    lusAujourdhui: essentiels
      .filter(({ article }) => article.luLe === aujourdhui)
      .map(({ article }) => article),
    semaines: [...semaines].map(([lundi, siens]) => ({
      lundi,
      nom: nomDeSemaine(lundi, aujourdhui),
      articles: siens,
    })),
  }
}

/** Faut-il interroger cette source ? Toutes les 3 h, ou 10 minutes après un échec. */
export function estDue(etat: Flux | undefined, maintenant: Instant): boolean {
  if (!etat) return true
  const ilYA = (moment: Instant) => maintenant.getTime() - moment.getTime()
  if (ilYA(etat.essayeLe) < AVANT_DE_REESSAYER) return false
  return !etat.reussiLe || ilYA(etat.reussiLe) >= FRAICHEUR
}

export const aVerifier = (etats: readonly Flux[], maintenant: Instant): boolean =>
  FLUX.some(({ id }) =>
    estDue(
      etats.find((etat) => etat.source === id),
      maintenant,
    ),
  )
