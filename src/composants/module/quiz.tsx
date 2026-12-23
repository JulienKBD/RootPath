'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, useTransition } from 'react'
import type { Question } from '@/contenu/modules/modele'
import { demarrerRevision, passerQuiz, type Reponse } from '@/donnees/actions'
import { QUESTIONS_PAR_QUIZ, SEUIL, tirer, type QuestionTiree } from '@/regles/quiz'
import { useAction } from '../action'
import { envoyer } from '../envoyer'
import { Icone } from '../icones'
import { Texte } from './texte'

/** due : le quiz compte. a-lancer : aucune révision en cours. sinon, simple entraînement. */
export type EtatRevision = 'due' | 'a-lancer' | 'autre'

type Props = { code: string; questions: Question[]; revision: EtatRevision }

type Partie = {
  tirage: QuestionTiree[]
  rang: number
  reponses: string[]
  /** L'état au début : le résultat ne doit pas changer de sens une fois enregistré. */
  revision: EtatRevision
}

/** Déplace la lecture sur le nouveau titre : sans cela, un lecteur d'écran resterait sur l'ancien bouton. */
function Titre({ children }: { children: React.ReactNode }) {
  const titre = useRef<HTMLHeadingElement>(null)
  useEffect(() => titre.current?.focus(), [])
  return (
    <h2 ref={titre} tabIndex={-1} className="text-xl leading-snug font-semibold outline-none">
      {children}
    </h2>
  )
}

export function Quiz({ code, questions, revision }: Props) {
  const [partie, setPartie] = useState<Partie | null>(null)
  const commencer = () => setPartie({ tirage: tirer(questions), rang: 0, reponses: [], revision })

  if (!partie)
    return (
      <>
        <h2 className="text-xl leading-snug font-semibold">D&apos;abord, à voix haute</h2>
        <p className="mt-3 text-doux">
          Explique la notion en 2 minutes, sans notes, comme à quelqu&apos;un qui ne la connaît pas.
          Là où tu hésites, tu sais quoi relire.
        </p>
        <p className="mt-3 text-doux">
          Puis {QUESTIONS_PAR_QUIZ} questions. Il en faut {SEUIL} justes.{' '}
          {revision === 'due'
            ? 'Ce quiz compte pour ta révision du jour.'
            : "C'est un entraînement : rien à perdre."}
        </p>
        <button className="bouton bouton-vert mt-6 w-full sm:w-auto" onClick={commencer}>
          C&apos;est fait, passer au quiz
        </button>
      </>
    )

  if (partie.rang === partie.tirage.length)
    return (
      <Resultat key={partie.tirage[0]!.numero} code={code} partie={partie} rejouer={commencer} />
    )

  return (
    <EtapeQuestion
      key={partie.rang}
      question={partie.tirage[partie.rang]!}
      rang={partie.rang}
      suivant={(choix) =>
        setPartie({ ...partie, rang: partie.rang + 1, reponses: [...partie.reponses, choix] })
      }
    />
  )
}

function EtapeQuestion({
  question,
  rang,
  suivant,
}: {
  question: QuestionTiree
  rang: number
  suivant: (choix: string) => void
}) {
  const [choix, setChoix] = useState<string | null>(null)
  const [valide, setValide] = useState(false)
  const juste = choix === question.bonne
  const derniere = rang === QUESTIONS_PAR_QUIZ - 1

  return (
    <form
      onSubmit={(evenement) => {
        evenement.preventDefault()
        if (choix === null) return
        if (valide) suivant(choix)
        else setValide(true)
      }}
    >
      <p className="etiquette mb-3">
        {rang + 1} sur {QUESTIONS_PAR_QUIZ}
      </p>
      <Titre>
        <Texte>{question.question}</Texte>
      </Titre>
      <fieldset className="mt-5 grid gap-2">
        <legend className="sr-only">Réponses</legend>
        {question.choix.map((texte) => {
          const bonne = valide && texte === question.bonne
          const ratee = valide && texte === choix && !juste
          return (
            <label
              key={texte}
              className={`option ${bonne ? 'option-juste' : ''} ${ratee ? 'option-fausse' : ''}`}
            >
              <input
                type="radio"
                name="choix"
                checked={choix === texte}
                disabled={valide}
                onChange={() => setChoix(texte)}
              />
              <span className="flex-1 leading-snug">
                <Texte>{texte}</Texte>
              </span>
              {bonne && (
                <>
                  <Icone nom="coche" strokeWidth="3" className="shrink-0 text-vert" />
                  <span className="sr-only">bonne réponse</span>
                </>
              )}
              {ratee && (
                <>
                  <Icone nom="fermer" strokeWidth="3" className="shrink-0 text-rouge" />
                  <span className="sr-only">ta réponse, fausse</span>
                </>
              )}
            </label>
          )
        })}
      </fieldset>
      <div role="status">
        {valide && (
          <div className="mt-5 rounded-xl bg-creux p-4">
            <p className={`font-semibold ${juste ? 'text-vert' : 'text-rouge'}`}>
              {juste ? 'Juste.' : 'Pas tout à fait.'}
            </p>
            <p className="mt-1">
              <Texte>{question.explication}</Texte>
            </p>
          </div>
        )}
      </div>
      <button className="bouton bouton-vert mt-6 w-full sm:w-auto" disabled={choix === null}>
        {!valide ? 'Valider' : derniere ? 'Voir le résultat' : 'Question suivante'}
      </button>
    </form>
  )
}

function Resultat({
  code,
  partie: { tirage, reponses, revision },
  rejouer,
}: {
  code: string
  partie: Partie
  rejouer: () => void
}) {
  const [envoi, setEnvoi] = useState<Reponse | null>(null)
  const [enCours, demarrer] = useTransition()
  const [lancement, lancer] = useAction()
  const [programmee, setProgrammee] = useState(false)
  const parti = useRef(false)

  const bonnes = tirage.filter((question, rang) => question.bonne === reponses[rang]).length
  const reussi = bonnes >= SEUIL
  const compte = revision === 'due'

  const enregistrer = () =>
    demarrer(async () => {
      const detail = tirage.map(({ numero }, rang) => ({ numero, choix: reponses[rang]! }))
      setEnvoi(await envoyer(() => passerQuiz(code, detail)))
    })

  useEffect(() => {
    if (!compte || parti.current) return
    parti.current = true
    enregistrer()
  })

  return (
    <>
      <Titre>{reussi ? 'Réussi' : 'Pas encore'}</Titre>
      <p className="mt-2 font-mono text-3xl font-medium">
        {bonnes} sur {tirage.length}
      </p>
      <div role="status" className="mt-3 text-doux">
        {!compte && (reussi ? 'La notion tient bien.' : 'Relis la leçon, puis réessaie.')}
        {compte && enCours && 'Enregistrement…'}
        {compte && envoi?.ok && (envoi.message ?? 'Cette révision était déjà enregistrée.')}
        {compte && envoi && !envoi.ok && <span className="text-rouge">{envoi.erreur}</span>}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {compte && envoi && !envoi.ok && (
          <button className="bouton bouton-vert" disabled={enCours} onClick={enregistrer}>
            Enregistrer à nouveau
          </button>
        )}
        {reussi && revision === 'a-lancer' && !programmee && (
          <button
            className="bouton bouton-vert"
            disabled={lancement}
            onClick={() =>
              lancer(
                () => demarrerRevision(code),
                (reponse) => reponse.ok && setProgrammee(true),
              )
            }
          >
            Programmer les révisions
          </button>
        )}
        <Link href={`/modules/${code}`} className="bouton">
          Relire la leçon
        </Link>
        <button className="bouton" disabled={enCours} onClick={rejouer}>
          Un autre quiz
        </button>
        <Link href="/" className="bouton">
          Tableau de bord
        </Link>
      </div>
    </>
  )
}
