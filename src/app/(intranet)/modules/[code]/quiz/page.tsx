import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Quiz, type EtatRevision } from '@/composants/module/quiz'
import { competence } from '@/contenu/competences'
import { MODULES } from '@/contenu/modules'
import { lireEtat } from '@/donnees/lecture'
import { insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Quiz' }

/** Une page à part : la leçon n'est pas sous les yeux pendant qu'on répond. */
export default async function PageQuiz({ params }: PageProps<'/modules/[code]/quiz'>) {
  await exigerSession()
  const { code } = await params
  const contenu = MODULES[code]
  if (!contenu) notFound()

  const suivi = (await lireEtat()).competences[code]
  const due = suivi?.reviserLe && suivi.reviserLe <= (await jourActuel())
  const revision: EtatRevision = due
    ? 'due'
    : suivi?.reviserLe || suivi?.expliqueeLe
      ? 'autre'
      : 'a-lancer'

  return (
    <div className="mx-auto max-w-2xl">
      <header>
        <p className="etiquette">
          <Link href={`/modules/${code}`} className="hover:text-texte hover:underline">
            ~/parcours/{code.toLowerCase()}/quiz
          </Link>
        </p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          {insecables(competence(code)!.titre)}
        </h1>
      </header>
      <section className="carte mt-8" aria-label="Quiz">
        <Quiz code={code} questions={contenu.quiz} revision={revision} />
      </section>
    </div>
  )
}
