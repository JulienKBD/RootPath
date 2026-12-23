import Link from 'next/link'
import type { Badge } from '@/regles/badges'
import { Hexagone } from '../badges/hexagone'

export function Badges({ badges }: { badges: Badge[] }) {
  return (
    <section className="carte" aria-labelledby="titre-badges">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="titre-badges" className="titre-carte">
          Badges et certifications
        </h2>
        <Link href="/badges" className="lien text-sm">
          Voir tous les badges
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-3 gap-x-2 gap-y-6 text-center sm:grid-cols-5">
        {badges.map(({ id, nom, obtenu, detail }) => (
          <li key={id} className="flex flex-col items-center">
            <Hexagone etat={obtenu ? 'debloque' : 'verrouille'} />
            <p className="mt-2.5 text-[0.9375rem] leading-tight font-semibold">{nom}</p>
            <p className="mt-1 text-sm text-doux">{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
