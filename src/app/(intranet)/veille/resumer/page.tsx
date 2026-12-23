import type { Metadata } from 'next'
import Link from 'next/link'
import { exigerSession } from '@/acces/session'
import { Icone } from '@/composants/icones'
import { EditeurResume } from '@/composants/veille/editeur'
import { trouverSource } from '@/contenu/flux'
import { lireVeille } from '@/donnees/veille'
import { insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Résumer une vulnérabilité' }

export default async function PageResumer({ searchParams }: PageProps<'/veille/resumer'>) {
  await exigerSession()
  const demande = await searchParams
  const { articles, resumes } = await lireVeille()
  // Une adresse périmée ouvre simplement un résumé vide.
  const resume = resumes.find(({ id }) => id === Number(demande.resume))
  const article = articles.find(({ id, lien }) =>
    resume ? lien === resume.lien : id === Number(demande.article),
  )
  const source = article && trouverSource(article.source)

  return (
    <>
      <header>
        <p className="etiquette">
          <Link href="/veille" className="hover:text-texte hover:underline">
            ~/veille/resumer
          </Link>
        </p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          {resume ? 'Corriger ce résumé' : 'Cinq lignes, avec tes mots'}
        </h1>
        <p className="mt-2 max-w-[60ch] text-doux">
          Ton texte est gardé dans ce navigateur tant que tu n’as pas enregistré.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-6">
        <section className="carte" aria-label="Ton résumé">
          <EditeurResume
            key={`${resume?.id}-${article?.id}`}
            id={resume?.id ?? null}
            article={resume ? null : (article?.id ?? null)}
            depart={resume ?? { titre: article?.titre, lien: article?.lien }}
          />
        </section>
        {article && (
          <aside className="carte max-xl:order-first xl:sticky xl:top-9" aria-label="La source">
            <p className="etiquette">{source?.nom}</p>
            <h2 lang={source?.langue} className="mt-2 leading-snug font-semibold wrap-anywhere">
              {insecables(article.titre)}
            </h2>
            <p
              lang={source?.langue}
              className="mt-2 text-[0.9375rem] wrap-anywhere text-doux max-sm:hidden"
            >
              {insecables(article.resume)}
            </p>
            <a
              href={article.lien}
              target="_blank"
              rel="noopener noreferrer"
              className="bouton mt-4 max-sm:w-full"
            >
              Lire la source
              <Icone nom="sortie" width="18" height="18" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          </aside>
        )}
      </div>
    </>
  )
}
