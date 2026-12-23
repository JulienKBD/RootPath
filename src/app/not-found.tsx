import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page introuvable' }

export default function Introuvable() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="max-w-md">
        <p className="etiquette">404</p>
        <h1 className="mt-2.5 text-3xl font-bold tracking-[-0.025em]">
          Cette page n&apos;existe pas
        </h1>
        <p className="mt-3 text-doux">L&apos;adresse est peut-être incomplète.</p>
        <Link href="/" className="bouton bouton-vert mt-6">
          Revenir au tableau de bord
        </Link>
      </div>
    </main>
  )
}
