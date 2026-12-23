import 'server-only'
import { cache } from 'react'
import { FLUX, type Source } from '@/contenu/flux'
import type { Article, Flux, Resume } from '@/prisma/client'
import { ajouterJours, instant, type Instant, type Jour } from '@/regles/dates'
import { lireFlux, type ArticleLu } from '@/regles/flux'
import { estDue } from '@/regles/veille'
import { base } from './base'
import { telecharger as telechargerEnLigne } from './telecharger'

const JOURS_EN_BASE = 60
/** Entre deux demandes à la main : assez pour ne pas marteler les sites. */
const AVANT_DE_FORCER = 30_000

/** Les tests servent leurs propres flux, sans toucher aux vrais sites. */
function adresseReelle(source: Source): Source {
  const essai = process.env.ROOTPATH_FLUX
  if (!essai) return source
  return { ...source, url: `${essai}/${source.id}.xml`, hotes: [new URL(essai).host] }
}

/** Réserve la source : si deux appareils s'ouvrent ensemble, un seul la télécharge. */
async function reserver(source: string, maintenant: Instant, forcer: boolean): Promise<boolean> {
  const etat = await base.flux.findUnique({ where: { source } })
  if (!etat) {
    // L'autre appareil a pu la créer entre-temps.
    return base.flux.create({ data: { source, essayeLe: maintenant } }).then(
      () => true,
      () => false,
    )
  }
  const age = maintenant.getTime() - etat.essayeLe.getTime()
  if (forcer ? age < AVANT_DE_FORCER : !estDue(etat, maintenant)) return false
  const { count } = await base.flux.updateMany({
    where: { source, essayeLe: etat.essayeLe },
    data: { essayeLe: maintenant },
  })
  return count === 1
}

/** Ajoute les nouveaux titres et corrige ceux qui ont changé. Renvoie le nombre de nouveaux. */
async function ranger(lus: ArticleLu[], le: Jour): Promise<number> {
  const connus = new Map(
    (await base.article.findMany({ where: { lien: { in: lus.map(({ lien }) => lien) } } })).map(
      (article) => [article.lien, article],
    ),
  )
  const nouveaux = lus.filter(({ lien }) => !connus.has(lien))
  const changes = lus.filter(({ lien, marque }) => {
    const connu = connus.get(lien)
    return connu && connu.marque !== marque
  })
  await base.$transaction([
    ...nouveaux.map((article) =>
      base.article.upsert({ where: { lien: article.lien }, create: article, update: {} }),
    ),
    ...changes.map(({ lien, genre, titre, resume, marque, majLe }) =>
      base.article.update({
        where: { lien },
        data: {
          genre,
          titre,
          resume,
          marque,
          majLe: majLe ?? le,
          // Un danger qui évolue mérite d'être relu. Le reste non : une virgule corrigée suffirait.
          ...(genre === 'alerte' && { luLe: null }),
        },
      }),
    ),
  ])
  return nouveaux.length
}

type Options = {
  forcer?: boolean
  maintenant?: Instant
  telecharger?: (source: Source) => Promise<string>
}

/** Interroge les sources qui en ont besoin. Une panne reste limitée à sa source. */
export async function actualiserVeille(
  le: Jour,
  { forcer = false, maintenant = instant(), telecharger = telechargerEnLigne }: Options = {},
): Promise<number> {
  const nouveaux = await Promise.all(
    FLUX.map(async (source) => {
      if (!(await reserver(source.id, maintenant, forcer))) return 0
      try {
        const lus = lireFlux(source, await telecharger(adresseReelle(source)), le)
        const nombre = await ranger(lus, le)
        await base.flux.update({
          where: { source: source.id },
          data: { reussiLe: maintenant, erreur: null },
        })
        return nombre
      } catch (erreur) {
        console.error(`Veille, ${source.nom} :`, erreur)
        const texte = erreur instanceof Error ? erreur.message : 'Erreur inconnue.'
        await base.flux.update({
          where: { source: source.id },
          data: { erreur: texte.slice(0, 200) },
        })
        return 0
      }
    }),
  )
  const limite = ajouterJours(le, -JOURS_EN_BASE)
  await base.article.deleteMany({
    where: { publieLe: { lt: limite }, OR: [{ majLe: null }, { majLe: { lt: limite } }] },
  })
  return nouveaux.reduce((somme, nombre) => somme + nombre, 0)
}

export type Veille = { articles: Article[]; sources: Flux[]; resumes: Resume[] }

export const lireVeille = cache(async (): Promise<Veille> => {
  const [articles, sources, resumes] = await base.$transaction([
    base.article.findMany(),
    base.flux.findMany(),
    base.resume.findMany({ orderBy: [{ ecritLe: 'desc' }, { id: 'desc' }] }),
  ])
  return { articles, sources, resumes }
})

/** Seulement ceux que Julien a sous les yeux : un titre arrivé entre-temps reste à lire. */
export async function marquerLus(ids: number[], le: Jour): Promise<void> {
  await base.article.updateMany({ where: { id: { in: ids }, luLe: null }, data: { luLe: le } })
}

export async function remettreALire(id: number): Promise<void> {
  await base.article.updateMany({ where: { id }, data: { luLe: null } })
}
