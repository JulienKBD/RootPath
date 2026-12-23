import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { cheminInterne } from '@/acces/requete'
import { sessionOuverte } from '@/acces/session'
import { Logo } from '@/composants/logo'
import { FormulaireConnexion } from './formulaire'

export const metadata: Metadata = { title: 'Connexion' }

export default async function Connexion({ searchParams }: PageProps<'/connexion'>) {
  const { retour } = await searchParams
  const pret = Boolean(process.env.AUTH_SECRET && process.env.MOT_DE_PASSE_HACHE)
  const suite = cheminInterne(Array.isArray(retour) ? retour[0] : retour)
  if (pret && (await sessionOuverte())) redirect(suite)
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm">
        <h1 className="text-[1.75rem] leading-none">
          <Logo />
        </h1>
        <p className="mt-3 text-doux">52 semaines de pentest, une séance à la fois.</p>
        {pret ? (
          <FormulaireConnexion retour={suite} />
        ) : (
          <p className="mt-8 rounded-xl border border-rouge p-4 text-[0.9375rem]">
            Le mot de passe n&apos;est pas encore réglé. Sur ton ordinateur, lance{' '}
            <code className="font-mono text-sm">pnpm mot-de-passe</code> puis redémarre. En ligne,
            ajoute MOT_DE_PASSE_HACHE et AUTH_SECRET dans Vercel et redéploie.
          </p>
        )}
      </div>
    </main>
  )
}
