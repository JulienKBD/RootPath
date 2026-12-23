import { expect, ligne, prete, test, xp } from './test'
import { cookieDeSession, MOT_DE_PASSE } from './serveur'

test.describe('sans session', () => {
  test.use({ connecte: false })

  test('ramène à la page demandée après la connexion', async ({ page }) => {
    await page.goto('/taches?semaine=7')
    await expect(page).toHaveURL(/\/connexion\?retour=/)
    await page.getByLabel('Mot de passe').fill(MOT_DE_PASSE)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL('/taches?semaine=7')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Choisir le bon chiffrement',
    )
  })

  test('bloque le sixième essai, même avec le bon mot de passe', async ({ page }) => {
    await page.goto('/connexion')
    const essayer = async (texte: string) => {
      await page.getByLabel('Mot de passe').fill(texte)
      await page.getByRole('button', { name: 'Se connecter' }).click()
      await expect(page.getByRole('button', { name: 'Se connecter' })).toBeEnabled()
    }
    for (let i = 0; i < 5; i++) {
      await essayer(`mauvais ${i}`)
      await expect(page.getByText('Mot de passe incorrect.')).toBeVisible()
    }
    await essayer(MOT_DE_PASSE)
    await expect(page.getByText(/Trop d'essais. Réessaie dans 1[45] min./)).toBeVisible()
  })

  test("n'accepte pas d'être renvoyé vers un autre site", async ({ page }) => {
    await page.goto('/connexion?retour=//exemple.com')
    await page.getByLabel('Mot de passe').fill(MOT_DE_PASSE)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page).toHaveURL('/')
  })

  test('ferme les pages et les données', async ({ request }) => {
    for (const chemin of [
      '/',
      '/parcours',
      '/taches',
      '/journal',
      '/journal/ecrire',
      '/api/export',
    ]) {
      const reponse = await request.get(chemin, { maxRedirects: 0 })
      expect(reponse.status(), chemin).toBe(307)
      expect(reponse.headers().location, chemin).toContain('/connexion')
    }
  })

  test('laisse le téléphone lire de quoi installer l’application', async ({ request }) => {
    const manifeste = await request.get('/manifest.webmanifest')
    expect(manifeste.status()).toBe(200)
    const { name, display, icons } = await manifeste.json()
    expect({ name, display }).toEqual({ name: 'rootpath', display: 'standalone' })
    for (const { src, type } of icons) {
      const icone = await request.get(src, { maxRedirects: 0 })
      expect(icone.status(), src).toBe(200)
      expect(icone.headers()['content-type']).toBe(type)
    }
  })
})

test.describe('réglage oublié', () => {
  test.use({ connecte: false, reglages: { AUTH_SECRET: '', MOT_DE_PASSE_HACHE: '' } })
  test('dit quoi faire au lieu de refuser le bon mot de passe', async ({ page }) => {
    await page.goto('/connexion')
    await expect(page.getByText(/MOT_DE_PASSE_HACHE et AUTH_SECRET/)).toBeVisible()
    await expect(page.getByLabel('Mot de passe')).toHaveCount(0)
  })
})

test('envoie une politique de contenu stricte et des en-têtes de sécurité', async ({ request }) => {
  const entetes = (await request.get('/connexion', { maxRedirects: 0 })).headers()
  const csp = entetes['content-security-policy'] ?? ''
  expect(entetes['x-frame-options']).toBe('DENY')
  expect(entetes['x-content-type-options']).toBe('nosniff')
  expect(entetes['referrer-policy']).toBe('same-origin')
  expect(entetes['x-powered-by']).toBeUndefined()

  const page = await request.get('/')
  const politique = page.headers()['content-security-policy']!
  expect(politique).toMatch(/script-src 'self' 'nonce-[\w-]+' 'strict-dynamic'/)
  expect(politique).not.toMatch(/unsafe-(inline|eval)/)
  expect(csp).not.toMatch(/unsafe-(inline|eval)/)
})

test.describe('avant que la page réponde', () => {
  // Sans JavaScript : c'est ce que fait le navigateur tant que la page charge, sur un réseau lent.
  test.use({ javaScriptEnabled: false })
  test('un texte privé ne part pas dans l’adresse', async ({ page }) => {
    for (const [chemin, champ] of [
      ['/journal/ecrire', 'Sur quoi'],
      ['/veille/resumer', 'Titre'],
    ] as const) {
      await page.goto(chemin)
      await page.getByLabel(champ).fill('Un texte privé')
      await page.keyboard.press('Enter')
      await expect(page.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
      await expect(page).toHaveURL(chemin)
      await expect(page.getByLabel(champ)).toHaveValue('Un texte privé')
    }
  })
})

test('refuse une session ouverte avec un ancien mot de passe', async ({ context, page }) => {
  await context.addCookies([await cookieDeSession('scrypt:un-ancien-mot-de-passe')])
  await page.goto('/')
  await expect(page).toHaveURL('/connexion')
})

test('refuse une action rejouée sans session', async ({ page, playwright, serveur }) => {
  await page.goto('/')
  const envoi = page.waitForRequest((requete) => 'next-action' in requete.headers())
  await ligne(page, 'des identifiants en clair').getByLabel(/^Fait/).check()
  const requete = await envoi
  await expect(xp(page)).toHaveText('580 XP')
  await ligne(page, 'des identifiants en clair').getByLabel(/^Fait/).uncheck()
  await expect(xp(page)).toHaveText('570 XP')

  const { cookie: _cookie, ...entetes } = await requete.allHeaders()
  const intrus = await playwright.request.newContext({ baseURL: serveur.adresse })
  const reponse = await intrus.post('/', {
    headers: Object.fromEntries(Object.entries(entetes).filter(([cle]) => !cle.startsWith(':'))),
    data: requete.postDataBuffer()!,
    maxRedirects: 0,
  })
  expect(reponse.headers()['x-action-redirect']).toContain('/connexion')
  await intrus.dispose()

  await page.reload()
  await expect(xp(page)).toHaveText('570 XP')
})

test('renvoie à la connexion quand la session a expiré pendant qu’on coche', async ({
  context,
  page,
}) => {
  // Réseau au repos : une réponse encore en route remettrait le cookie.
  await page.goto('/', { waitUntil: 'networkidle' })
  await context.clearCookies({ name: 'authjs.session-token' })
  await ligne(page, 'des identifiants en clair').getByLabel(/^Fait/).check()
  await expect(page).toHaveURL('/connexion')
})

test('une copie du cookie ne vaut plus rien après la déconnexion', async ({ context, page }) => {
  await page.goto('/')
  await prete(page)
  const copie = (await context.cookies()).find(({ name }) => name === 'authjs.session-token')!
  await page.getByRole('button', { name: 'Se déconnecter' }).click()
  await expect(page).toHaveURL('/connexion')

  // Volée avant, ou remise par une réponse partie avant la déconnexion et arrivée après.
  await context.addCookies([copie])
  for (const chemin of ['/', '/parcours', '/taches']) {
    await page.goto(chemin)
    await expect(page).toHaveURL(/\/connexion/)
    await expect(page.getByLabel('Mot de passe')).toBeVisible()
  }
  const reponse = await page.request.get('/api/export', { maxRedirects: 0 })
  expect(reponse.status()).toBe(307)
})

test('une session ouverte ne revoit pas la page de connexion', async ({ page }) => {
  await page.goto('/connexion?retour=/taches')
  await expect(page).toHaveURL('/taches')
})

test('se déconnecte', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Se déconnecter' }).click()
  await expect(page).toHaveURL('/connexion')
  await page.goto('/parcours')
  await expect(page).toHaveURL(/\/connexion/)
})
