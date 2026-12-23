import NextAuth from 'next-auth'
import { NextResponse } from 'next/server'
import { reglages } from '@/acces/reglages'

const { auth } = NextAuth(reglages)

const EN_DEVELOPPEMENT = process.env.NODE_ENV === 'development'

/** Seuls nos scripts s'exécutent, même si du code parvenait à se glisser dans une page. */
const politique = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${EN_DEVELOPPEMENT ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' ${EN_DEVELOPPEMENT ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')

/** Tout est fermé par défaut : une page ajoutée plus tard est protégée sans y penser. */
export const proxy = auth((requete) => {
  const { pathname, search } = requete.nextUrl
  const connexion = pathname === '/connexion'
  // Une action vérifie la session elle-même : la renvoyer d'ici ferait échouer la page sans explication.
  const libre = connexion || pathname.startsWith('/api/auth/') || requete.headers.has('next-action')

  if (!requete.auth && !libre) {
    const adresse = new URL('/connexion', requete.nextUrl)
    if (pathname !== '/') adresse.searchParams.set('retour', pathname + search)
    return NextResponse.redirect(adresse)
  }
  if (requete.auth && connexion) return NextResponse.redirect(new URL('/', requete.nextUrl))

  const nonce = crypto.randomUUID()
  const csp = politique(nonce)
  const entetes = new Headers(requete.headers)
  entetes.set('x-nonce', nonce)
  entetes.set('content-security-policy', csp)
  const reponse = NextResponse.next({ request: { headers: entetes } })
  reponse.headers.set('content-security-policy', csp)
  return reponse
})

export const config = {
  // Les fichiers sans secret : scripts, styles, polices, icônes et manifeste de l'application.
  matcher: ['/((?!_next/static|_next/image|manifest\\.webmanifest|icones/|icon|apple-icon).*)'],
}
