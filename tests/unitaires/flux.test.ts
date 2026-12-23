import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FLUX, type SourceId } from '@/contenu/flux'
import { lireFlux } from '@/regles/flux'

const source = (id: SourceId) => FLUX.find((flux) => flux.id === id)!
const reel = (id: SourceId) =>
  lireFlux(source(id), readFileSync(`tests/flux/${id}.xml`, 'utf8'), '2026-12-24')
const rss = (...articles: string[]) =>
  `<?xml version="1.0"?><rss><channel>${articles.join('')}</channel></rss>`
const article = (champs: Record<string, string> = {}) => {
  const defaut = {
    title: 'Un titre',
    link: 'https://www.cert.cyber.gouv.fr/alerte/CERTFR-2026-ALE-001/',
    description: 'Un résumé.',
    pubDate: 'Mon, 21 Dec 2026 00:00:00 +0000',
  }
  const tous = { ...defaut, ...champs }
  return `<item>${Object.entries(tous)
    .map(([nom, valeur]) => `<${nom}>${valeur}</${nom}>`)
    .join('')}</item>`
}
const lire = (champs: Record<string, string>, le = '2026-12-24') =>
  lireFlux(source('certfr'), rss(article(champs)), le)[0]

describe('extraits réels du 24 décembre 2026', () => {
  it('CERT-FR : genres, titres sans date, mises à jour repérées', () => {
    const articles = reel('certfr')
    expect(articles.map(({ genre, publieLe, majLe }) => [genre, publieLe, majLe])).toEqual([
      ['alerte', '2026-12-09', expect.stringMatching(/^2026-12-/)],
      ['actualite', '2026-12-17', null],
      ['alerte', '2026-12-18', null],
      ['menace', '2026-12-21', null],
      ['avis', '2026-12-22', null],
      ['alerte', '2026-12-02', '2026-12-21'],
    ])
    expect(articles[2]!.titre).toBe('Vulnérabilité dans Sonicwall Secure Mobile Access 1000')
    expect(articles[0]!.titre).toBe('Multiples vulnérabilités dans Microsoft .NET et Windows IIS')
    expect(articles[5]!.resume).toMatch(/^Le 17 décembre 2026, Mitel a mis à jour/)
    for (const { titre, resume } of articles) {
      expect(titre + resume).not.toMatch(/\*\*|\\\[|&\w+;|<\w/)
      expect(resume.length).toBeLessThanOrEqual(241)
      expect(resume).toMatch(/[.…!?]$/)
    }
  })

  it('CISA : liste les failles exploitées et ignore le matériel industriel', () => {
    const articles = reel('cisa')
    expect(articles.map((a) => a.genre)).toEqual(['exploitee', 'exploitee'])
    expect(articles[0]).toMatchObject({
      titre: 'CISA Adds Two Known Exploited Vulnerabilities to Catalog',
      publieLe: '2026-12-22',
      resume:
        'CVE-2026-138442 ServiceNow AI Platform Unsafe Reflection Vulnerability ; CVE-2026-145459 Apple iOS and iPadOS SQL Injection Vulnerability.',
    })
    expect(articles[1]!.resume).toMatch(/^CVE-.* ; CVE-.* ; CVE-.* ; et 7 autres\.$/)
  })

  it('PortSwigger : lit les CDATA et laisse les articles trop anciens', () => {
    const articles = reel('portswigger')
    expect(articles.map((a) => [a.titre, a.genre, a.publieLe])).toEqual([
      ['XSS golfing with AI', 'recherche', '2026-12-22'],
      ['What damage can you do with response header injection?', 'recherche', '2026-12-17'],
    ])
    expect(articles[0]!.resume).toMatch(/^In this post, I'll show you .*…$/)
  })
})

describe('contenu étranger', () => {
  it('garde le balisage comme du texte dans un titre, et le retire d’un résumé', () => {
    const lu = lire({
      title: '<![CDATA[Bypassing <iframe> sandbox &amp; more]]>',
      description:
        '&lt;p&gt;Un &lt;b&gt;texte&lt;/b&gt;&amp;nbsp;simple.&lt;/p&gt;&lt;script&gt;alert(1)&lt;/script&gt;',
    })
    expect(lu!.titre).toBe('Bypassing <iframe> sandbox & more')
    expect(lu!.resume).toBe('Un texte simple.')
  })

  it('refuse tout lien hors des sites de la source, ou qui n’est pas en https', () => {
    for (const link of [
      'https://exemple.com/alerte/1',
      'http://www.cert.cyber.gouv.fr/alerte/1',
      'https://www.cert.cyber.gouv.fr.exemple.com/alerte/1',
      'https://www.cert.cyber.gouv.fr@exemple.com/alerte/1',
      'https://moi:secret@www.cert.cyber.gouv.fr/alerte/1',
      'javascript:alert(1)',
      '/alerte/1',
      '',
    ])
      expect(lire({ link }), link).toBeUndefined()
  })

  it('retire les caractères de contrôle et ceux qui inversent le sens du texte', () => {
    expect(lire({ title: 'Un\u202Epiège\u0007 caché\u200B' })!.titre).toBe('Unpiège caché')
    expect(lire({ title: 'Nul &#0; &#x202E; et &#233;' })!.titre).toBe('Nul et é')
    expect(lire({ title: 'Hors &#99999999999; norme' })!.titre).toBe('Hors norme')
  })

  it('ignore un article sans titre, et borne titres, résumés et nombre d’articles', () => {
    expect(lire({ title: '  ' })).toBeUndefined()
    const long = lire({ title: 'mot '.repeat(200), description: 'mot '.repeat(500) })!
    expect(long.titre.length).toBeLessThanOrEqual(201)
    expect(long.resume.length).toBeLessThanOrEqual(241)
    const beaucoup = Array.from({ length: 500 }, (_, i) =>
      article({ link: `https://www.cert.cyber.gouv.fr/avis/${i}` }),
    )
    expect(lireFlux(source('certfr'), rss(...beaucoup), '2026-12-24')).toHaveLength(60)
  })

  it('ne résout aucune entité déclarée par le flux', () => {
    const piege = `<!DOCTYPE rss [<!ENTITY a SYSTEM "file:///etc/passwd">]>${rss(article({ title: 'Lu &a; fin' }))}`
    expect(lireFlux(source('certfr'), piege, '2026-12-24')[0]!.titre).toBe('Lu &a; fin')
  })

  it('reste rapide sur un flux fabriqué pour l’étouffer', () => {
    const depart = performance.now()
    for (const morceau of ['<![CDATA[', '<item>', '<item><title', '&lt;', '<item><title>&#'])
      lireFlux(source('certfr'), `<rss>${morceau.repeat(200_000)}`, '2026-12-24')
    expect(performance.now() - depart).toBeLessThan(2_000)
  })

  it('signale une page qui n’est pas un flux', () => {
    for (const page of ['', '<!DOCTYPE html><html><title>Just a moment...</title></html>'])
      expect(() => lireFlux(source('certfr'), page, '2026-12-24')).toThrow('flux')
    expect(lireFlux(source('certfr'), rss(), '2026-12-24')).toEqual([])
  })
})

describe('dates', () => {
  it('garde 30 jours et ramène une date future à aujourd’hui', () => {
    expect(lire({ pubDate: 'Tue, 24 Nov 2026 00:00:00 +0000' })!.publieLe).toBe('2026-11-24')
    expect(lire({ pubDate: 'Mon, 23 Nov 2026 00:00:00 +0000' })).toBeUndefined()
    expect(lire({ pubDate: 'Sat, 01 Jan 2050 00:00:00 +0000' })!.publieLe).toBe('2026-12-24')
    expect(lire({ pubDate: 'pas une date' })!.publieLe).toBe('2026-12-24')
  })

  it('garde une vieille alerte si sa mise à jour est récente', () => {
    const lu = lire({
      pubDate: 'Wed, 02 Sep 2026 00:00:00 +0000',
      description: '**[Mise à jour du 1er décembre 2026]** Un correctif existe.',
    })
    expect(lu).toMatchObject({
      publieLe: '2026-09-02',
      majLe: '2026-12-01',
      resume: 'Un correctif existe.',
    })
  })

  it('change de marque quand le texte change, pas quand seul le balisage change', () => {
    const marque = (description: string) => lire({ description })!.marque
    expect(marque('&lt;p class="a"&gt;Texte&lt;/p&gt;')).toBe(
      marque('&lt;p class="b"&gt;Texte&lt;/p&gt;'),
    )
    expect(marque('Texte')).not.toBe(marque('Texte corrigé'))
  })
})
