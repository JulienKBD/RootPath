import { BRANCHES, competence } from '@/contenu/competences'
import { PHASES, type Phase as TypePhase, type PhaseId } from '@/contenu/phases'
import { PROJETS } from '@/contenu/projets'
import { marquerJalon } from '@/donnees/actions'
import type { Etat } from '@/donnees/lecture'
import type { Bilan } from '@/regles/bilan'
import { jourEtMois, joursDeLaSemaine, periode } from '@/regles/dates'
import { NIVEAU_MAX } from '@/regles/maitrise'
import { resteDansLaPhase, type EtatPhase } from '@/regles/phases'
import { accorder } from '@/regles/textes'
import { Bascule } from '../bascule'
import { Icone } from '../icones'
import { Noeud } from './noeud'
import { Projet } from './projet'

type Props = { etat: Etat; bilan: Bilan }

function Branches({ phase, etat, bilan }: Props & { phase: PhaseId | null }) {
  return BRANCHES.filter((branche) => branche.phase === phase).map(({ id, nom, codes }) => (
    <div key={id} className="branche">
      <h3 className="text-[0.9375rem] text-doux">{nom}</h3>
      <ol className="chaine">
        {codes.map((code, rang) => (
          <li
            key={code}
            // Le lien se colore quand la compétence d'avant est acquise.
            data-ouvert={rang > 0 && bilan.niveaux[codes[rang - 1]!] === NIVEAU_MAX}
          >
            <Noeud
              code={code}
              titre={competence(code)!.titre}
              niveau={bilan.niveaux[code] ?? 0}
              expliquee={Boolean(etat.competences[code]?.expliqueeLe)}
            />
          </li>
        ))}
      </ol>
    </div>
  ))
}

function resume(phase: TypePhase, etatPhase: EtatPhase, { etat, bilan }: Props): string {
  if (etatPhase === 'finie') return 'Finie.'
  if (etatPhase === 'verrouillee') {
    const precedente = PHASES[PHASES.indexOf(phase) - 1]!
    const ouverture = jourEtMois(joursDeLaSemaine(phase.de)[0]!)
    return `S'ouvre le ${ouverture}, ou dès que ${precedente.id} est finie.`
  }
  const jalons = new Set(Object.keys(etat.jalons))
  const { competences, jalon } = resteDansLaPhase(phase.id, { niveaux: bilan.niveaux, jalons })
  const manque = [competences > 0 && accorder(competences, 'compétence'), jalon && 'le jalon']
  return `En cours : il reste ${manque.filter(Boolean).join(' et ')}.`
}

const REPERES: Record<EtatPhase, string> = {
  finie: 'border-vert bg-vert text-sur-vert',
  'en-cours': 'border-vert bg-fond text-vert',
  verrouillee: 'border-trait-fort bg-fond text-doux',
}

export function Phase({ phase, etat, bilan }: Props & { phase: TypePhase }) {
  const etatPhase = bilan.phases[phase.id]
  const projets = PROJETS.filter((projet) => projet.phase === phase.id)
  const [debut, fin] = [joursDeLaSemaine(phase.de)[0]!, joursDeLaSemaine(phase.a)[6]!]

  return (
    <section
      id={phase.id.toLowerCase()}
      data-etat={etatPhase}
      className="tronc"
      aria-labelledby={`titre-${phase.id}`}
    >
      <span className={`repere ${REPERES[etatPhase]}`} aria-hidden="true">
        {etatPhase === 'en-cours' ? (
          <span className="size-2.5 rounded-full bg-vert" />
        ) : (
          <Icone
            nom={etatPhase === 'finie' ? 'coche' : 'verrou'}
            width="16"
            height="16"
            strokeWidth="2.5"
          />
        )}
      </span>
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id={`titre-${phase.id}`} className="text-xl leading-tight font-semibold">
          <span className="mr-2.5 font-mono text-lg font-medium text-doux">{phase.id}</span>
          {phase.titre}
        </h2>
        <p className="etiquette">
          {periode(debut, fin)}, {phase.heures} h
        </p>
      </header>
      <p className="mt-1.5 text-doux">{resume(phase, etatPhase, { etat, bilan })}</p>

      <div className="mt-5 grid gap-6 lg:gap-4">
        <Branches phase={phase.id} etat={etat} bilan={bilan} />
        {projets.map((projet) => (
          <div key={projet.id} className="branche">
            <h3 className="text-[0.9375rem] text-doux">Projet {projet.id}</h3>
            <Projet projet={projet} termine={etat.projets[projet.id] ?? null} />
          </div>
        ))}
        <div className="branche">
          <h3 className="text-[0.9375rem] text-doux">Jalon</h3>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-dashed border-trait-fort px-4 py-3">
            <p className="font-medium">{phase.jalon}</p>
            <Bascule
              libelle="Atteint"
              description={`jalon de ${phase.id}, ${phase.jalon}`}
              actif={phase.id in etat.jalons}
              action={marquerJalon.bind(null, phase.id)}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Rapport, défense et veille : sans date, puisqu'on les travaille toute l'année. */
export function Transversales({ etat, bilan }: Props) {
  return (
    <section id="annee" data-etat="en-cours" className="tronc" aria-labelledby="titre-annee">
      <span className={`repere ${REPERES['en-cours']}`} aria-hidden="true">
        <span className="size-2.5 rounded-full bg-vert" />
      </span>
      <h2 id="titre-annee" className="text-xl leading-tight font-semibold">
        Toute l&apos;année
      </h2>
      <p className="mt-1.5 text-doux">Un peu chaque semaine, quelle que soit la phase.</p>
      <div className="mt-5 grid gap-6 lg:gap-4">
        <Branches phase={null} etat={etat} bilan={bilan} />
      </div>
    </section>
  )
}
