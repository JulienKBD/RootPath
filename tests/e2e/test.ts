import { copyFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test as base, expect, type Page } from '@playwright/test'
import { MODELES } from './avant'
import { ouvrirFlux, type FauxFlux } from './flux'
import { cookieDeSession, lancer, type Serveur } from './serveur'

export type Options = {
  /** L'heure du serveur. Par défaut, le mercredi 10 février 2027 à midi, à Taipei. */
  horloge: string
  /** « demo » : cinq semaines de travail derrière soi. « neuve » : le premier jour. */
  donnees: 'demo' | 'neuve'
  connecte: boolean
  /** Erreurs de console attendues, quand le test provoque une panne. */
  erreursPermises: RegExp | null
  /** Variables d'environnement à changer pour ce test. */
  reglages: Record<string, string>
}

type Outils = {
  /** Les flux de veille servis au site : aucun test ne touche les vrais. */
  flux: FauxFlux
  fichier: string
  serveur: Serveur
  /** Le même site un autre jour, sur la même base. */
  unAutreJour: (horloge: string) => Promise<Serveur>
}

export const test = base.extend<Options & Outils>({
  horloge: ['2027-02-10T04:00:00Z', { option: true }],
  donnees: ['demo', { option: true }],
  connecte: [true, { option: true }],
  erreursPermises: [null, { option: true }],
  reglages: [{}, { option: true }],

  fichier: async ({ donnees }, utiliser) => {
    const dossier = mkdtempSync(join(tmpdir(), 'rootpath-e2e-'))
    const fichier = join(dossier, 'base.db')
    copyFileSync(join(MODELES, `${donnees}.db`), fichier)
    await utiliser(fichier)
    rmSync(dossier, { recursive: true, force: true })
  },

  flux: async ({}, utiliser, info) => {
    const flux = await ouvrirFlux(4500 + info.parallelIndex)
    await utiliser(flux)
    await flux.fermer()
  },

  serveur: async ({ fichier, horloge, reglages, flux }, utiliser, info) => {
    const serveur = await lancer(fichier, 4100 + info.parallelIndex, horloge, {
      ROOTPATH_FLUX: flux.adresse,
      ...reglages,
    })
    await utiliser(serveur)
    await serveur.arreter()
  },

  unAutreJour: async ({ fichier, page, flux }, utiliser, info) => {
    const ouverts: Serveur[] = []
    await utiliser(async (horloge) => {
      const port = 4200 + info.parallelIndex * 10 + ouverts.length
      const serveur = await lancer(fichier, port, horloge, { ROOTPATH_FLUX: flux.adresse })
      ouverts.push(serveur)
      return serveur
    })
    // Quitter le site avant de l'éteindre : sinon ses dernières requêtes passeraient pour des erreurs.
    await page.goto('about:blank')
    await Promise.all(ouverts.map((serveur) => serveur.arreter()))
  },

  baseURL: async ({ serveur }, utiliser) => utiliser(serveur.adresse),

  context: async ({ context, connecte }, utiliser) => {
    if (connecte) await context.addCookies([await cookieDeSession()])
    await utiliser(context)
  },

  // Une erreur dans la console, ou un blocage par la politique de contenu, fait échouer le test.
  page: async ({ page, erreursPermises }, utiliser) => {
    const erreurs: string[] = []
    page.on('pageerror', (erreur) => erreurs.push(erreur.message))
    page.on('console', (message) => {
      if (message.type() === 'error' && !/ERR_INTERNET_DISCONNECTED/.test(message.text()))
        erreurs.push(message.text())
    })
    await utiliser(page)
    expect(erreurs.filter((erreur) => !erreursPermises?.test(erreur))).toEqual([])
  },
})

export { expect }

/** La carte d'une tâche, retrouvée par son titre. */
export const ligne = (page: Page, titre: string) =>
  page.getByRole('main').getByRole('listitem').filter({ hasText: titre }).last()

/** Attend que la page réponde aux clics : c'est elle qui enregistre le fuseau de l'appareil. */
export const prete = (page: Page) =>
  expect
    .poll(async () => (await page.context().cookies()).some(({ name }) => name === 'fuseau'))
    .toBe(true)

/** Le total affiché en haut du tableau de bord. */
export const xp = (page: Page) => page.getByText(/^\d+ XP$/)

export async function sansDebordement(page: Page) {
  const depasse = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(depasse, `débordement sur ${page.url()}`).toBe(0)
}
