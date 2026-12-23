'use client'

import Link from 'next/link'
import { demarrerRevision, repondreExercice, repondreRevision } from '@/donnees/actions'
import { jourEtMois, quand, type Jour } from '@/regles/dates'
import type { Fiche } from '@/regles/fiche'
import { LIBELLES_ETAPES } from '@/regles/revisions'
import { insecables } from '@/regles/textes'
import { useAction } from '../action'
import { Icone } from '../icones'
import { Panneau } from '../panneau'
import { Reponses } from '../tableau/reponses'
import { useFicheOuverte } from './fiche-ouverte'
import { ChoixNiveau } from './choix-niveau'

function Titre({ children }: { children: React.ReactNode }) {
  return <h3 className="mt-7 border-t border-trait pt-6 font-semibold">{children}</h3>
}

function Explication({ fiche, aujourdhui }: { fiche: Fiche; aujourdhui: Jour }) {
  const [enCours, lancer] = useAction()
  const { code, titre, etape, reviserLe, expliqueeLe } = fiche
  const due = reviserLe !== null && reviserLe <= aujourdhui
  const passees = expliqueeLe ? 3 : Math.max(0, etape - 1)

  return (
    <>
      <Titre>Savoir l&apos;expliquer</Titre>
      <ol className="mt-3 grid grid-cols-3 gap-2">
        {LIBELLES_ETAPES.slice(1).map((libelle, rang) => {
          const reussie = rang < passees
          return (
            <li
              key={libelle}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-sm ${
                reussie
                  ? 'border-transparent bg-vert-fond text-vert'
                  : rang === etape - 1
                    ? 'border-vert'
                    : 'border-trait text-doux'
              }`}
            >
              {libelle}
              {reussie && <Icone nom="coche" width="15" height="15" strokeWidth="3" />}
              {reussie && <span className="sr-only">réussie</span>}
            </li>
          )
        })}
      </ol>
      {expliqueeLe ? (
        <p className="mt-3 text-[0.9375rem] text-doux">
          Acquis {quand(expliqueeLe, aujourdhui)} : tu sais l&apos;expliquer sans notes.
        </p>
      ) : due ? (
        <>
          <p className="mt-3 text-[0.9375rem] text-doux">
            C&apos;est le moment : explique-la à voix haute en 2 minutes, sans notes.
          </p>
          <Reponses
            nom={`${code}, ${titre}`}
            non="Pas encore"
            oui="Je sais"
            quiz={fiche.lecon ? `/modules/${code}/quiz` : undefined}
            action={repondreRevision.bind(null, code)}
          />
        </>
      ) : reviserLe ? (
        <p className="mt-3 text-[0.9375rem] text-doux">
          Prochaine révision {quand(reviserLe, aujourdhui)}.
        </p>
      ) : (
        <>
          <p className="mt-3 text-[0.9375rem] text-doux">
            Trois révisions réussies prouvent que c&apos;est retenu. Elles démarrent aussi quand tu
            coches « Appris » sur une tâche.
          </p>
          <button
            className="bouton mt-3.5 w-full"
            disabled={enCours}
            onClick={() => lancer(() => demarrerRevision(code))}
          >
            Commencer les révisions
          </button>
        </>
      )}
    </>
  )
}

function Contenu({ fiche, aujourdhui }: { fiche: Fiche; aujourdhui: Jour }) {
  const { code, titre, critere, exerciceLe, confirmeeLe, taches, journal, historique } = fiche
  return (
    <>
      <p className="etiquette pt-2">{code}</p>
      <h2 className="mt-2 text-2xl leading-tight font-bold tracking-[-0.02em]">
        {insecables(titre)}
      </h2>
      <p className="mt-3 text-doux">
        <strong className="font-semibold text-texte">Pour le niveau 3</strong>
        {'\u00a0: '}
        {insecables(critere.charAt(0).toLowerCase() + critere.slice(1))}
      </p>

      {fiche.lecon && (
        <Link href={`/modules/${code}`} className="bouton mt-5 w-full">
          <Icone nom="livre" />
          Ouvrir la leçon
        </Link>
      )}

      <ChoixNiveau key={code} fiche={fiche} />

      {exerciceLe && (
        <div className="mt-4 text-[0.9375rem] text-doux">
          {exerciceLe <= aujourdhui ? (
            <>
              <p>28 jours ont passé. Refais un exercice sans aide pour garder ce niveau.</p>
              <Reponses
                nom={`exercice de contrôle, ${code}`}
                non="Je bloque"
                oui="Réussi"
                action={repondreExercice.bind(null, code)}
              />
            </>
          ) : (
            <p>Exercice de contrôle {quand(exerciceLe, aujourdhui)}.</p>
          )}
        </div>
      )}
      {confirmeeLe && (
        <p className="mt-4 text-[0.9375rem] text-doux">
          Niveau 3 confirmé {quand(confirmeeLe, aujourdhui)}.
        </p>
      )}

      <Explication fiche={fiche} aujourdhui={aujourdhui} />

      {taches.length > 0 && (
        <>
          <Titre>Tâches liées</Titre>
          <ul className="mt-2">
            {taches.map(({ id, titre, semaine, faite }) => (
              <li key={id}>
                <Link
                  href={`/taches?semaine=${semaine}`}
                  className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-[0.9375rem] leading-snug hover:bg-creux"
                >
                  <span className="etiquette w-8 shrink-0">S{semaine}</span>
                  <span className={`min-w-0 flex-1 wrap-anywhere ${faite ? 'text-doux' : ''}`}>
                    {insecables(titre)}
                  </span>
                  {faite && (
                    <>
                      <Icone
                        nom="coche"
                        width="16"
                        height="16"
                        strokeWidth="3"
                        className="shrink-0 text-vert"
                      />
                      <span className="sr-only">faite</span>
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Titre>Journal</Titre>
      {journal.length > 0 && (
        <ul className="mt-2">
          {journal.map(({ id, titre, etat }) => (
            <li key={id}>
              <Link
                href={`/journal?c=${code}#note-${id}`}
                className="-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-[0.9375rem] leading-snug hover:bg-creux"
              >
                <span className="min-w-0 wrap-anywhere">{insecables(titre)}</span>
                <span className="etiquette shrink-0">{etat}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/journal/ecrire?c=${code}`} className="lien mt-2 inline-block py-1.5">
        Noter un blocage
      </Link>

      {historique.length > 0 && (
        <>
          <Titre>Historique</Titre>
          <ul className="mt-2 grid gap-1 text-[0.9375rem] text-doux">
            {historique.map(({ niveau, le }, rang) => (
              <li key={rang}>
                Niveau {niveau}, le {jourEtMois(le)}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

export function Fiches({ fiches, aujourdhui }: { fiches: Fiche[]; aujourdhui: Jour }) {
  const { code, ouvrir, fermer } = useFicheOuverte()
  const rang = fiches.findIndex((fiche) => fiche.code === code)
  const fiche = fiches[rang]
  const suivante = rang === -1 ? undefined : fiches[rang + 1]

  return (
    <Panneau
      ouvert={fiche !== undefined}
      fermer={fermer}
      titre={fiche ? `${fiche.code}, ${fiche.titre}` : ''}
    >
      {fiche && <Contenu fiche={fiche} aujourdhui={aujourdhui} />}
      {suivante && (
        <button className="bouton mt-8 w-full" onClick={() => ouvrir(suivante.code)}>
          Suivante : {suivante.code}
          <Icone nom="droite" />
        </button>
      )}
    </Panneau>
  )
}
