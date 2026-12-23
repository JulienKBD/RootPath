'use client'

/** S'affiche à la place de la page si le serveur ou la base ne répond pas. Le menu reste utilisable. */
export default function Erreur({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-md pt-10">
      <h1 className="text-3xl font-bold tracking-[-0.025em]">La page n&apos;a pas pu se charger</h1>
      <p className="mt-3 text-doux">
        La base de données ne répond pas. Ta progression n&apos;est pas touchée : réessaie dans un
        instant.
      </p>
      <button className="bouton bouton-vert mt-6" onClick={reset}>
        Réessayer
      </button>
    </div>
  )
}
