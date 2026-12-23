import type { Metadata } from 'next'
import Link from 'next/link'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { Icone } from '@/composants/icones'
import { Jours } from '@/composants/jours'
import { BoutonAjouter, BoutonModifier, Editeur } from '@/composants/taches/editeur'
import { ListeSemaines } from '@/composants/taches/semaines'
import { SEMAINES_NEUTRES } from '@/contenu/phases'
import { mission } from '@/contenu/semaines'
import { lireEtat } from '@/donnees/lecture'
import { dresserBilan } from '@/regles/bilan'
import { intervalle, NB_SEMAINES } from '@/regles/dates'
import { duree, insecables } from '@/regles/textes'

export const metadata: Metadata = { title: 'Tâches' }

/** Une adresse modifiée à la main ne doit pas casser la page. */
function lireSemaine(texte: string | string[] | undefined, defaut: number): number {
  const numero = Number(texte)
  return Number.isInteger(numero) && numero >= 1 && numero <= NB_SEMAINES ? numero : defaut
}

function Fleche({ vers, sens }: { vers: number; sens: 'gauche' | 'droite' }) {
  const nom = sens === 'gauche' ? 'Semaine précédente' : 'Semaine suivante'
  if (vers < 1 || vers > NB_SEMAINES) return null
  return (
    <Link href={`/taches?semaine=${vers}`} className="bouton w-11 px-0" title={nom}>
      <Icone nom={sens} />
      <span className="sr-only">{nom}</span>
    </Link>
  )
}

export default async function Taches({ searchParams }: PageProps<'/taches'>) {
  await exigerSession()
  const etat = await lireEtat()
  const bilan = dresserBilan(etat, await jourActuel())
  const semaine = lireSemaine((await searchParams).semaine, bilan.semaine)
  const taches = etat.taches.filter((tache) => tache.semaine === semaine)
  const prevues = taches.reduce((somme, tache) => somme + tache.minutes, 0)
  const courante = semaine === bilan.semaine

  return (
    <Editeur>
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0">
          <p className="etiquette">~/taches/semaine-{semaine}</p>
          <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
            {insecables(mission(semaine))}
          </h1>
          <p className="mt-2 text-doux">
            Semaine {semaine}, {intervalle(semaine)}
            {!courante && (
              <>
                .{' '}
                <Link href="/taches" className="lien">
                  Revenir à la semaine {bilan.semaine}
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Fleche vers={semaine - 1} sens="gauche" />
          <Fleche vers={semaine + 1} sens="droite" />
          <BoutonAjouter semaine={semaine} />
        </div>
      </header>

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className="carte" aria-labelledby="titre-programme">
          <div className="flex items-baseline justify-between gap-4 pb-5">
            <h2 id="titre-programme" className="titre-carte">
              Programme
            </h2>
            {prevues > 0 && <p className="etiquette">{duree(prevues)}</p>}
          </div>
          {taches.length > 0 ? (
            <Jours
              semaine={semaine}
              taches={taches}
              niveaux={bilan.niveaux}
              aujourdhui={bilan.aujourdhui}
              outils={(tache) => <BoutonModifier tache={tache} />}
            />
          ) : (
            <p className="text-doux">
              {SEMAINES_NEUTRES.has(semaine)
                ? "Aucune tâche : cette semaine est faite pour souffler, et ta série n'en souffre pas."
                : 'Aucune tâche cette semaine. Ajoutes-en une, ou reporte ici ce qui déborde.'}
            </p>
          )}
        </section>
        <ListeSemaines
          key={semaine}
          taches={etat.taches}
          choisie={semaine}
          courante={bilan.semaine}
        />
      </div>
    </Editeur>
  )
}
