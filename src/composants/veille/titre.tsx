'use client'

import Link from 'next/link'
import { useOptimistic } from 'react'
import { GENRES_ARTICLE, trouverSource, type GenreArticle } from '@/contenu/flux'
import { basculerLu } from '@/donnees/actions'
import type { Article } from '@/prisma/client'
import { jourEtMois } from '@/regles/dates'
import { insecables } from '@/regles/textes'
import { useAction } from '../action'
import { Icone } from '../icones'

function useLecture({ id, luLe }: Article) {
  const [lu, setLu] = useOptimistic(luLe !== null)
  const [, lancer] = useAction()
  const marquer = (voulu: boolean) =>
    lancer(() => {
      setLu(voulu)
      return basculerLu(id, voulu)
    })
  return [lu, marquer] as const
}

function Etiquettes({ article, lu }: { article: Article; lu: boolean }) {
  return (
    <p className="etiquette flex flex-wrap gap-x-4 gap-y-1">
      <span className={lu ? '' : 'font-semibold text-vert'}>
        {trouverSource(article.source)?.nom ?? article.source}
      </span>
      <span>{GENRES_ARTICLE[article.genre as GenreArticle]}</span>
      <span>{jourEtMois(article.publieLe)}</span>
      {article.majLe && <span>mise à jour le {jourEtMois(article.majLe)}</span>}
    </p>
  )
}

/** Le dernier mot reste collé à la flèche, sauf s'il est trop long pour tenir sur une ligne. */
function couperLaFin(titre: string): [debut: string, fin: string] {
  const espace = titre.lastIndexOf(' ')
  return titre.length - espace > 24
    ? [titre, '']
    : [titre.slice(0, espace + 1), titre.slice(espace + 1)]
}

/** L'ouvrir le marque comme lu, au clic gauche comme avec la molette. */
function Lien({ article, ouvrir }: { article: Article; ouvrir: () => void }) {
  const [debut, fin] = couperLaFin(insecables(article.titre))
  return (
    <a
      href={article.lien}
      target="_blank"
      rel="noopener noreferrer"
      lang={trouverSource(article.source)?.langue}
      onClick={ouvrir}
      onAuxClick={(evenement) => evenement.button === 1 && ouvrir()}
      className="leading-snug font-semibold wrap-anywhere hover:underline hover:underline-offset-4"
    >
      {debut}
      <span className="whitespace-nowrap">
        {fin}
        <Icone nom="sortie" width="15" height="15" className="ml-1.5 inline text-doux" />
      </span>
      <span className="sr-only" lang="fr">
        (nouvel onglet)
      </span>
    </a>
  )
}

/** Version courte, pour le tableau de bord. */
export function TitreCourt({ article }: { article: Article }) {
  const [lu, marquer] = useLecture(article)
  return (
    <li className="border-t border-trait py-4">
      <Etiquettes article={article} lu={lu} />
      <p className="mt-1.5">
        <Lien article={article} ouvrir={() => marquer(true)} />
      </p>
    </li>
  )
}

type Props = {
  article: Article
  /** Numéro du résumé déjà écrit sur cet article. */
  resume: number | null
  /** Sans le résumé de la source : pour parcourir beaucoup de titres. */
  compact?: boolean
}

export function Titre({ article, resume, compact = false }: Props) {
  const [lu, marquer] = useLecture(article)
  const bouton = compact ? 'lien min-h-6' : 'bouton'
  return (
    <li
      className={`border-t border-trait first:border-t-0 first:pt-0 last:pb-0 ${compact ? 'py-4' : 'py-5'}`}
    >
      <Etiquettes article={article} lu={lu} />
      <p className={compact ? 'mt-1.5' : 'mt-2 text-lg'}>
        <Lien article={article} ouvrir={() => marquer(true)} />
      </p>
      {article.resume && !compact && (
        <p
          lang={trouverSource(article.source)?.langue}
          className="mt-1.5 max-w-[75ch] text-[0.9375rem] wrap-anywhere text-doux"
        >
          {insecables(article.resume)}
        </p>
      )}
      <div
        className={
          compact
            ? 'mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-sm'
            : 'mt-3 flex flex-wrap gap-2'
        }
      >
        <Link
          href={
            resume === null
              ? `/veille/resumer?article=${article.id}`
              : `/veille/resumer?resume=${resume}`
          }
          className={bouton}
        >
          {resume === null ? 'Résumer' : 'Voir mon résumé'}
          <span className="sr-only">: {article.titre}</span>
        </Link>
        <button
          className={compact ? bouton : 'bouton border-transparent text-doux hover:text-texte'}
          onClick={() => marquer(!lu)}
        >
          {lu ? 'Remettre à lire' : 'Marquer comme lu'}
          <span className="sr-only">: {article.titre}</span>
        </button>
      </div>
    </li>
  )
}
