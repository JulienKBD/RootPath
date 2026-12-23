type Props = {
  /** De 0 à 1. */
  part: number
  libelle: string
  /** Repère sur la jauge, de 0 à 1. */
  repere?: number
  className?: string
}

const pourcent = (part: number) => `${Math.round(Math.min(1, Math.max(0, part)) * 1000) / 10}%`

/** Dessinée en SVG : la politique de contenu interdit les styles écrits dans la page. */
export function Jauge({ part, libelle, repere, className = '' }: Props) {
  return (
    <svg
      role="img"
      aria-label={libelle}
      width="100%"
      height="8"
      className={`block overflow-visible ${className}`}
    >
      <rect width="100%" height="8" rx="4" className="fill-trait" />
      {part > 0 && <rect width={pourcent(part)} height="8" rx="4" className="fill-vert" />}
      {repere !== undefined && (
        <rect
          x={pourcent(repere)}
          y="-3"
          width="2"
          height="14"
          className="fill-texte stroke-carte"
          strokeWidth="2"
          paintOrder="stroke"
        />
      )}
    </svg>
  )
}
