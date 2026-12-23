import 'server-only'
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net'
import type { Source } from '@/contenu/flux'

// Par défaut, Node abandonne une connexion après 250 ms : trop court entre Tokyo et l'Europe.
setDefaultAutoSelectFamilyAttemptTimeout(5_000)

const DELAI = 10_000
/** Le flux de la CISA fait déjà 3 Mo. */
const TAILLE_MAX = 10 * 1024 * 1024
const REDIRECTIONS_MAX = 3

/** Suit une redirection à la main, pour ne jamais aller voir ailleurs que sur les sites de la source. */
async function demander({ url, hotes }: Source, signal: AbortSignal): Promise<Response> {
  let adresse = new URL(url)
  for (let i = 0; i <= REDIRECTIONS_MAX; i++) {
    const reponse = await fetch(adresse, {
      headers: {
        accept: 'application/rss+xml, application/xml, text/xml',
        'user-agent': 'Mozilla/5.0 (compatible; lecteur-rss)',
      },
      redirect: 'manual',
      cache: 'no-store',
      signal,
    })
    const vers = reponse.headers.get('location')
    if (reponse.status < 300 || reponse.status > 399 || !vers) return reponse
    await reponse.body?.cancel()
    const suivante = URL.canParse(vers, adresse) ? new URL(vers, adresse) : null
    if (suivante?.protocol !== adresse.protocol || !hotes.includes(suivante.host))
      throw new Error('La source envoie vers un autre site : redirection refusée.')
    adresse = suivante
  }
  throw new Error('Une redirection de trop : la source tourne en rond.')
}

async function lireAvecLimite(reponse: Response): Promise<string> {
  const lecteur = reponse.body?.getReader()
  if (!lecteur) return ''
  const morceaux: Uint8Array[] = []
  let taille = 0
  for (;;) {
    const { done, value } = await lecteur.read()
    if (done) return new TextDecoder().decode(Buffer.concat(morceaux))
    taille += value.byteLength
    if (taille > TAILLE_MAX) {
      await lecteur.cancel()
      throw new Error('La réponse est trop grosse.')
    }
    morceaux.push(value)
  }
}

export async function telecharger(source: Source, delai = DELAI): Promise<string> {
  const signal = AbortSignal.timeout(delai)
  try {
    const reponse = await demander(source, signal)
    if (!reponse.ok) {
      await reponse.body?.cancel()
      throw new Error(`Le site répond par une erreur ${reponse.status}.`)
    }
    return await lireAvecLimite(reponse)
  } catch (erreur) {
    if (signal.aborted) throw new Error('Pas de réponse à temps.')
    throw erreur
  }
}
