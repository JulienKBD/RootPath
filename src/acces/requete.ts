/** Une page du site, ou l'accueil. Empêche un lien piégé d'envoyer ailleurs après la connexion. */
export function cheminInterne(chemin: string | null | undefined): string {
  if (!chemin || !chemin.startsWith('/')) return '/'
  const base = 'http://interne.invalid'
  if (!URL.canParse(chemin, base)) return '/'
  const url = new URL(chemin, base)
  if (url.origin !== base || url.pathname.startsWith('/connexion')) return '/'
  return url.pathname + url.search
}

/** Les quatre premiers groupes d'une adresse IPv6 : la part qui désigne un abonné. */
function reseauIpv6(adresse: string): string {
  const [debut = '', fin] = adresse.split('::')
  const groupes = debut ? debut.split(':') : []
  if (fin !== undefined) while (groupes.length < 4) groupes.push('0')
  return groupes.slice(0, 4).join(':')
}

/** L'adresse du visiteur. Vercel réécrit ces en-têtes : on ne peut pas les falsifier de l'extérieur. */
export function adresseDe(entetes: Headers): string {
  const brute =
    entetes.get('x-real-ip') ?? entetes.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'inconnue'
  const ipv4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(brute)?.[1]
  if (ipv4) return ipv4
  return brute.includes(':') ? reseauIpv6(brute) : brute
}
