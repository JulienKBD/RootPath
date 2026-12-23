import type { Page } from '@playwright/test'
import { ALERTE, RECHERCHE, rss } from './flux'
import { expect, ligne, sansDebordement, test, xp } from './test'

const titre = (page: Page, texte: string) =>
  page.getByRole('main').getByRole('listitem').filter({ hasText: texte })
const aLire = (page: Page) => page.getByRole('region', { name: 'À lire' })

/** Les liens mènent aux vrais sites : on les retient sans jamais y aller. */
test.beforeEach(async ({ context }) => {
  await context.route(/cert\.cyber\.gouv\.fr|cisa\.gov|portswigger\.net/, (route) =>
    route.fulfill({ body: 'article' }),
  )
})

test('trouve les nouveautés toute seule et ne garde que l’essentiel', async ({ page, flux }) => {
  await page.goto('/veille')
  await expect(aLire(page).getByRole('listitem')).toHaveCount(3)
  await expect(titre(page, ALERTE)).toContainText('Alerte')
  await expect(titre(page, ALERTE)).not.toContainText('(09 février 2027)')
  await expect(titre(page, 'CISA Adds One')).toContainText('CVE-2027-1234 Example Product')
  await expect(titre(page, RECHERCHE)).toContainText('5 février')
  await expect(page.getByText("Mis à jour à l'instant")).toBeVisible()
  await expect(page.getByText('tableur')).toHaveCount(0)
  await expect(page.getByText('automate')).toHaveCount(0)

  // Trois sources, une fois chacune : rouvrir une page ne les redemande pas.
  await page.goto('/')
  await page.goto('/veille')
  await expect(aLire(page).getByRole('listitem')).toHaveCount(3)
  expect(flux.demandes).toBe(3)

  await page.getByRole('link', { name: /^Tout/ }).click()
  await expect(titre(page, 'tableur')).toContainText('Avis')
})

test('ouvrir un titre le marque comme lu, et on peut revenir en arrière', async ({
  context,
  page,
}) => {
  await page.goto('/veille')
  const attente = context.waitForEvent('page')
  await page.getByRole('link', { name: new RegExp(`^${ALERTE}`) }).click()
  const onglet = await attente
  expect(onglet.url()).toBe('https://www.cert.cyber.gouv.fr/alerte/ALE-1/')
  await onglet.close()

  await expect(aLire(page).getByRole('listitem')).toHaveCount(2)
  const lus = page.getByRole('region', { name: 'Lus aujourd’hui' })
  await lus.getByRole('button', { name: `Remettre à lire : ${ALERTE}` }).click()
  await expect(aLire(page).getByRole('listitem')).toHaveCount(3)
  await expect(lus).toHaveCount(0)

  await page.getByRole('button', { name: 'Tout marquer comme lu' }).click()
  await expect(page.getByText('Rien à lire.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Rien à lire.')).toBeVisible()
})

test('replie les titres au-delà des huit premiers', async ({ page, flux }) => {
  flux.contenu.certfr = rss(
    'certfr',
    Array.from({ length: 10 }, (_, i) => ({
      titre: `Alerte numéro ${i}`,
      chemin: `/alerte/${i}/`,
      le: '2027-02-09',
    })),
  )
  await page.goto('/veille')
  await expect(page.getByText('Voir les 4 autres')).toBeVisible()
  await expect(aLire(page).getByRole('listitem').filter({ visible: true })).toHaveCount(8)
  await page.getByText('Voir les 4 autres').click()
  await expect(aLire(page).getByRole('listitem').filter({ visible: true })).toHaveCount(12)
  await page.getByRole('button', { name: 'Tout marquer comme lu' }).click()
  await expect(page.getByText('Rien à lire.')).toBeVisible()
})

test('le tableau de bord montre les trois derniers titres', async ({ page }) => {
  await page.goto('/')
  const veille = page.getByRole('region', { name: 'Veille' })
  await expect(veille.getByRole('listitem')).toHaveCount(3)
  await expect(veille.getByRole('listitem').first()).toContainText(`CERT-FR`)
  await veille.getByRole('link', { name: 'Tout voir' }).click()
  await expect(page).toHaveURL('/veille')
})

test('une recherche lente ne retarde pas une case cochée', async ({ page, flux }) => {
  flux.lenteur = 6_000
  await page.goto('/')
  await expect(page.getByText('Recherche des nouveautés…')).toBeVisible()
  // `performance` et non `Date` : l'heure d'une machine virtuelle peut sauter de plusieurs secondes.
  const depart = performance.now()
  await ligne(page, 'des identifiants en clair').getByLabel(/^Fait/).check()
  await expect(xp(page)).toHaveText('580 XP')
  expect(performance.now() - depart).toBeLessThan(3_000)
  await expect(page.getByText('Recherche des nouveautés…')).toBeVisible()
})

test('une source en panne est signalée, les autres marchent', async ({
  page,
  flux,
  unAutreJour,
}) => {
  flux.contenu.cisa = null
  await page.goto('/veille')
  await expect(aLire(page).getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText(/^CISA ne répond pas/)).toBeVisible()

  flux.contenu.cisa = rss('cisa', [
    { titre: 'Back online', chemin: '/news-events/alerts/2', le: '2027-02-10' },
  ])
  const plusTard = await unAutreJour('2027-02-10T05:00:00Z')
  await page.goto(`${plusTard.adresse}/veille`)
  await expect(titre(page, 'Back online')).toBeVisible()
  await expect(page.getByText(/ne répond pas/)).toHaveCount(0)
})

test('si aucune source ne répond, le site le dit sans promettre de titres', async ({
  page,
  flux,
}) => {
  flux.contenu.certfr = null
  flux.contenu.cisa = null
  flux.contenu.portswigger = null
  await page.goto('/veille')
  await expect(page.getByText(/ne répond pas/)).toHaveCount(3)
  await expect(page.getByText('Pas encore mis à jour')).toBeVisible()
  const rien = page.getByText(/^Rien à afficher pour l’instant/)
  await expect(rien).toBeVisible()
  await page.getByRole('link', { name: /^Tout/ }).click()
  await expect(page).toHaveURL('/veille?vue=tout')
  await expect(rien).toBeVisible()

  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Veille' })).toContainText(
    'Aucune source ne répond pour l’instant.',
  )
})

test('une alerte mise à jour revient à lire', async ({ page, flux, unAutreJour }) => {
  await page.goto('/veille')
  await page.getByRole('button', { name: 'Tout marquer comme lu' }).click()
  await expect(page.getByText('Rien à lire.')).toBeVisible()

  flux.contenu.certfr = rss('certfr', [
    {
      titre: `[MàJ] ${ALERTE} (09 février 2027)`,
      chemin: '/alerte/ALE-1/',
      le: '2027-02-09',
      resume: '**[Mise à jour du 12 février 2027]** Un correctif est disponible.',
    },
  ])
  const vendredi = await unAutreJour('2027-02-12T04:00:00Z')
  await page.goto(`${vendredi.adresse}/veille`)
  await expect(aLire(page).getByRole('listitem')).toHaveCount(1)
  await expect(titre(page, ALERTE)).toContainText('mise à jour le 12 février')
  await expect(titre(page, ALERTE)).toContainText('Un correctif est disponible.')
})

test('un flux piégé reste du texte', async ({ page, flux }) => {
  flux.contenu.certfr = rss('certfr', [
    { titre: '<img src=x onerror=alert(1)> Titre', chemin: '/alerte/1/', le: '2027-02-09' },
  ])
  flux.contenu.portswigger = rss('portswigger', [
    { titre: 'Lien piégé', chemin: '@exemple.com/', le: '2027-02-09' },
  ])
  await page.goto('/veille')
  await expect(
    page.getByRole('link', { name: /^<img src=x onerror=alert\(1\)> Titre/ }),
  ).toBeVisible()
  await expect(page.locator('main img')).toHaveCount(0)
  await expect(page.getByText('Lien piégé')).toHaveCount(0)
})

test.describe('résumé', () => {
  const LIGNES = {
    Quoi: 'CVE-2027-1, dans un VPN.',
    Comment: 'Une requête sans mot de passe est acceptée.',
    Impact: 'Accès au réseau interne.',
    Qui: 'Toutes les versions avant la 9.2.',
    'Que faire': 'Mettre à jour, puis relire les journaux.',
  }

  test('s’écrit depuis un titre, coche la veille et se relit', async ({ page }) => {
    await page.goto('/veille')
    await titre(page, ALERTE)
      .getByRole('link', { name: /^Résumer/ })
      .click()
    await expect(page).toHaveURL(/\/veille\/resumer\?article=\d+$/)
    await expect(page.getByLabel('Titre')).toHaveValue(ALERTE)
    for (const [nom, texte] of Object.entries(LIGNES).slice(0, 4))
      await page.getByLabel(nom, { exact: true }).fill(texte)
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page.getByText('Complète cette ligne.')).toBeVisible()
    await expect(page.getByLabel('Que faire')).toBeFocused()

    // Un rechargement ne perd rien : le brouillon est dans le navigateur.
    await page.reload()
    await expect(page.getByLabel('Quoi', { exact: true })).toHaveValue(LIGNES.Quoi)
    await page.getByLabel('Que faire').fill(LIGNES['Que faire'])
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(
      page.getByText('Résumé enregistré, veille de la semaine faite : +10 XP'),
    ).toBeVisible()
    await expect(page).toHaveURL('/veille?vue=resumes')
    for (const texte of Object.values(LIGNES)) await expect(page.getByText(texte)).toBeVisible()

    await page.goto('/')
    await expect(xp(page)).toHaveText('580 XP')
    await expect(page.getByRole('region', { name: 'Veille' })).toContainText(
      'Résumé de la semaine écrit',
    )
    await page.goto('/veille')
    await expect(aLire(page).getByRole('listitem')).toHaveCount(2)
  })

  test('se corrige, puis se supprime en deux temps', async ({ page }) => {
    await page.goto('/veille/resumer')
    await page.getByLabel('Titre').fill('Trouvé ailleurs')
    for (const [nom, texte] of Object.entries(LIGNES))
      await page.getByLabel(nom, { exact: true }).fill(texte)
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page).toHaveURL('/veille?vue=resumes')

    await page.getByRole('link', { name: 'Corriger : Trouvé ailleurs' }).click()
    await expect(page.getByLabel('Impact')).toHaveValue(LIGNES.Impact)
    await page.getByLabel('Impact').fill('Bien pire que prévu.')
    await page.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page.getByText('Bien pire que prévu.')).toBeVisible()

    await page.getByRole('link', { name: 'Corriger : Trouvé ailleurs' }).click()
    await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
    await page.getByRole('button', { name: 'Supprimer pour de bon' }).click()
    await expect(page.getByText('Aucun résumé pour l’instant.')).toBeVisible()
  })

  test('une adresse périmée donne une page vide, pas une erreur', async ({ page }) => {
    for (const reste of ['?article=99999', '?resume=99999', '?article=abc']) {
      await page.goto(`/veille/resumer${reste}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByLabel('Titre')).toHaveValue('')
    }
  })
})

test('la tâche de veille mène à la page', async ({ page }) => {
  await page.goto('/')
  await ligne(page, 'Résumer une vulnérabilité récente')
    .getByRole('link', { name: 'Ouvrir la veille' })
    .click()
  await expect(page).toHaveURL('/veille')
})

test.describe('sans session', () => {
  test.use({ connecte: false })
  test('la recherche est fermée aux inconnus', async ({ request, flux }) => {
    const reponse = await request.post('/api/veille', { maxRedirects: 0 })
    expect(reponse.status()).toBe(307)
    expect(flux.demandes).toBe(0)
  })
})

test.describe('petit téléphone', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true })
  test('tient dans l’écran, titres à rallonge compris', async ({ page, flux }) => {
    flux.contenu.certfr = rss('certfr', [
      { titre: 'x'.repeat(190), chemin: '/alerte/1/', le: '2027-02-09', resume: 'y'.repeat(230) },
    ])
    await page.goto('/veille')
    await expect(aLire(page).getByRole('listitem')).toHaveCount(3)
    await sansDebordement(page)
    await page.goto('/')
    await sansDebordement(page)
    await titreLong(page)
  })
})

async function titreLong(page: Page) {
  await page.goto('/veille')
  await titre(page, 'xxx')
    .getByRole('link', { name: /^Résumer/ })
    .click()
  await expect(page.getByLabel('Quoi', { exact: true })).toBeVisible()
  await sansDebordement(page)
}
