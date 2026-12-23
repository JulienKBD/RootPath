import type { Metadata } from 'next'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { ARevoir } from '@/composants/tableau/a-revoir'
import { Badges } from '@/composants/tableau/badges'
import { Chemin } from '@/composants/tableau/chemin'
import { Entete } from '@/composants/tableau/entete'
import { Maitrise } from '@/composants/tableau/maitrise'
import { Semaine } from '@/composants/tableau/semaine'
import { Veille } from '@/composants/tableau/veille'
import { lireEtat } from '@/donnees/lecture'
import { preparerVeille } from '@/donnees/lecture-veille'
import { dresserBilan } from '@/regles/bilan'

export const metadata: Metadata = { title: 'Tableau de bord' }

export default async function TableauDeBord() {
  await exigerSession()
  const aujourdhui = await jourActuel()
  const [etat, veille] = await Promise.all([lireEtat(), preparerVeille(aujourdhui)])
  const bilan = dresserBilan(etat, aujourdhui)
  const taches = etat.taches.filter((tache) => tache.semaine === bilan.semaine)

  return (
    <>
      <Entete bilan={bilan} taches={taches} />
      <div className="mt-8 grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] xl:gap-6">
        <div className="max-sm:order-1 xl:col-span-2">
          <Chemin bilan={bilan} jalons={new Set(Object.keys(etat.jalons))} />
        </div>
        {/* À gauche ce qu'il y a à faire, à droite où tu en es. */}
        <div className="grid gap-5 xl:gap-6">
          <ARevoir bilan={bilan} />
          <Semaine bilan={bilan} taches={taches} />
        </div>
        <div className="grid gap-5 max-sm:order-2 xl:gap-6">
          <Maitrise bilan={bilan} />
          <Veille veille={veille} />
        </div>
        <div className="max-sm:order-3 xl:col-span-2">
          <Badges badges={bilan.badges} />
        </div>
      </div>
    </>
  )
}
