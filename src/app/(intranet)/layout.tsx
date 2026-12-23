import { cookies } from 'next/headers'
import { exigerSession } from '@/acces/session'
import { Annonces } from '@/composants/annonces'
import { HorsConnexion } from '@/composants/hors-connexion'
import { Navigation } from '@/composants/navigation'
import { COOKIE_THEME, lireTheme } from '@/composants/theme'

export default async function Intranet({ children }: { children: React.ReactNode }) {
  await exigerSession()
  const theme = lireTheme((await cookies()).get(COOKIE_THEME)?.value)
  return (
    <Annonces>
      <HorsConnexion />
      <a
        href="#contenu"
        className="bouton bouton-vert sr-only fixed top-3 left-3 z-50 focus:not-sr-only focus:fixed focus:px-4"
      >
        Aller au contenu
      </a>
      <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <Navigation theme={theme} />
        <main
          id="contenu"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28 outline-none sm:px-8 sm:pt-9 lg:pb-14 xl:px-10"
        >
          {children}
        </main>
      </div>
    </Annonces>
  )
}
