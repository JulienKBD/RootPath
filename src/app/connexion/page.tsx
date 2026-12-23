import type { Metadata } from 'next'
import { cheminInterne } from '@/acces/requete'
import { Logo } from '@/composants/logo'
import { FormulaireConnexion } from './formulaire'

export const metadata: Metadata = { title: 'Connexion' }

export default async function Connexion({ searchParams }: PageProps<'/connexion'>) {
  const { retour } = await searchParams
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <h1 className="text-[1.75rem] leading-none">
          <Logo />
        </h1>
        <p className="mt-3 text-doux">52 semaines de pentest, une séance à la fois.</p>
        <FormulaireConnexion retour={cheminInterne(Array.isArray(retour) ? retour[0] : retour)} />
      </div>
    </main>
  )
}
