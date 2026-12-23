import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, expect, it } from 'vitest'
import type { Source } from '@/contenu/flux'
import { telecharger } from '@/donnees/telecharger'

let serveur: Server | null = null
afterEach(() => new Promise<void>((fin) => (serveur ? serveur.close(() => fin()) : fin())))

async function source(repondre: RequestListener, hotes?: string[]): Promise<Source> {
  serveur = createServer(repondre)
  await new Promise<void>((pret) => serveur!.listen(0, '127.0.0.1', pret))
  const hote = `127.0.0.1:${(serveur.address() as AddressInfo).port}`
  return {
    id: 'certfr',
    nom: 'Essai',
    url: `http://${hote}/feed`,
    hotes: hotes ?? [hote],
    langue: 'fr',
    classer: () => 'alerte',
  }
}

it('lit une réponse normale, accents compris', async () => {
  const essai = await source((_, reponse) => reponse.end('<rss>déjà vu</rss>'))
  expect(await telecharger(essai)).toBe('<rss>déjà vu</rss>')
})

it('suit une redirection vers le même site, jamais vers un autre', async () => {
  const interne = await source((requete, reponse) => {
    if (requete.url === '/feed') reponse.writeHead(301, { location: '/nouveau' }).end()
    else reponse.end('<rss/>')
  })
  expect(await telecharger(interne)).toBe('<rss/>')
  serveur!.close()

  for (const location of ['http://169.254.169.254/latest/meta-data/', 'file:///etc/passwd']) {
    const externe = await source((_, reponse) => reponse.writeHead(302, { location }).end())
    await expect(telecharger(externe)).rejects.toThrow('redirection')
    serveur!.close()
  }
})

it('ne tourne pas en rond', async () => {
  const boucle = await source((_, reponse) => reponse.writeHead(302, { location: '/feed' }).end())
  await expect(telecharger(boucle)).rejects.toThrow('redirection')
})

it('refuse une erreur, une réponse trop grosse ou trop lente', async () => {
  const erreur = await source((_, reponse) => reponse.writeHead(503).end())
  await expect(telecharger(erreur)).rejects.toThrow('503')
  serveur!.close()

  let envoyes = 0
  const enorme = await source((_, reponse) => {
    const morceau = 'x'.repeat(64 * 1024)
    const continuer = () => {
      while (!reponse.destroyed && envoyes++ < 4_000) if (!reponse.write(morceau)) return
      reponse.end()
    }
    reponse.on('drain', continuer)
    continuer()
  })
  await expect(telecharger(enorme)).rejects.toThrow('trop')
  expect(envoyes).toBeLessThan(1_000)
  serveur!.closeAllConnections()

  const lente = await source(() => {})
  await expect(telecharger(lente, 200)).rejects.toThrow('réponse')
  serveur!.closeAllConnections()
})
