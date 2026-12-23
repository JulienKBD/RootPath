import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { MODULES } from '../../src/contenu/modules'
import { expect, ligne, sansDebordement, test, xp } from './test'

const brut = (texte: string) => texte.replaceAll('`', '').replaceAll('\u00a0', ' ').trim()

/** Répond aux cinq questions, avec le nombre voulu de fautes. */
async function repondre(page: Page, code: string, fautes = 0) {
  await page.getByRole('button', { name: "C'est fait, passer au quiz" }).click()
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText(`${i + 1} sur 5`)).toBeVisible()
    const titre = brut(await page.locator('section h2').innerText())
    const question = MODULES[code]!.quiz.find((q) => brut(q.question) === titre)!
    const choix = i < fautes ? question.autres[0] : question.bonne
    const textes = (await page.locator('label.option').allInnerTexts()).map(brut)
    await page
      .locator('label.option input')
      .nth(textes.indexOf(brut(choix)))
      .check()
    await page.getByRole('button', { name: 'Valider' }).click()
    await expect(page.getByText(i < fautes ? 'Pas tout à fait.' : 'Juste.')).toBeVisible()
    await page
      .getByRole('button', { name: i < 4 ? 'Question suivante' : 'Voir le résultat' })
      .click()
  }
}

test('une révision réussie au quiz passe à l’étape suivante', async ({ page }) => {
  await page.goto('/')
  const revoir = page.getByRole('region', { name: /À revoir/ })
  await revoir
    .getByRole('group', { name: /^NET-3/ })
    .getByRole('link', { name: 'Passer le quiz' })
    .click()
  await expect(page.getByText('Ce quiz compte pour ta révision du jour.')).toBeVisible()
  await repondre(page, 'NET-3', 1)
  await expect(page.getByText('4 sur 5')).toBeVisible()
  await expect(page.getByText('NET-3 : prochaine révision mardi.')).toBeVisible()

  // Rejouer le même jour n'est plus qu'un entraînement.
  await page.getByRole('button', { name: 'Un autre quiz' }).click()
  await page.goto('/')
  await expect(revoir.getByRole('group', { name: /^NET-3/ })).toHaveCount(0)
})

test('la troisième révision réussie rapporte 30 XP', async ({ page }) => {
  await page.goto('/modules/LIN-1/quiz')
  await repondre(page, 'LIN-1')
  await expect(page.getByText("LIN-1 : tu sais l'expliquer. +30 XP")).toBeVisible()
  await page.getByRole('link', { name: 'Tableau de bord' }).last().click()
  await expect(xp(page)).toHaveText('600 XP')
})

test('un quiz raté ramène la révision à demain', async ({ page }) => {
  await page.goto('/modules/LIN-1/quiz')
  await repondre(page, 'LIN-1', 2)
  await expect(page.getByText('3 sur 5')).toBeVisible()
  await expect(page.getByText('LIN-1 : prochaine révision demain.')).toBeVisible()
})

test('hors révision, on s’entraîne puis on programme', async ({ page }) => {
  await page.goto('/modules/WIN-1/quiz')
  await expect(page.getByText(/C'est un entraînement/)).toBeVisible()
  await repondre(page, 'WIN-1')
  await page.getByRole('button', { name: 'Programmer les révisions' }).click()
  await expect(page.getByText('WIN-1 revient demain pour une première révision.')).toBeVisible()
})

test.describe('panne à l’enregistrement', () => {
  test.use({ erreursPermises: /status of 500|unexpected response/ })
  test('garde les réponses et permet de réessayer', async ({ page }) => {
    await page.goto('/modules/LIN-1/quiz')
    let panne = true
    await page.route('**/modules/LIN-1/quiz', (route) =>
      panne && route.request().method() === 'POST'
        ? route.fulfill({ status: 500 })
        : route.continue(),
    )
    await repondre(page, 'LIN-1')
    await expect(page.getByText(/rien n'a été enregistré/)).toBeVisible()
    panne = false
    await page.getByRole('button', { name: 'Enregistrer à nouveau' }).click()
    await expect(page.getByText(/tu sais l'expliquer/)).toBeVisible()
  })
})

test('la leçon s’ouvre depuis une tâche et depuis le parcours', async ({ page }) => {
  await page.goto('/')
  await ligne(page, 'DNS, DHCP et NAT').getByRole('link', { name: 'Lire la leçon' }).click()
  await expect(page).toHaveURL('/modules/NET-3')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('DNS, DHCP, NAT')

  await page.goto('/parcours?c=CRY-2')
  await page.getByRole('link', { name: 'Ouvrir la leçon' }).click()
  await expect(page).toHaveURL('/modules/CRY-2')

  // Pas encore de leçon : la fiche ne promet rien.
  await page.goto('/parcours?c=WEB-6')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ouvrir la leçon' })).toHaveCount(0)
})

test('copie les commandes telles quelles', async ({ context, page, baseURL }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL })
  await page.goto('/modules/LIN-2')
  await page.getByRole('button', { name: 'Copier ces commandes' }).nth(1).click()
  await expect(page.getByText('Copié.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'chmod 640 secret.conf',
  )
})

test.describe('adresses inconnues', () => {
  test.use({ erreursPermises: /status of 404/ })
  test('donnent une page introuvable', async ({ page }) => {
    for (const chemin of ['/modules/constructor', '/modules/WEB-6', '/modules/ZZZ/quiz']) {
      await page.goto(chemin)
      await expect(page.getByText("Cette page n'existe pas")).toBeVisible()
    }
  })
})

test.describe('téléphone', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true })
  test('toutes les leçons tiennent dans l’écran', async ({ page }) => {
    test.setTimeout(40_000)
    for (const code of Object.keys(MODULES)) {
      await page.goto(`/modules/${code}`)
      await sansDebordement(page)
    }
  })

  test('une question corrigée est accessible', async ({ page }) => {
    await page.goto('/modules/NET-2/quiz')
    await page.getByRole('button', { name: "C'est fait, passer au quiz" }).click()
    await page.locator('label.option input').first().check()
    await page.getByRole('button', { name: 'Valider' }).click()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id }) => id)).toEqual([])
    await sansDebordement(page)
  })
})
