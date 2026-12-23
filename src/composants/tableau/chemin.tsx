import Link from 'next/link'
import { PHASES, SEMAINES_NEUTRES, type Phase } from '@/contenu/phases'
import type { Bilan } from '@/regles/bilan'
import { NB_SEMAINES } from '@/regles/dates'
import { resteDansLaPhase, type EtatPhase } from '@/regles/phases'
import { accorder, duree } from '@/regles/textes'
import { Icone } from '../icones'

/** Quatre hauteurs : un peu, la série tenue (3 h), une bonne semaine, une semaine pleine (9 h). */
function hauteur(minutes: number): number {
  if (minutes >= 540) return 40
  if (minutes >= 360) return 31
  if (minutes >= 180) return 22
  return minutes > 0 ? 13 : 5
}

const LARGEUR_SEMAINE = 10
const TRAIT = 6
const HAUT = 40

function Semaines({ de, a, bilan }: { de: number; a: number; bilan: Bilan }) {
  const semaines = Array.from({ length: a - de + 1 }, (_, i) => de + i)
  return (
    <svg
      viewBox={`0 0 ${semaines.length * LARGEUR_SEMAINE} ${HAUT}`}
      preserveAspectRatio="none"
      className="block h-10 w-full"
      aria-hidden="true"
    >
      {semaines.map((semaine, rang) => {
        const minutes = bilan.minutes.get(semaine) ?? 0
        const h = hauteur(minutes)
        const courante = semaine === bilan.semaine && !bilan.termine
        return (
          <g key={semaine}>
            <title>{`Semaine ${semaine} : ${duree(minutes)}`}</title>
            {courante && (
              <rect
                x={rang * LARGEUR_SEMAINE + 2}
                width={TRAIT}
                height={HAUT}
                className="fill-vert opacity-20"
              />
            )}
            <rect
              x={rang * LARGEUR_SEMAINE + 2}
              y={HAUT - h}
              width={TRAIT}
              height={h}
              className={minutes > 0 || courante ? 'fill-vert' : 'fill-trait-fort opacity-50'}
            />
          </g>
        )
      })}
    </svg>
  )
}

const SUIVI: Record<EtatPhase, { trait: string; code: string; nom: string }> = {
  finie: { trait: 'bg-vert', code: 'text-vert', nom: 'text-texte' },
  'en-cours': { trait: 'bg-vert', code: 'font-semibold text-vert', nom: 'text-texte' },
  // Pas de trait : les semaines à venir dessinent déjà la suite du chemin.
  verrouillee: { trait: '', code: '', nom: 'text-doux' },
}

function Troncon({ phase, etat, bilan }: { phase: Phase; etat: EtatPhase; bilan: Bilan }) {
  const { trait, code, nom } = SUIVI[etat]
  return (
    <li data-semaines={phase.a - phase.de + 1} className="min-w-0">
      <Semaines de={phase.de} a={phase.a} bilan={bilan} />
      <div className={`mt-1.5 h-0.5 rounded-full ${trait}`} />
      <p className={`etiquette mt-2.5 flex items-center gap-1 ${code}`}>
        {/* Une semaine de large : sur téléphone, P0 déborderait sur P1. */}
        <span className={phase.id === 'P0' ? 'max-sm:sr-only' : ''}>{phase.id}</span>
        {phase.id !== 'P0' && etat !== 'en-cours' && (
          <Icone
            nom={etat === 'finie' ? 'coche' : 'verrou'}
            width="13"
            height="13"
            className="hidden sm:block"
          />
        )}
      </p>
      <p
        className={`mt-1 hidden truncate text-[0.8125rem] tracking-tight lg:block 2xl:text-sm ${nom}`}
      >
        {phase.id === 'P0' ? '' : phase.nom}
      </p>
    </li>
  )
}

/** Les 52 semaines sur une seule ligne, de ~ à /root : ce qui est fait, où tu en es, ce qui reste. */
export function Chemin({ bilan, jalons }: { bilan: Bilan; jalons: ReadonlySet<string> }) {
  const { phases, niveaux, semaine, termine } = bilan
  const enCours = PHASES.filter(({ id }) => phases[id] === 'en-cours')
  const pause = [...SEMAINES_NEUTRES.keys()]
  const finies = PHASES.filter(({ id }) => phases[id] === 'finie').length

  return (
    <section className="carte" aria-labelledby="titre-chemin">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="titre-chemin" className="titre-carte">
          Ton chemin
        </h2>
        <Link href="/parcours" className="lien text-sm">
          Ouvrir le parcours
        </Link>
      </div>

      <div className="mt-6 flex items-start gap-2 sm:gap-3">
        <span className="etiquette mt-[2.1rem] text-vert" aria-hidden="true">
          ~
        </span>
        <ol
          className="chemin flex min-w-0 flex-1 gap-[3px] sm:gap-2"
          aria-label={`${finies} phases finies sur ${PHASES.length}, semaine ${semaine} sur ${NB_SEMAINES}`}
        >
          {PHASES.map((phase) => (
            <Avec key={phase.id} avant={phase.de - 1 === pause.at(-1)} semaines={pause.length}>
              <Troncon phase={phase} etat={phases[phase.id]} bilan={bilan} />
            </Avec>
          ))}
        </ol>
        <span className="etiquette mt-[2.1rem]" aria-hidden="true">
          /root
        </span>
      </div>

      {!termine && enCours.length > 0 && (
        <ul className="mt-5 grid gap-1 text-[0.9375rem] text-doux">
          {enCours.map(({ id, titre }) => {
            const reste = resteDansLaPhase(id, { niveaux, jalons })
            const manque = [
              reste.competences > 0 && accorder(reste.competences, 'compétence'),
              reste.jalon && 'le jalon',
            ].filter(Boolean)
            return (
              <li key={id}>
                <strong className="font-semibold text-texte">{titre}</strong> : il reste{' '}
                {manque.join(' et ')}.
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

/** Place la pause du déménagement avant la phase qui la suit. */
function Avec({
  avant,
  semaines,
  children,
}: {
  avant: boolean
  semaines: number
  children: React.ReactNode
}) {
  return (
    <>
      {avant && (
        <li data-semaines={semaines} className="min-w-0">
          <div className="h-10" />
          <div className="mt-1.5 h-0.5 border-t-2 border-dotted border-trait-fort" />
          <p className="etiquette mt-2.5 hidden sm:block">pause</p>
        </li>
      )}
      {children}
    </>
  )
}
