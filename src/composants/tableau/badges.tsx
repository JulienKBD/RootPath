import type { Badge } from '@/regles/badges'

const HEXAGONE = 'M32 3l25 14.5v29L32 61 7 46.5v-29z'

export function Badges({ badges }: { badges: Badge[] }) {
  return (
    <section className="carte" aria-labelledby="titre-badges">
      <h2 id="titre-badges" className="titre-carte">
        Badges et certifications
      </h2>
      <ul className="mt-6 grid grid-cols-3 gap-x-2 gap-y-6 text-center sm:grid-cols-5">
        {badges.map(({ id, nom, obtenu, detail }) => (
          <li key={id} className="flex flex-col items-center">
            <svg
              viewBox="0 0 64 64"
              width="68"
              height="68"
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              aria-hidden="true"
              className={obtenu ? 'stroke-vert' : 'stroke-trait-fort'}
            >
              <path d={HEXAGONE} className={obtenu ? 'fill-vert-fond' : ''} />
              {obtenu ? (
                <path d="M21 33l8 8 15-17" strokeWidth="3" />
              ) : (
                <path d="M25.500 30v-4.500a6.500 6.500 0 0 1 13 0V30M22.500 30h19v13h-19z" />
              )}
            </svg>
            <p className="mt-2.5 text-[0.9375rem] leading-tight font-semibold">{nom}</p>
            <p className="mt-1 text-sm text-doux">{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
