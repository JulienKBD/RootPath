import { mission } from '@/contenu/semaines'
import { phaseDeLaSemaine, SEMAINES_NEUTRES } from '@/contenu/phases'
import type { Tache } from '@/prisma/client'
import type { Bilan } from '@/regles/bilan'
import { accorder, insecables } from '@/regles/textes'
import { intervalle } from '@/regles/dates'
import { phraseDesRevisions, phraseDuJour } from '@/regles/seance'
import { Compteurs } from './compteurs'

/** Le chemin de la semaine, écrit comme dans un terminal. */
function chemin({ semaine, joursAvantDepart, termine }: Bilan): string {
  if (joursAvantDepart > 0) return '~/avant-le-depart'
  if (termine) return '/root'
  const dossier = phaseDeLaSemaine(semaine)?.nom ?? 'pause'
  return `~/${dossier.toLowerCase().replaceAll(' ', '-')}/semaine-${semaine}`
}

function situation({ semaine, joursAvantDepart, termine }: Bilan): string {
  if (joursAvantDepart > 0)
    return `Départ le lundi 4 janvier, dans ${accorder(joursAvantDepart, 'jour')}. Ce que tu fais avant compte en semaine 1.`
  if (termine) return 'Les 52 semaines sont passées. Tout reste ouvert pour finir à ton rythme.'
  const neutre = SEMAINES_NEUTRES.get(semaine)
  return `Semaine ${semaine}, ${intervalle(semaine)}${neutre ? '. La pause ne casse pas ta série.' : ''}`
}

export function Entete({ bilan, taches }: { bilan: Bilan; taches: Tache[] }) {
  const enRoute = bilan.joursAvantDepart === 0 && !bilan.termine
  const phrases = [
    enRoute && phraseDuJour(taches, bilan.aujourdhui),
    phraseDesRevisions(bilan.aRevoir.length),
  ].filter(Boolean)

  return (
    <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
      <div className="min-w-0">
        <p className="etiquette">{chemin(bilan)}</p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          {insecables(bilan.termine ? 'Une année de pentest' : mission(bilan.semaine))}
        </h1>
        <p className="mt-2 text-doux">{situation(bilan)}</p>
        {phrases.length > 0 && <p className="mt-3 text-lg leading-snug">{phrases.join(' ')}</p>}
      </div>
      <Compteurs xp={bilan.xp} niveau={bilan.niveau} serie={bilan.serie.actuelle} />
    </header>
  )
}
