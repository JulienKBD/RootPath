import Link from 'next/link'
import type { Note } from '@/prisma/client'
import type { Jour } from '@/regles/dates'
import { decouperNote, estOuvert, etatDe, separerLeCode } from '@/regles/journal'
import { insecables } from '@/regles/textes'
import { Commande, Commandes } from '../commandes'
import { Code } from '../signal'
import { JaiTrouve } from './jai-trouve'

/** Tel qu'il a été écrit : seules les commandes sont mises en forme. */
function Texte({ children }: { children: string }) {
  return (
    // grid-cols-1 : une colonne qui peut rétrécir, sinon une longue commande élargit la page.
    <div className="grid grid-cols-1 gap-3">
      {decouperNote(children).map(({ genre, texte }, rang) =>
        genre === 'bloc' ? (
          <Commandes key={rang} code={texte} />
        ) : (
          <p key={rang} className="wrap-anywhere whitespace-pre-wrap">
            {separerLeCode(texte).map((morceau, place) =>
              morceau.genre === 'code' ? (
                <Commande key={place}>{morceau.texte}</Commande>
              ) : (
                morceau.texte
              ),
            )}
          </p>
        ),
      )}
    </div>
  )
}

function Ligne({ nom, children }: { nom: string; children: string }) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-0.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="text-doux">{nom}</dt>
      <dd>
        <Texte>{children}</Texte>
      </dd>
    </div>
  )
}

type Props = { note: Note; niveau: number; aujourdhui: Jour }

/** Un blocage ou une note, sur le tableau de bord comme dans le journal. */
export function Entree({ note, niveau, aujourdhui }: Props) {
  const { id, genre, titre, competence, texte, essaye, solution } = note
  const modifier = (
    <Link
      href={`/journal/ecrire?id=${id}`}
      className="lien inline-flex min-h-6 items-center text-[0.9375rem]"
    >
      Modifier
      <span className="sr-only">: {titre}</span>
    </Link>
  )
  return (
    <li
      id={`note-${id}`}
      className="scroll-mt-6 border-t border-trait py-6 first:border-t-0 first:pt-0 last:pb-0"
    >
      <h3 className="leading-snug font-semibold wrap-anywhere">{insecables(titre)}</h3>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
        {competence && <Code code={competence} niveau={niveau} />}
        <span className="text-sm text-doux">{etatDe(note, aujourdhui)}</span>
      </div>
      {genre === 'note' ? (
        <div className="mt-3">
          <Texte>{texte}</Texte>
        </div>
      ) : (
        <dl className="mt-3 grid grid-cols-1 gap-3">
          <Ligne nom="Où ça coince">{texte}</Ligne>
          {essaye && <Ligne nom="Déjà essayé">{essaye}</Ligne>}
          {solution && <Ligne nom="Ce qui a débloqué">{solution}</Ligne>}
        </dl>
      )}
      <div className="mt-4">
        {estOuvert(note) ? (
          <JaiTrouve id={id} titre={titre}>
            {modifier}
          </JaiTrouve>
        ) : (
          modifier
        )}
      </div>
    </li>
  )
}
