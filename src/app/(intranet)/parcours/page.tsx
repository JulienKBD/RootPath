import type { Metadata } from 'next'
import { jourActuel } from '@/acces/appareil'
import { exigerSession } from '@/acces/session'
import { FicheOuverte } from '@/composants/parcours/fiche-ouverte'
import { Fiches } from '@/composants/parcours/fiches'
import { Phase, Transversales } from '@/composants/parcours/phase'
import { Signal } from '@/composants/signal'
import { TOUS_LES_CODES } from '@/contenu/competences'
import { PHASES } from '@/contenu/phases'
import { lireNotes } from '@/donnees/journal'
import { lireEtat } from '@/donnees/lecture'
import { dresserBilan } from '@/regles/bilan'
import { dresserFiches } from '@/regles/fiche'

export const metadata: Metadata = { title: 'Parcours' }

const LEGENDE = ['Pas vu', 'Compris', 'Fait avec un guide', 'Fait seul, avec une preuve']

export default async function Parcours() {
  await exigerSession()
  const [etat, notes] = await Promise.all([lireEtat(), lireNotes()])
  const aujourdhui = await jourActuel()
  const bilan = dresserBilan(etat, aujourdhui)

  return (
    <FicheOuverte>
      <header>
        <p className="etiquette">~/parcours</p>
        <h1 className="mt-2.5 text-[1.75rem] leading-[1.15] font-bold tracking-[-0.025em] sm:text-4xl">
          Parcours
        </h1>
        <p className="mt-2 max-w-[60ch] text-doux">
          {TOUS_LES_CODES.length} compétences, de ta première commande à un domaine compromis.
          Ouvres-en une pour te noter, même dans une phase verrouillée.
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-doux">
          {LEGENDE.map((texte, niveau) => (
            <li key={texte} className="flex items-center gap-2">
              <span aria-hidden="true">
                <Signal niveau={niveau} taille={16} />
              </span>
              {texte}
            </li>
          ))}
        </ul>
        <nav aria-label="Phases" className="mt-6 flex flex-wrap gap-2">
          {[
            ...PHASES.map(({ id }) => ({ cible: id.toLowerCase(), nom: id })),
            { cible: 'annee', nom: "Toute l'année" },
          ].map(({ cible, nom }) => (
            <a
              key={cible}
              href={`#${cible}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-trait px-3 font-mono text-sm text-doux hover:border-trait-fort hover:text-texte"
            >
              {nom}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-10">
        {PHASES.map((phase) => (
          <Phase key={phase.id} phase={phase} etat={etat} bilan={bilan} />
        ))}
        <Transversales etat={etat} bilan={bilan} />
      </div>
      <Fiches fiches={dresserFiches(etat, notes)} aujourdhui={aujourdhui} />
    </FicheOuverte>
  )
}
