import { describe, expect, it } from 'vitest'
import { adresseDe, cheminInterne } from '@/acces/requete'
import { empreinteCourte, hacher, verifier } from '@/acces/mot-de-passe'

describe('mot de passe', () => {
  it('reconnaît le bon et refuse les autres', async () => {
    const empreinte = await hacher('cheval agrafe pile correcte')
    expect(await verifier('cheval agrafe pile correcte', empreinte)).toBe(true)
    expect(await verifier('cheval agrafe pile correct', empreinte)).toBe(false)
    expect(await verifier('', empreinte)).toBe(false)
  })

  it('ne donne jamais deux fois la même empreinte, ni le mot de passe', async () => {
    const [une, deux] = await Promise.all([hacher('secret'), hacher('secret')])
    expect(une).not.toBe(deux)
    expect(une).not.toContain('secret')
  })

  it("évite le caractère $, que Next remplacerait dans un fichier d'environnement", async () => {
    expect(await hacher('secret')).toMatch(/^scrypt:131072:8:1:[\w-]+:[\w-]+$/)
  })

  it('refuse sans planter une empreinte absente ou abîmée', async () => {
    for (const empreinte of [
      undefined,
      '',
      'scrypt',
      'scrypt:131072:8:1::',
      'scrypt:a:b:c:d:e',
      'md5:x',
    ])
      expect(await verifier('secret', empreinte)).toBe(false)
  })

  it('refuse un mot de passe démesuré sans le calculer', async () => {
    const empreinte = await hacher('a'.repeat(300))
    expect(await verifier('a'.repeat(300), empreinte)).toBe(false)
  })

  it('change de marque de session quand le mot de passe change', () => {
    expect(empreinteCourte('scrypt:1')).toBe(empreinteCourte('scrypt:1'))
    expect(empreinteCourte('scrypt:1')).not.toBe(empreinteCourte('scrypt:2'))
  })
})

describe('cheminInterne', () => {
  it('garde les pages du site', () => {
    expect(cheminInterne('/taches?semaine=6')).toBe('/taches?semaine=6')
  })

  it('refuse de renvoyer vers un autre site après la connexion', () => {
    for (const piege of [
      'https://exemple.com',
      '//exemple.com',
      '/\\exemple.com',
      '/\t/exemple.com',
      'javascript:alert(1)',
      '/connexion?retour=/connexion',
      '',
      null,
      undefined,
    ])
      expect(cheminInterne(piege), String(piege)).toBe('/')
  })
})

describe('adresseDe', () => {
  const lire = (entetes: Record<string, string>) => adresseDe(new Headers(entetes))

  it("lit l'adresse donnée par l'hébergeur", () => {
    expect(lire({ 'x-real-ip': '203.0.113.7' })).toBe('203.0.113.7')
    expect(lire({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' })).toBe('203.0.113.7')
    expect(lire({})).toBe('inconnue')
  })

  it("regroupe un réseau IPv6 : un seul abonné en a des milliards d'adresses", () => {
    expect(lire({ 'x-real-ip': '2001:db8:1:2:aaaa::1' })).toBe('2001:db8:1:2')
    expect(lire({ 'x-real-ip': '2001:db8:1:2:bbbb::9' })).toBe('2001:db8:1:2')
    expect(lire({ 'x-real-ip': '2001:db8::1' })).toBe('2001:db8:0:0')
    expect(lire({ 'x-real-ip': '::ffff:203.0.113.7' })).toBe('203.0.113.7')
  })
})
