import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Source } from '@/contenu/flux'
import { base } from '@/donnees/base'
import { actualiserVeille, lireVeille, marquerLus, remettreALire } from '@/donnees/veille'

const LE = '2027-02-10'
const a = (heures: number, minutes = 0) => new Date(Date.UTC(2027, 1, 10, heures, minutes))

type Faux = { titre: string; chemin: string; date?: string; resume?: string }
const flux = (hote: string, articles: Faux[]) =>
  `<rss><channel>${articles
    .map(
      ({ titre, chemin, date = 'Tue, 09 Feb 2027 00:00:00 +0000', resume = 'Texte.' }) =>
        `<item><title>${titre}</title><link>https://${hote}${chemin}</link><description>${resume}</description><pubDate>${date}</pubDate></item>`,
    )
    .join('')}</channel></rss>`

const ALERTE: Faux = { titre: 'Faille dans X', chemin: '/alerte/ALE-1/' }
const AVIS: Faux = { titre: 'Avis sur Y', chemin: '/avis/AVI-1/' }

/** Un réseau dont le test choisit les réponses. Par défaut, chaque source publie un article. */
function reseau(reponses: Partial<Record<Source['id'], () => string>> = {}) {
  const defaut: Record<Source['id'], () => string> = {
    certfr: () => flux('www.cert.cyber.gouv.fr', [ALERTE, AVIS]),
    cisa: () => flux('www.cisa.gov', [{ titre: 'An alert', chemin: '/news-events/alerts/1' }]),
    portswigger: () => flux('portswigger.net', [{ titre: 'A post', chemin: '/research/a-post' }]),
  }
  return vi.fn(async ({ id }: Source) => ({ ...defaut, ...reponses })[id]())
}

const articles = () => base.article.findMany({ orderBy: { id: 'asc' } })
const alerte = () => base.article.findFirstOrThrow({ where: { genre: 'alerte', source: 'certfr' } })

beforeEach(async () => {
  await base.article.deleteMany()
  await base.flux.deleteMany()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('actualiserVeille', () => {
  it('range les nouveautés, une seule fois', async () => {
    expect(await actualiserVeille(LE, { telecharger: reseau(), maintenant: a(8) })).toBe(4)
    expect(await actualiserVeille(LE, { telecharger: reseau(), maintenant: a(12) })).toBe(0)
    expect(await articles()).toHaveLength(4)
  })

  it('ne redemande rien avant 3 h, sauf si on insiste', async () => {
    const telecharger = reseau()
    await actualiserVeille(LE, { telecharger, maintenant: a(8) })
    await actualiserVeille(LE, { telecharger, maintenant: a(10) })
    expect(telecharger).toHaveBeenCalledTimes(3)
    await actualiserVeille(LE, { telecharger, maintenant: a(10), forcer: true })
    expect(telecharger).toHaveBeenCalledTimes(6)
    await actualiserVeille(LE, { telecharger, maintenant: a(10), forcer: true })
    expect(telecharger).toHaveBeenCalledTimes(6)
  })

  it('ne télécharge qu’une fois quand deux appareils s’ouvrent ensemble', async () => {
    const telecharger = reseau()
    await Promise.all(
      Array.from({ length: 5 }, () => actualiserVeille(LE, { telecharger, maintenant: a(8) })),
    )
    expect(telecharger).toHaveBeenCalledTimes(3)
    expect(await articles()).toHaveLength(4)
  })

  it('garde les autres sources quand l’une est en panne, et le dit', async () => {
    const enPanne = reseau({
      cisa: () => {
        throw new Error('délai dépassé')
      },
      portswigger: () => '<html>Just a moment...</html>',
    })
    expect(await actualiserVeille(LE, { telecharger: enPanne, maintenant: a(8) })).toBe(2)
    const etats = Object.fromEntries((await base.flux.findMany()).map((f) => [f.source, f]))
    expect(etats.certfr).toMatchObject({ erreur: null, reussiLe: a(8) })
    expect(etats.cisa).toMatchObject({ erreur: 'délai dépassé', reussiLe: null })
    expect(etats.portswigger!.erreur).toMatch(/flux/)

    // Réparée, elle revient seule après dix minutes, sans déranger celle qui va bien.
    const repare = reseau()
    await actualiserVeille(LE, { telecharger: repare, maintenant: a(8, 10) })
    expect(repare.mock.calls.map(([source]) => source.id).sort()).toEqual(['cisa', 'portswigger'])
    expect((await base.flux.findMany()).every((f) => f.erreur === null)).toBe(true)
  })

  it('remet à lire une alerte mise à jour, pas un avis', async () => {
    await actualiserVeille(LE, { telecharger: reseau(), maintenant: a(8) })
    await marquerLus(
      (await articles()).map(({ id }) => id),
      LE,
    )
    const change = reseau({
      certfr: () =>
        flux('www.cert.cyber.gouv.fr', [
          { ...ALERTE, resume: '[Mise à jour du 9 février 2027] Un correctif existe.' },
          { ...AVIS, resume: 'Texte précisé.' },
        ]),
    })
    expect(await actualiserVeille('2027-02-11', { telecharger: change, maintenant: a(12) })).toBe(0)
    expect(await alerte()).toMatchObject({
      luLe: null,
      majLe: '2027-02-09',
      resume: 'Un correctif existe.',
    })
    const avis = await base.article.findFirstOrThrow({ where: { genre: 'avis' } })
    expect(avis).toMatchObject({ luLe: LE, resume: 'Texte précisé.', majLe: '2027-02-11' })
  })

  it('efface les titres de plus de 60 jours', async () => {
    await actualiserVeille(LE, { telecharger: reseau(), maintenant: a(8) })
    await base.article.updateMany({ where: { genre: 'avis' }, data: { publieLe: '2026-12-10' } })
    await base.article.updateMany({
      where: { genre: 'alerte' },
      data: { publieLe: '2026-12-10', majLe: '2027-01-15' },
    })
    await actualiserVeille(LE, {
      telecharger: reseau({ certfr: () => flux('x', []) }),
      maintenant: a(12),
    })
    expect((await articles()).map(({ genre }) => genre).sort()).toEqual([
      'alerte',
      'alerte',
      'recherche',
    ])
  })
})

it('marque lus les titres affichés seulement, et revient en arrière', async () => {
  await actualiserVeille(LE, { telecharger: reseau(), maintenant: a(8) })
  const [un, deux] = await articles()
  await marquerLus([un!.id, un!.id, 999_999], LE)
  await marquerLus([un!.id], '2027-02-12')
  expect((await base.article.findUniqueOrThrow({ where: { id: un!.id } })).luLe).toBe(LE)
  expect((await base.article.findUniqueOrThrow({ where: { id: deux!.id } })).luLe).toBeNull()
  await remettreALire(un!.id)
  expect((await base.article.findUniqueOrThrow({ where: { id: un!.id } })).luLe).toBeNull()
})

it('donne à la page les articles et l’état des sources', async () => {
  await actualiserVeille(LE, { telecharger: reseau(), maintenant: a(8) })
  const veille = await lireVeille()
  expect(veille.articles).toHaveLength(4)
  expect(veille.sources).toHaveLength(3)
  expect(veille.resumes).toEqual([])
})
