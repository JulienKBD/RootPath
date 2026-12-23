import { Jauge } from '../jauge'

type Ligne = { nom: string; valeur: number; texte: string; precision?: string }

/** Des barres comparables entre elles : la plus grande donne l'échelle. */
export function Repartition({ lignes }: { lignes: Ligne[] }) {
  const maximum = Math.max(1, ...lignes.map(({ valeur }) => valeur))
  return (
    <ul className="mt-5 grid gap-4 text-[0.9375rem]">
      {lignes.map(({ nom, valeur, texte, precision }) => (
        <li key={nom}>
          <div className="flex items-baseline justify-between gap-4">
            <span>
              {nom}
              {precision && <span className="ml-2 text-sm text-doux">{precision}</span>}
            </span>
            <span className="shrink-0 font-mono text-sm">{texte}</span>
          </div>
          <Jauge className="mt-2" part={valeur / maximum} libelle={`${nom} : ${texte}`} />
        </li>
      ))}
    </ul>
  )
}
