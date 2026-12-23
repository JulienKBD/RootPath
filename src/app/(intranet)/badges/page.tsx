import type { Metadata } from 'next'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Obtention } from '@/composants/badges/certification'
import { Hexagone } from '@/composants/badges/hexagone'
import { Icone } from '@/composants/icones'
import { Jauge } from '@/composants/jauge'
import { AUTRES_CERTIFICATIONS, PT1 } from '@/contenu/certifications'
import { lireEtat } from '@/donnees/lecture'
import { dresserBilan } from '@/regles/bilan'
import { conditionsPt1, dresserCollection, type BadgeCollection } from '@/regles/collection'
import { jourEtMois } from '@/regles/dates'
import { insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Badges et certifications' }

const ETATS = { debloque: 'débloqué', 'en-cours': 'en cours', verrouille: 'verrouillé' } as const

/** Sur grand écran, deux petits groupes partagent une ligne. */
const LARGEURS: Record<BadgeCollection['groupe'], { place: string; colonnes: string }> = {
  Phases: { place: 'xl:col-span-7', colonnes: 'xl:grid-cols-7' },
  Projets: { place: 'xl:col-span-4', colonnes: 'xl:grid-cols-4' },
  Régularité: { place: 'xl:col-span-3', colonnes: 'xl:grid-cols-3' },
  Domaines: { place: 'xl:col-span-7', colonnes: 'xl:grid-cols-7' },
  'Premières fois': { place: 'xl:col-span-7', colonnes: 'xl:grid-cols-7' },
}

function Badge({ badge }: { badge: BadgeCollection }) {
  const { nom, etat, detail, le, fait, total } = badge
  return (
    <li className="flex flex-col items-center text-center">
      <Hexagone etat={etat} part={fait / total} taille={76} />
      <p
        className={`mt-2.5 text-[0.9375rem] leading-tight font-semibold ${etat === 'verrouille' ? 'text-doux' : ''}`}
      >
        {nom}
        <span className="sr-only">, {ETATS[etat]}</span>
      </p>
      <p className="mt-1 text-sm leading-snug text-doux">{le ? `le ${jourEtMois(le)}` : detail}</p>
    </li>
  )
}

export default async function PageBadges() {
  await exigerSession()
  const etat = await lireEtat()
  const aujourdhui = await jourActuel()
  const bilan = dresserBilan(etat, aujourdhui)
  const collection = dresserCollection(etat, bilan)
  const groupes = [...new Set(collection.map((badge) => badge.groupe))]
  const debloques = collection.filter((badge) => badge.etat === 'debloque').length
  const pt1 = conditionsPt1(etat, bilan)
  const pt1Obtenue = etat.certifications[PT1.id] ?? null

  return (
    <>
      <header>
        <p className="etiquette">~/badges</p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          Badges et certifications
        </h1>
        <p className="mt-2 text-doux">
          {debloques} badge{debloques > 1 ? 's' : ''} sur {collection.length}. Chacun récompense une
          preuve, jamais une simple visite.
        </p>
      </header>

      <section
        className="carte mt-8 grid gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
        aria-labelledby="titre-pt1"
      >
        <div>
          <div className="flex items-center gap-5">
            <Hexagone
              etat={pt1Obtenue ? 'debloque' : 'en-cours'}
              part={(pt1.acquises + (pt1.examenBlanc ? 1 : 0)) / (pt1.total + 1)}
              taille={92}
            />
            <div>
              <h2 id="titre-pt1" className="text-2xl leading-tight font-bold tracking-[-0.02em]">
                PT1
              </h2>
              <p className="mt-1 text-doux">Ta première certification, chez {PT1.organisme}</p>
            </div>
          </div>
          <p className="mt-5 text-[0.9375rem] text-doux">
            {insecables(PT1.description)} {PT1.prix}, prix relevé en décembre 2026.
          </p>
          <Obtention certification={PT1} obtenue={pt1Obtenue} aujourdhui={aujourdhui} />
        </div>
        <div>
          <h3 className="font-semibold">
            {pt1Obtenue
              ? 'Le chemin parcouru'
              : pt1.prete
                ? 'Tu es prêt : les deux conditions sont remplies'
                : 'Avant de l’acheter'}
          </h3>
          <div className="mt-4 flex items-baseline justify-between gap-4">
            <p>Compétences au niveau 3</p>
            <p className="font-mono text-sm">
              {pt1.acquises} sur {pt1.total}
            </p>
          </div>
          <dl className="mt-3 grid gap-3 text-[0.9375rem]">
            {pt1.phases.map(({ id, nom, acquises, total }) => (
              <div key={id} className="grid grid-cols-[8.5rem_1fr_3.5rem] items-center gap-3">
                <dt className="text-doux">{nom}</dt>
                <dd className="contents">
                  <Jauge part={acquises / total} libelle={`${nom} : ${acquises} sur ${total}`} />
                  <span className="text-right font-mono text-sm" aria-hidden="true">
                    {acquises}/{total}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 flex items-center gap-3 border-t border-trait pt-5">
            <Icone
              nom={pt1.examenBlanc ? 'coche' : 'verrou'}
              strokeWidth="2.5"
              className={`shrink-0 ${pt1.examenBlanc ? 'text-vert' : 'text-doux'}`}
            />
            <span>
              Examen blanc réussi, avec rapport
              <span className="block text-sm text-doux">
                {pt1.examenBlanc ? 'Jalon de P5 atteint.' : 'Se valide avec le jalon de P5.'}
              </span>
            </span>
          </p>
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:mt-6 xl:grid-cols-7 xl:gap-6">
        {groupes.map((groupe) => {
          const siens = collection.filter((badge) => badge.groupe === groupe)
          const { place, colonnes } = LARGEURS[groupe]
          return (
            <section key={groupe} className={`carte ${place}`} aria-label={groupe}>
              <h2 className="titre-carte">{groupe}</h2>
              <ul
                className={`mt-6 grid grid-cols-2 gap-x-3 gap-y-7 min-[26rem]:grid-cols-3 md:grid-cols-4 ${colonnes}`}
              >
                {siens.map((badge) => (
                  <Badge key={badge.id} badge={badge} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <section className="mt-10" aria-labelledby="titre-autres">
        <h2 id="titre-autres" className="text-xl font-semibold">
          Les autres certifications
        </h2>
        <p className="mt-1.5 text-doux">
          Plus tard, quand les compétences seront solides. Prix relevés en décembre 2026.
        </p>
        <ul className="mt-5 grid items-start gap-5 lg:grid-cols-3">
          {AUTRES_CERTIFICATIONS.map((certification) => {
            const obtenue = etat.certifications[certification.id] ?? null
            return (
              <li key={certification.id} className="carte">
                <div className="flex items-center gap-4">
                  <Hexagone etat={obtenue ? 'debloque' : 'verrouille'} taille={52} />
                  <div>
                    <h3 className="font-semibold">{certification.nom}</h3>
                    <p className="text-sm text-doux">{certification.organisme}</p>
                  </div>
                </div>
                <p className="mt-4 text-[0.9375rem] text-doux">
                  {insecables(certification.description)}
                </p>
                <p className="mt-2 text-[0.9375rem]">{insecables(certification.prix)}</p>
                <Obtention
                  certification={certification}
                  obtenue={obtenue}
                  aujourdhui={aujourdhui}
                />
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}
