import type { Locator } from '@playwright/test'
import { expect, ligne, prete, test } from './test'

/** Visible pour de vrai : rien ne le recouvre. */
async function auPremierPlan(element: Locator) {
  await expect(element).toBeVisible()
  const dessus = await element.evaluate((noeud) => {
    const { left, top, width, height } = noeud.getBoundingClientRect()
    return noeud.contains(document.elementFromPoint(left + width / 2, top + height / 2))
  })
  expect(dessus, 'un autre élément le recouvre').toBe(true)
}

for (const [nom, viewport] of [
  ['ordinateur', { width: 1280, height: 900 }],
  ['téléphone', { width: 390, height: 844 }],
] as const)
  test.describe(nom, () => {
    test.use({ viewport })
    test('les messages passent devant une fiche ouverte, puis restent après elle', async ({
      page,
    }) => {
      await page.goto('/parcours?c=WEB-1')
      const fiche = page.getByRole('dialog')
      await fiche.getByRole('radio', { name: /avec un guide/ }).check()
      const message = page.getByText('WEB-1 enregistrée.')
      await auPremierPlan(message)
      await page.keyboard.press('Escape')
      await expect(fiche).toBeHidden()
      await auPremierPlan(message)
    })
  })

test('le bouton Fermer ne recule que d’une page', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Ouvrir le parcours' }).click()
  await expect(page).toHaveURL('/parcours')
  await page.getByRole('link', { name: /^NET-2/ }).click()
  const fiche = page.getByRole('dialog')
  await fiche.getByRole('button', { name: 'Fermer', exact: true }).click()
  await expect(fiche).toBeHidden()
  await page.waitForTimeout(500)
  await expect(page).toHaveURL('/parcours')
})

test('toucher la marge du panneau ne le ferme pas, toucher à côté si', async ({ page }) => {
  await page.goto('/taches')
  await page.getByRole('button', { name: 'Ajouter une tâche' }).click()
  const panneau = page.getByRole('dialog')
  await panneau.getByLabel('Titre').fill('Une saisie à ne pas perdre')
  const { x, y, height } = (await panneau.boundingBox())!
  await page.mouse.click(x + 6, y + height - 6)
  await expect(panneau.getByLabel('Titre')).toHaveValue('Une saisie à ne pas perdre')

  // Sélectionner du texte et relâcher dehors n'est pas un clic à côté.
  await page.mouse.move(x + 60, y + 140)
  await page.mouse.down()
  await page.mouse.move(x - 100, y + 140)
  await page.mouse.up()
  await expect(panneau).toBeVisible()

  await page.mouse.click(x - 100, y + 140)
  await expect(panneau).toBeHidden()
})

test('une nouvelle tâche se tape tout de suite', async ({ page }) => {
  await page.goto('/taches')
  await page.getByRole('button', { name: 'Ajouter une tâche' }).click()
  await expect(page.getByRole('dialog').getByLabel('Titre')).toBeFocused()
})

test('revenir en arrière ne recoche pas une tâche décochée ailleurs', async ({ context, page }) => {
  const titre = 'des identifiants en clair'
  await page.goto('/')
  await prete(page)
  await ligne(page, titre).getByLabel(/^Fait/).check()
  await expect(page.getByText('+10 XP')).toBeVisible()
  await page.goto('/icon.svg')

  const telephone = await context.newPage()
  await telephone.goto('/')
  await prete(telephone)
  await ligne(telephone, titre).getByLabel(/^Fait/).uncheck()
  await expect(telephone.getByText('570 XP')).toBeVisible()

  await page.goBack()
  await page.waitForTimeout(500)
  await page.reload()
  await expect(ligne(page, titre).getByLabel(/^Fait/)).not.toBeChecked()
})
