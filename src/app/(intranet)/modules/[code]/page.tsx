import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Icone } from '@/composants/icones'
import { LigneTache } from '@/composants/ligne-tache'
import { Lecon, Texte } from '@/composants/module/texte'
import { Code, Signal } from '@/composants/signal'
import { competence } from '@/contenu/competences'
import { LIENS } from '@/contenu/liens'
import { MODULES } from '@/contenu/modules'
import { lireEtat } from '@/donnees/lecture'
import { quand, type Jour } from '@/regles/dates'
import { minutesDeLecture } from '@/regles/lecon'
import { LIBELLES_ETAPES } from '@/regles/revisions'
import { insecables } from '@/regles/textes'

export async function generateMetadata({
  params,
}: PageProps<'/modules/[code]'>): Promise<Metadata> {
  const { code } = await params
  return { title: MODULES[code] ? `${code}, ${competence(code)!.titre}` : 'Leçon introuvable' }
}

type Suivi = { etape: number; reviserLe: Jour | null; expliqueeLe: Jour | null } | undefined

function phraseDeRevision(suivi: Suivi, aujourdhui: Jour): string {
  if (suivi?.expliqueeLe) return "Tu sais l'expliquer. Le quiz reste ouvert pour t'entretenir."
  if (!suivi?.reviserLe) return 'Teste-toi, puis programme tes révisions à J+1, J+7 et J+30.'
  const etape = LIBELLES_ETAPES[suivi.etape as 1 | 2 | 3]
  if (suivi.reviserLe <= aujourdhui) return `Révision ${etape} à faire aujourd'hui.`
  return `Prochaine révision (${etape}) ${quand(suivi.reviserLe, aujourdhui)}. D'ici là, c'est un entraînement.`
}

export default async function PageModule({ params }: PageProps<'/modules/[code]'>) {
  await exigerSession()
  const { code } = await params
  const contenu = MODULES[code]
  if (!contenu) notFound()

  const etat = await lireEtat()
  const aujourdhui = await jourActuel()
  const { titre, critere } = competence(code)!
  const niveau = (autre: string) => etat.competences[autre]?.niveau ?? 0
  const taches = etat.taches.filter((tache) => tache.competence === code)
  const codes = Object.keys(MODULES)
  const suivante = codes[codes.indexOf(code) + 1]

  return (
    <>
      <header className="max-w-3xl">
        <p className="etiquette">
          <Link href={`/parcours?c=${code}`} className="hover:text-texte hover:underline">
            ~/parcours/{code.toLowerCase()}
          </Link>
        </p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          {insecables(titre)}
        </h1>
        <p className="mt-3 text-lg leading-snug">
          <Texte>{contenu.promesse}</Texte>
        </p>
        <p className="mt-3 flex items-center gap-3 text-doux">
          <Signal niveau={niveau(code)} taille={16} />
          {minutesDeLecture(contenu)} min de lecture
        </p>
      </header>

      <div className="mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-10">
        <article className="max-w-[72ch] min-w-0 leading-relaxed">
          <Lecon blocs={contenu.lecon} />
        </article>

        <aside className="grid gap-5 xl:sticky xl:top-9">
          <section className="carte" aria-labelledby="titre-quiz">
            <h2 id="titre-quiz" className="titre-carte">
              Quiz
            </h2>
            <p className="mt-1.5 text-doux">
              {phraseDeRevision(etat.competences[code], aujourdhui)}
            </p>
            <Link href={`/modules/${code}/quiz`} className="bouton bouton-vert mt-4 w-full">
              Passer le quiz
            </Link>
          </section>
          <section className="carte" aria-labelledby="titre-astuces">
            <h2 id="titre-astuces" className="titre-carte">
              Astuces
            </h2>
            <ul className="mt-4 grid gap-3 text-[0.9375rem]">
              {contenu.astuces.map((astuce) => (
                <li key={astuce} className="border-t border-trait pt-3 first:border-t-0 first:pt-0">
                  <Texte>{astuce}</Texte>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <div className="mt-8 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-6">
        <section className="carte" aria-labelledby="titre-pratique">
          <h2 id="titre-pratique" className="titre-carte">
            Pratiquer
          </h2>
          <p className="mt-1.5 text-doux">
            Pour le niveau 3 : <Texte>{critere.charAt(0).toLowerCase() + critere.slice(1)}</Texte>
          </p>
          <ul className="mt-3 -mb-2">
            {contenu.liens.map(({ lien, quoi, competences }) => (
              <li
                key={lien}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-trait py-4"
              >
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-semibold">{quoi}</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                    {competences.map((autre) => (
                      <Code key={autre} code={autre} niveau={niveau(autre)} />
                    ))}
                  </p>
                </div>
                <a
                  href={LIENS[lien].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bouton max-sm:w-full"
                >
                  {LIENS[lien].url.includes('tryhackme.com/room/')
                    ? 'Faire cette room'
                    : `Ouvrir ${LIENS[lien].nom}`}
                  <Icone nom="sortie" width="18" height="18" />
                  <span className="sr-only">({quoi}, nouvel onglet)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        {suivante && (
          <Link
            href={`/modules/${suivante}`}
            className="carte flex items-center justify-between gap-4 hover:border-trait-fort"
          >
            <span>
              <span className="block text-sm text-doux">Leçon suivante</span>
              <span className="mt-1 block font-semibold">
                {suivante}, {competence(suivante)!.titre}
              </span>
            </span>
            <Icone nom="droite" className="shrink-0" />
          </Link>
        )}
      </div>

      {taches.length > 0 && (
        <section className="carte mt-5 xl:mt-6" aria-labelledby="titre-taches">
          <h2 id="titre-taches" className="titre-carte">
            Tâches liées
          </h2>
          <ul className="mt-5 grid gap-5">
            {taches.map((tache) => (
              <LigneTache key={tache.id} tache={tache} niveau={niveau(code)} />
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
