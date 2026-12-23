import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, sansDebordement, test } from './test'

const PAGES = [
  '/',
  '/parcours',
  '/parcours?c=NET-3',
  '/parcours?c=NET-1',
  '/taches',
  '/taches?semaine=22',
  '/progression',
  '/veille',
  '/veille?vue=tout',
  '/veille?vue=resumes',
  '/veille/resumer',
  '/badges',
  '/modules/NET-1',
  '/modules/LIN-2',
  '/modules/SCR-2/quiz',
]

async function verifier(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  const resume = violations.map(
    ({ id, nodes }) => `${id} : ${nodes.map((n) => n.target).join(', ')}`,
  )
  expect(resume, page.url()).toEqual([])
}

for (const theme of ['sombre', 'clair'])
  for (const [nom, largeur] of [
    ['ordinateur', 1280],
    ['téléphone', 360],
  ] as const)
    test.describe(`${nom}, thème ${theme}`, () => {
      test.use({ viewport: { width: largeur, height: 800 } })
      test('chaque page est accessible et tient dans l’écran', async ({
        context,
        page,
        baseURL,
      }) => {
        test.setTimeout(60_000)
        await context.addCookies([{ name: 'theme', value: theme, url: baseURL! }])
        for (const chemin of PAGES) {
          await page.goto(chemin)
          await expect(page.getByRole('heading', { level: 1 })).toBeAttached()
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
          await sansDebordement(page)
          await verifier(page)
        }
      })
    })

test('le formulaire d’une tâche est accessible', async ({ page }) => {
  await page.goto('/taches')
  await page
    .getByRole('button', { name: /^Modifier/ })
    .first()
    .click()
  await verifier(page)
})

test.describe('connexion', () => {
  test.use({ connecte: false })
  test('est accessible', async ({ page }) => {
    await page.goto('/connexion')
    await verifier(page)
  })
})

test.describe('téléphone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('se parcourt au pouce et retient le thème', async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('navigation', { name: 'Pages' })
    await menu.getByRole('link', { name: 'Tâches' }).tap()
    await expect(page).toHaveURL('/taches')
    await menu.getByRole('link', { name: 'Parcours' }).tap()
    await expect(page).toHaveURL('/parcours')

    await menu.getByRole('button', { name: 'Plus' }).tap()
    await page.getByRole('link', { name: 'Badges et certifs' }).tap()
    await expect(page).toHaveURL('/badges')
    await expect(page.getByRole('button', { name: 'Passer en clair' })).toBeHidden()
    await menu.getByRole('button', { name: 'Plus' }).tap()
    await page.getByRole('button', { name: 'Passer en clair' }).tap()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'clair')
  })

  test('montre la journée avant tout le reste', async ({ page, unAutreJour }) => {
    const { adresse } = await unAutreJour('2027-02-11T04:00:00Z')
    await page.goto(adresse)
    await expect(page.getByText(/Aujourd'hui : 1 h 30 au programme/)).toBeInViewport()
    await expect(page.getByRole('heading', { name: /À revoir/ })).toBeInViewport()
  })
})
