import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { cookies } from 'next/headers'
import { fuseauConnu } from '@/acces/appareil'
import { Fuseau } from '@/composants/fuseau'
import { COOKIE_THEME, FONDS, lireTheme } from '@/composants/theme'
import './globals.css'

const texte = Inter({ subsets: ['latin'], variable: '--police-texte' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--police-mono' })

const themeChoisi = async () => lireTheme((await cookies()).get(COOKIE_THEME)?.value)

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { default: 'rootpath', template: '%s | rootpath' },
    description: 'Un an pour apprendre le pentest, jour après jour.',
    appleWebApp: {
      capable: true,
      title: 'rootpath',
      // Sur iPhone, l'heure s'écrit en blanc sur un fond transparent : illisible en thème clair.
      statusBarStyle: (await themeChoisi()) === 'sombre' ? 'black-translucent' : 'default',
    },
  }
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: FONDS[await themeChoisi()], viewportFit: 'cover' }
}

export default async function Racine({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="fr"
      data-theme={await themeChoisi()}
      className={`${texte.variable} ${mono.variable}`}
      // Le thème change dans le navigateur, sans attendre le serveur.
      suppressHydrationWarning
    >
      <body>
        {children}
        <Fuseau connu={await fuseauConnu()} />
      </body>
    </html>
  )
}
