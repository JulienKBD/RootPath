'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { seDeconnecter } from '@/donnees/actions'
import { Icone, type NomIcone } from './icones'
import { Logo } from './logo'
import { COOKIE_THEME, FONDS, type Theme } from './theme'

const PAGES: { chemin: string; nom: string; court: string; icone: NomIcone }[] = [
  { chemin: '/', nom: 'Tableau de bord', court: 'Accueil', icone: 'accueil' },
  { chemin: '/parcours', nom: 'Parcours', court: 'Parcours', icone: 'arbre' },
  { chemin: '/taches', nom: 'Tâches', court: 'Tâches', icone: 'agenda' },
  { chemin: '/progression', nom: 'Progression', court: 'Progression', icone: 'courbe' },
  { chemin: '/badges', nom: 'Badges et certifs', court: 'Badges', icone: 'medaille' },
  { chemin: '/veille', nom: 'Veille', court: 'Veille', icone: 'flux' },
  { chemin: '/journal', nom: 'Journal', court: 'Journal', icone: 'carnet' },
]

/** Sur téléphone, trois pages sous le pouce. Les autres sont dans « Plus », avec les réglages. */
const PRINCIPALES = PAGES.slice(0, 3)
const SECONDAIRES = PAGES.slice(3)

function Reglages({ theme }: { theme: Theme }) {
  const [actuel, setActuel] = useState(theme)
  const autre: Theme = actuel === 'sombre' ? 'clair' : 'sombre'
  const ligne =
    'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-doux hover:bg-creux hover:text-texte'

  function changerTheme() {
    document.documentElement.dataset.theme = autre
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', FONDS[autre])
    document.cookie = `${COOKIE_THEME}=${autre}; path=/; max-age=31536000; samesite=lax`
    setActuel(autre)
  }

  return (
    <>
      <button type="button" onClick={changerTheme} className={ligne}>
        <Icone nom={autre === 'clair' ? 'soleil' : 'lune'} />
        Passer en {autre}
      </button>
      <a href="/api/export" download className={ligne}>
        <Icone nom="export" />
        Exporter mes données
      </a>
      <form action={seDeconnecter}>
        <button className={ligne}>
          <Icone nom="quitter" />
          Se déconnecter
        </button>
      </form>
    </>
  )
}

export function Navigation({ theme }: { theme: Theme }) {
  const chemin = usePathname()
  const estIci = (page: string) =>
    (page === '/' ? chemin === '/' : chemin.startsWith(page)) ||
    // Les leçons s'ouvrent depuis le parcours.
    (page === '/parcours' && chemin.startsWith('/modules'))

  return (
    <>
      {/* Ordinateur : colonne de gauche, comme sur la maquette. */}
      <header className="sticky top-0 hidden h-dvh flex-col border-r border-trait p-4 pt-5 lg:flex">
        <Link href="/" className="rounded-lg px-3 py-3 text-xl">
          <Logo />
        </Link>
        <nav aria-label="Pages" className="mt-6 grid gap-1.5">
          {PAGES.map((page) => (
            <Link
              key={page.chemin}
              href={page.chemin}
              aria-current={estIci(page.chemin) ? 'page' : undefined}
              className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-doux hover:bg-creux hover:text-texte aria-[current=page]:bg-vert-fond aria-[current=page]:font-semibold aria-[current=page]:text-vert"
            >
              <Icone nom={page.icone} />
              {page.nom}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-1 text-[0.9375rem]">
          <Reglages theme={theme} />
        </div>
      </header>

      {/* Téléphone : sous le pouce. */}
      <nav
        aria-label="Pages"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-trait bg-carte pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {PRINCIPALES.map((page) => (
          <Link
            key={page.chemin}
            href={page.chemin}
            aria-current={estIci(page.chemin) ? 'page' : undefined}
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.8125rem] text-doux -outline-offset-4 aria-[current=page]:font-semibold aria-[current=page]:text-vert"
          >
            <Icone nom={page.icone} width="22" height="22" />
            {page.court}
          </Link>
        ))}
        <button
          type="button"
          popoverTarget="plus"
          data-ici={SECONDAIRES.some((page) => estIci(page.chemin))}
          className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.8125rem] text-doux -outline-offset-4 data-[ici=true]:font-semibold data-[ici=true]:text-vert"
        >
          <Icone nom="menu" width="22" height="22" />
          Plus
        </button>
      </nav>
      <div
        id="plus"
        popover="auto"
        className="inset-auto right-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] max-h-[calc(100dvh-5.5rem-env(safe-area-inset-bottom))] w-64 rounded-2xl border border-trait bg-carte p-2 text-texte shadow-lg shadow-black/30 lg:hidden"
      >
        <nav aria-label="Autres pages" className="mb-2 border-b border-trait pb-2">
          {SECONDAIRES.map((page) => (
            <Link
              key={page.chemin}
              href={page.chemin}
              aria-current={estIci(page.chemin) ? 'page' : undefined}
              onClick={() => document.getElementById('plus')?.hidePopover()}
              className="flex min-h-12 items-center gap-3 rounded-xl px-3 hover:bg-creux aria-[current=page]:font-semibold aria-[current=page]:text-vert"
            >
              <Icone nom={page.icone} />
              {page.nom}
            </Link>
          ))}
        </nav>
        <Reglages theme={theme} />
      </div>
    </>
  )
}
