import { SOURCES_VEILLE } from '@/contenu/liens'
import type { Tache } from '@/prisma/client'
import { majuscule } from '@/regles/textes'
import { Icone } from '../icones'

/** Les sources seulement : les titres arriveront avec la veille automatique (étape 4). */
export function Veille({ taches }: { taches: Tache[] }) {
  const resume = taches.find((tache) => tache.genre === 'veille')
  return (
    <section className="carte" aria-labelledby="titre-veille">
      <h2 id="titre-veille" className="titre-carte">
        Veille
      </h2>
      <p className="mt-1.5 text-[0.9375rem] text-doux">
        {resume?.faitLe
          ? 'Ta vulnérabilité de la semaine est résumée.'
          : 'Choisis une vulnérabilité récente et résume-la en 5 lignes.'}
      </p>
      <ul className="mt-4 -mb-2">
        {SOURCES_VEILLE.map(({ nom, url }) => (
          <li key={url} className="border-t border-trait">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-between gap-4 rounded-sm font-medium hover:text-vert"
            >
              {majuscule(nom.replace(/^(le|la) /, ''))}
              <Icone nom="sortie" width="18" height="18" className="text-doux" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
