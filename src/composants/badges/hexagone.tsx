import type { BadgeCollection } from '@/regles/collection'

const HEXAGONE = 'M32 3l25 14.5v29L32 61 7 46.5v-29z'

/** Le badge de la maquette. En cours, son contour se remplit avec la progression. */
export function Hexagone({
  etat,
  part = 0,
  taille = 68,
}: {
  etat: BadgeCollection['etat']
  part?: number
  taille?: number
}) {
  const obtenu = etat === 'debloque'
  return (
    <svg
      viewBox="0 0 64 64"
      width={taille}
      height={taille}
      fill="none"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={`shrink-0 ${obtenu ? 'stroke-vert' : 'stroke-trait-fort'}`}
    >
      <path d={HEXAGONE} className={obtenu ? 'fill-vert-fond' : ''} />
      {etat === 'en-cours' && part > 0 && (
        <path
          d={HEXAGONE}
          pathLength="100"
          strokeDasharray={`${Math.round(part * 100)} 100`}
          strokeWidth="4"
          strokeLinecap="butt"
          className="stroke-vert"
        />
      )}
      {etat === 'debloque' && <path d="M21 33l8 8 15-17" strokeWidth="3" />}
      {etat === 'verrouille' && (
        <path d="M25.500 30v-4.500a6.500 6.500 0 0 1 13 0V30M22.500 30h19v13h-19z" />
      )}
    </svg>
  )
}
