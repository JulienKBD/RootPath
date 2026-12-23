import type { Metadata } from 'next'
import Link from 'next/link'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Entree } from '@/composants/journal/entree'
import { Recherche } from '@/composants/journal/recherche'
import { TOUS_LES_CODES } from '@/contenu/competences'
import { lireNotes } from '@/donnees/journal'
import { lireEtat } from '@/donnees/lecture'
import type { Note } from '@/prisma/client'
import { codesDuJournal, trierJournal } from '@/regles/journal'
import { accorder, insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Journal' }

/** Le reste est à un clic, sauf pendant une recherche. */
const SEMAINES_VISIBLES = 4

export default async function Journal({ searchParams }: PageProps<'/journal'>) {
  await exigerSession()
  const { q, c } = await searchParams
  const filtre = {
    recherche: typeof q === 'string' ? q.slice(0, 200) : '',
    code: TOUS_LES_CODES.find((code) => code === c) ?? null,
  }
  const filtree = filtre.recherche.trim() !== '' || filtre.code !== null
  const [{ competences }, notes] = await Promise.all([lireEtat(), lireNotes()])
  const aujourdhui = await jourActuel()
  const { nombre, ouverts, semaines } = trierJournal(notes, filtre, aujourdhui)
  const visibles = filtree ? semaines.length : SEMAINES_VISIBLES
  const suite = semaines.slice(visibles)

  const section = (nom: string, siennes: Note[]) => (
    <section key={nom} className="carte" aria-label={nom}>
      <h2 className="titre-carte">{nom}</h2>
      <ul className="mt-5">
        {siennes.map((note) => (
          <Entree
            key={note.id}
            note={note}
            niveau={competences[note.competence ?? '']?.niveau ?? 0}
            aujourdhui={aujourdhui}
          />
        ))}
      </ul>
    </section>
  )

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <p className="etiquette">~/journal</p>
          <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
            Journal
          </h1>
          <p className="mt-2 max-w-[60ch] text-doux">
            Ce qui t’a bloqué, et ce qui t’a débloqué. Tes fiches longues restent dans ton dépôt de
            notes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <Link
            href={`/journal/ecrire${filtre.code ? `?c=${filtre.code}` : ''}`}
            className="bouton bouton-vert max-sm:flex-auto max-sm:px-3"
          >
            Noter un blocage
          </Link>
          <Link
            href={`/journal/ecrire?genre=note${filtre.code ? `&c=${filtre.code}` : ''}`}
            className="bouton max-sm:flex-auto max-sm:px-3"
          >
            Écrire une note
          </Link>
        </div>
      </header>

      {notes.length === 0 ? (
        <p className="carte mt-8 text-doux">
          {insecables(
            'Rien pour l’instant. Quand une tâche te bloque, touche « Blocage ? » à côté : ton tableau de bord te le rappellera jusqu’à ce que tu trouves, puis tu le reliras ici.',
          )}
        </p>
      ) : (
        <Recherche filtre={filtre} codes={codesDuJournal(notes)} />
      )}
      {filtree && (
        <p className="mt-4 flex flex-wrap items-baseline gap-x-4 text-doux">
          <span role="status">
            {nombre > 0 ? accorder(nombre, 'résultat') : 'Rien dans ton journal avec ces mots.'}
          </span>
          <Link href="/journal" scroll={false} className="lien">
            Tout afficher
          </Link>
        </p>
      )}

      <div className="mt-5 grid gap-5">
        {ouverts.length > 0 && section('Blocages ouverts', ouverts)}
        {semaines.slice(0, visibles).map(({ nom, notes: siennes }) => section(nom, siennes))}
        {suite.length > 0 && (
          <details>
            <summary className="lien inline-block py-1.5">
              {suite.length === 1
                ? "Voir la semaine d'avant"
                : `Voir les ${suite.length} semaines d'avant`}
            </summary>
            <div className="mt-5 grid gap-5">
              {suite.map(({ nom, notes: siennes }) => section(nom, siennes))}
            </div>
          </details>
        )}
      </div>
    </>
  )
}
