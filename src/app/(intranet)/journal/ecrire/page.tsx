import type { Metadata } from 'next'
import Link from 'next/link'
import { exigerSession } from '@/acces/session'
import { Commande } from '@/composants/commandes'
import { EditeurNote } from '@/composants/journal/editeur'
import { TOUS_LES_CODES } from '@/contenu/competences'
import { lireNotes } from '@/donnees/journal'
import { lireEtat } from '@/donnees/lecture'

export const metadata: Metadata = { title: 'Écrire dans le journal' }

const TITRES = {
  blocage: { nouveau: 'Noter un blocage', ancien: 'Modifier ce blocage' },
  note: { nouveau: 'Écrire une note', ancien: 'Modifier cette note' },
}

export default async function Ecrire({ searchParams }: PageProps<'/journal/ecrire'>) {
  await exigerSession()
  const demande = await searchParams
  const [{ taches }, notes] = await Promise.all([lireEtat(), lireNotes()])
  // Une adresse périmée ouvre simplement une page vide.
  const note = notes.find(({ id }) => id === Number(demande.id))
  const tache = taches.find(({ id }) => id === Number(demande.tache))
  const code = TOUS_LES_CODES.find((un) => un === demande.c)
  const genre = (note?.genre ?? demande.genre) === 'note' ? 'note' : 'blocage'
  const origine = tache ? `tache-${tache.id}` : (code ?? 'libre')

  return (
    <>
      <header>
        <p className="etiquette">
          <Link href="/journal" className="hover:text-texte hover:underline">
            ~/journal/ecrire
          </Link>
        </p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          {TITRES[genre][note ? 'ancien' : 'nouveau']}
        </h1>
        <p className="mt-2 max-w-[60ch] text-doux">
          Ni vrai mot de passe ni donnée réelle : écris <Commande>{'<masqué>'}</Commande> à la
          place.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-6">
        <section className="carte" aria-label="Ton texte">
          <EditeurNote
            key={`${note?.id}-${origine}-${genre}`}
            id={note?.id ?? null}
            cle={note ? `rootpath:note:${note.id}` : `rootpath:nouveau:${genre}:${origine}`}
            depart={{
              ...(note ?? { titre: tache?.titre, competence: tache ? tache.competence : code }),
              genre,
            }}
          />
        </section>
        <aside className="carte xl:sticky xl:top-9" aria-labelledby="titre-conseils">
          <h2 id="titre-conseils" className="titre-carte">
            Bon à savoir
          </h2>
          <ul className="mt-4 grid gap-3 text-[0.9375rem] text-doux">
            <li>
              Une commande s’écrit entre accents graves : <Commande>`sudo -l`</Commande>.
            </li>
            <li>
              Plusieurs lignes, entre deux lignes de trois accents graves : <Commande>```</Commande>
              . Le bloc aura un bouton pour copier.
            </li>
            <li>
              Ton texte est gardé dans ce navigateur tant que tu n’as pas enregistré. Au-delà de
              quelques lignes, préfère une fiche dans ton dépôt de notes.
            </li>
          </ul>
        </aside>
      </div>
    </>
  )
}
