import { competence } from '@/contenu/competences'
import { aUneLecon } from '@/contenu/modules'
import { repondreExercice, repondreRevision } from '@/donnees/actions'
import type { Bilan, RendezVous } from '@/regles/bilan'
import { quand } from '@/regles/dates'
import type { Niveaux } from '@/regles/maitrise'
import { LIBELLES_ETAPES } from '@/regles/revisions'
import { insecables } from '@/regles/textes'
import { Code } from '../signal'
import { Reponses } from './reponses'

function Rendezvous({ code, genre, etape, niveau }: RendezVous & { niveau: number }) {
  const exercice = genre === 'exercice'
  const { titre, critere } = competence(code)!
  return (
    <li className="flex flex-col">
      <div className="flex items-center justify-between gap-4">
        <Code code={code} niveau={niveau} />
        <span className="etiquette">{exercice ? '28 jours après' : LIBELLES_ETAPES[etape]}</span>
      </div>
      <p className="mt-1.5 leading-snug font-semibold">{insecables(titre)}</p>
      <p className="mt-1 text-[0.9375rem] text-doux">
        {exercice
          ? insecables(`Refais un exercice sans aide. ${critere}`)
          : `Explique-la à voix haute en 2 minutes, sans notes${aUneLecon(code) ? ', puis passe le quiz' : ''}.`}
      </p>
      <Reponses
        nom={`${code}, ${titre}`}
        non={exercice ? 'Je bloque' : 'Pas encore'}
        oui={exercice ? 'Réussi' : 'Je sais'}
        quiz={!exercice && aUneLecon(code) ? `/modules/${code}/quiz` : undefined}
        action={(exercice ? repondreExercice : repondreRevision).bind(null, code)}
      />
    </li>
  )
}

/** Au retour d'une pause, la liste peut être longue : elle ne doit pas noyer la semaine. */
const VISIBLES = 4

function Liste({ rendezVous, niveaux }: { rendezVous: RendezVous[]; niveaux: Niveaux }) {
  return (
    <ul className="mt-5 grid gap-x-8 gap-y-6 md:grid-cols-2">
      {rendezVous.map((un) => (
        <Rendezvous key={un.code + un.genre} {...un} niveau={niveaux[un.code] ?? 0} />
      ))}
    </ul>
  )
}

export function ARevoir({ bilan }: { bilan: Bilan }) {
  const { aRevoir, prochain, aujourdhui, niveaux } = bilan
  const suite = aRevoir.slice(VISIBLES)
  return (
    <section className="carte" aria-labelledby="titre-revoir">
      <h2 id="titre-revoir" className="titre-carte flex items-baseline justify-between gap-4">
        À revoir aujourd&apos;hui
        {aRevoir.length > 0 && <span className="font-mono text-vert">{aRevoir.length}</span>}
      </h2>
      {aRevoir.length > 0 ? (
        <>
          <Liste rendezVous={aRevoir.slice(0, VISIBLES)} niveaux={niveaux} />
          {suite.length > 0 && (
            <details className="mt-6 border-t border-trait pt-4">
              <summary className="lien inline-block py-1.5">
                Voir {suite.length === 1 ? "l'autre" : `les ${suite.length} autres`}
              </summary>
              <Liste rendezVous={suite} niveaux={niveaux} />
            </details>
          )}
        </>
      ) : (
        <p className="mt-2 text-doux">
          {prochain
            ? `Rien pour l'instant. Prochain rendez-vous : ${prochain.code}, ${quand(prochain.le, aujourdhui)}.`
            : 'Coche « Appris » sur une tâche : sa compétence reviendra ici à J+1, J+7 et J+30.'}
        </p>
      )}
    </section>
  )
}
