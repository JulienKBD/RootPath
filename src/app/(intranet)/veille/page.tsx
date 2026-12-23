import type { Metadata } from 'next'
import Link from 'next/link'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Preuve } from '@/composants/parcours/preuve'
import { Actualisation } from '@/composants/veille/actualisation'
import { Titre } from '@/composants/veille/titre'
import { ToutLu } from '@/composants/veille/tout-lu'
import { LIGNES_RESUME } from '@/contenu/resume'
import { preparerVeille, type Veille } from '@/donnees/lecture-veille'
import type { Article } from '@/prisma/client'
import { jourEtMois } from '@/regles/dates'
import { insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Veille' }

type Vue = 'a-lire' | 'tout' | 'resumes'

function Onglets({ vue, veille }: { vue: Vue; veille: Veille }) {
  const onglets = [
    { id: 'a-lire', nom: 'À lire', nombre: veille.aLire.length, adresse: '/veille' },
    { id: 'tout', nom: 'Tout', nombre: veille.total, adresse: '/veille?vue=tout' },
    {
      id: 'resumes',
      nom: 'Mes résumés',
      nombre: veille.resumes.length,
      adresse: '/veille?vue=resumes',
    },
  ]
  return (
    <nav aria-label="Vues" className="mt-8 flex flex-wrap gap-2">
      {onglets.map(({ id, nom, nombre, adresse }) => (
        <Link
          key={id}
          href={adresse}
          aria-current={id === vue ? 'page' : undefined}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-trait px-4 text-doux hover:border-trait-fort hover:text-texte aria-[current=page]:border-transparent aria-[current=page]:bg-vert-fond aria-[current=page]:font-semibold aria-[current=page]:text-vert"
        >
          {nom}
          <span className="font-mono text-sm">{nombre}</span>
        </Link>
      ))}
    </nav>
  )
}

/** Au premier jour ou au retour d'une pause, la liste est longue : le reste est à un clic. */
const VISIBLES = 8

function Liste({
  nom,
  articles,
  resumes,
  compact = false,
  children,
}: {
  nom: string
  articles: Article[]
  resumes: Veille['resumes']
  compact?: boolean
  children?: React.ReactNode
}) {
  const lister = (liste: Article[]) => (
    <ul className="mt-5">
      {liste.map((article) => (
        <Titre
          key={article.id}
          article={article}
          resume={resumes.find(({ lien }) => lien === article.lien)?.id ?? null}
          compact={compact}
        />
      ))}
    </ul>
  )
  const suite = articles.slice(VISIBLES)
  return (
    <section className="carte" aria-label={nom}>
      <h2 className="titre-carte">{nom}</h2>
      {lister(articles.slice(0, VISIBLES))}
      {suite.length > 0 && (
        <details className="mt-5 border-t border-trait pt-4">
          <summary className="lien inline-block py-1.5">
            Voir {suite.length === 1 ? "l'autre" : `les ${suite.length} autres`}
          </summary>
          {lister(suite)}
        </details>
      )}
      {children}
    </section>
  )
}

/** À la place des titres, quand il n'y en a pas. */
function Vide({ veille, sinon }: { veille: Veille; sinon: string }) {
  return (
    <p className="carte text-doux">
      {veille.fraicheur
        ? sinon
        : veille.pannes.length > 0
          ? 'Rien à afficher pour l’instant. Réessaie plus tard avec « Actualiser ».'
          : 'Première recherche en cours : les titres arrivent dans quelques secondes.'}
    </p>
  )
}

function ALire({ veille }: { veille: Veille }) {
  const { aLire, lusAujourdhui, resumes } = veille
  return (
    <>
      {aLire.length > 0 ? (
        <Liste nom="À lire" articles={aLire} resumes={resumes}>
          {aLire.length > 1 && <ToutLu ids={aLire.map(({ id }) => id)} />}
        </Liste>
      ) : (
        <Vide veille={veille} sinon="Rien à lire. Les avis du CERT-FR sont dans « Tout »." />
      )}
      {lusAujourdhui.length > 0 && (
        <Liste nom="Lus aujourd’hui" articles={lusAujourdhui} resumes={resumes} compact />
      )}
    </>
  )
}

function Resumes({ resumes }: { resumes: Veille['resumes'] }) {
  if (resumes.length === 0)
    return (
      <p className="carte text-doux">
        Aucun résumé pour l’instant. Choisis un titre dans « À lire », puis « Résumer ».
      </p>
    )
  return resumes.map((resume) => (
    <article key={resume.id} className="carte">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-lg leading-snug font-semibold wrap-anywhere">
          {insecables(resume.titre)}
        </h2>
        <p className="etiquette">
          {jourEtMois(resume.ecritLe)} {resume.ecritLe.slice(0, 4)}
        </p>
      </div>
      <dl className="mt-4 grid gap-x-5 gap-y-2.5 sm:grid-cols-[6rem_minmax(0,1fr)]">
        {LIGNES_RESUME.map(({ nom, libelle }) => (
          <div key={nom} className="sm:contents">
            <dt className="text-doux">{libelle}</dt>
            <dd className="wrap-anywhere whitespace-pre-line">{resume[nom]}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="min-w-0 text-[0.9375rem] wrap-anywhere">
          {resume.lien && <Preuve texte={resume.lien} />}
        </p>
        <Link href={`/veille/resumer?resume=${resume.id}`} className="bouton">
          Corriger
          <span className="sr-only">: {resume.titre}</span>
        </Link>
      </div>
    </article>
  ))
}

export default async function PageVeille({ searchParams }: PageProps<'/veille'>) {
  await exigerSession()
  const { vue: demandee } = await searchParams
  const vue: Vue = demandee === 'tout' || demandee === 'resumes' ? demandee : 'a-lire'
  const veille = await preparerVeille(await jourActuel())

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <p className="etiquette">~/veille</p>
          <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
            Veille
          </h1>
          <p className="mt-2 max-w-[60ch] text-doux">
            20 minutes par semaine : choisis un titre, lis la source, résume-la en cinq lignes.{' '}
            <Link href="/modules/VEI-1" className="lien">
              Revoir la méthode
            </Link>
          </p>
        </div>
        <Actualisation due={veille.due} fraicheur={veille.fraicheur} bouton />
      </header>

      {veille.pannes.map(({ nom, reussi }) => (
        <p
          key={nom}
          className="mt-5 rounded-xl border border-trait-fort px-4 py-3 text-[0.9375rem]"
        >
          {nom} ne répond pas.{' '}
          {reussi ? `Dernière réponse ${reussi}.` : 'Aucune réponse pour l’instant.'}
        </p>
      ))}

      <section
        className="carte mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4"
        aria-label="Résumé de la semaine"
      >
        <div>
          <h2 className="titre-carte">Résumé de la semaine</h2>
          <p className="mt-1.5 text-doux">
            {veille.resumeDeLaSemaine
              ? 'Écrit. Tu peux en faire un autre si un sujet te plaît.'
              : 'À écrire : « Résumer » sur un titre, ou pars d’une faille trouvée ailleurs.'}
          </p>
        </div>
        <Link href="/veille/resumer" className="bouton">
          Résumer autre chose
        </Link>
      </section>

      <Onglets vue={vue} veille={veille} />

      <div className="mt-5 grid gap-5">
        {vue === 'a-lire' && <ALire veille={veille} />}
        {vue === 'tout' && veille.total === 0 && (
          <Vide veille={veille} sinon="Aucun titre récent." />
        )}
        {vue === 'tout' &&
          veille.semaines.map(({ lundi, nom, articles }) => (
            <Liste key={lundi} nom={nom} articles={articles} resumes={veille.resumes} compact />
          ))}
        {vue === 'resumes' && <Resumes resumes={veille.resumes} />}
      </div>
    </>
  )
}
