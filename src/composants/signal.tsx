import Link from 'next/link'
import { competence } from '@/contenu/competences'

const BARRES = [
  { x: 0, hauteur: 5 },
  { x: 5, hauteur: 9 },
  { x: 10, hauteur: 13 },
]

/** Le niveau de 0 à 3, en barres de réception. */
export function Signal({ niveau, taille = 13 }: { niveau: number; taille?: number }) {
  return (
    <svg
      viewBox="0 0 13 13"
      width={taille}
      height={taille}
      role="img"
      aria-label={`niveau ${niveau} sur 3`}
      className="shrink-0"
    >
      {BARRES.map(({ x, hauteur }, rang) => (
        <rect
          key={x}
          x={x}
          y={13 - hauteur}
          width="3"
          height={hauteur}
          rx="1"
          className={rang < niveau ? 'fill-vert' : 'fill-trait-fort opacity-45'}
        />
      ))}
    </svg>
  )
}

/** Le code d'une compétence et son niveau, qui ouvre sa fiche dans le parcours. */
export function Code({ code, niveau }: { code: string; niveau: number }) {
  return (
    <Link
      href={`/parcours?c=${code}`}
      title={competence(code)?.titre}
      className="etiquette -my-1.5 inline-flex items-center gap-1.5 rounded-sm py-1.5 hover:text-texte hover:underline hover:underline-offset-4"
    >
      {code}
      <Signal niveau={niveau} />
    </Link>
  )
}
