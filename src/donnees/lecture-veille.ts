import 'server-only'
import { FLUX } from '@/contenu/flux'
import { depuis, instant, lundiDe, type Jour } from '@/regles/dates'
import { aVerifier, trierVeille } from '@/regles/veille'
import { lireVeille } from './veille'

/** Tout ce qu'affichent la page Veille et sa carte du tableau de bord. */
export async function preparerVeille(aujourdhui: Jour) {
  const { articles, sources, resumes } = await lireVeille()
  const maintenant = instant()
  const reussites = sources.flatMap(({ reussiLe }) => reussiLe ?? [])
  const derniere = reussites.sort((a, b) => b.getTime() - a.getTime())[0]
  return {
    ...trierVeille(articles, aujourdhui),
    total: articles.length,
    resumes,
    resumeDeLaSemaine: resumes.some(({ ecritLe }) => lundiDe(ecritLe) === lundiDe(aujourdhui)),
    due: aVerifier(sources, maintenant),
    fraicheur: derniere ? `Mis à jour ${depuis(derniere, maintenant)}` : null,
    pannes: sources
      .filter(({ erreur }) => erreur !== null)
      .map(({ source, reussiLe }) => ({
        nom: FLUX.find(({ id }) => id === source)?.nom ?? source,
        reussi: reussiLe && depuis(reussiLe, maintenant),
      })),
  }
}

export type Veille = Awaited<ReturnType<typeof preparerVeille>>
