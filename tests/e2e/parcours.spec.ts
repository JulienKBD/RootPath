import { expect, test, xp } from './test'

test('une adresse ouvre la fiche ; Échap et le bouton retour la ferment', async ({ page }) => {
  await page.goto('/parcours?c=NET-1')
  const fiche = page.getByRole('dialog')
  await expect(fiche.getByRole('heading', { name: 'Modèle TCP/IP' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(fiche).toBeHidden()
  await expect(page).toHaveURL('/parcours')

  await page.getByRole('link', { name: /^NET-2/ }).click()
  await expect(page).toHaveURL('/parcours?c=NET-2')
  await fiche.getByRole('button', { name: 'Suivante : NET-3' }).click()
  await expect(page).toHaveURL('/parcours?c=NET-3')
  await page.goBack()
  await expect(fiche).toBeHidden()
  await expect(page).toHaveURL('/parcours')
})

test('un rafraîchissement en arrière-plan ne ferme pas la fiche', async ({ page }) => {
  // Le retour sur l'onglet, ou un changement de fuseau, recharge les données sans prévenir.
  const attentes: (() => void)[] = []
  await page.route(/_rsc=/, async (route) => {
    if (!('next-router-prefetch' in route.request().headers()))
      await new Promise<void>((suite) => attentes.push(suite))
    await route.continue()
  })
  await page.goto('/parcours')
  await expect.poll(() => attentes.length).toBeGreaterThan(0)
  await page.getByRole('link', { name: /^NET-2/ }).click()
  const fiche = page.getByRole('dialog', { name: /^NET-2/ })
  await expect(fiche).toBeVisible()

  const recharge = page.waitForResponse(/_rsc=/)
  attentes.forEach((suite) => suite())
  await recharge
  await page.waitForTimeout(500)
  await expect(fiche).toBeVisible()
  await expect(page).toHaveURL('/parcours?c=NET-2')
})

test('le niveau 3 demande une preuve et rapporte 50 XP', async ({ page }) => {
  await page.goto('/parcours?c=NET-2')
  const fiche = page.getByRole('dialog')
  await fiche.getByRole('radio', { name: /seul, avec une preuve/ }).check()
  const valider = fiche.getByRole('button', { name: 'Valider le niveau 3' })
  await valider.click()
  await expect(fiche.getByLabel(/Ta preuve/)).toBeFocused()

  await fiche.getByLabel(/Ta preuve/).fill('https://github.com/exemple/notes/net-2.md')
  await valider.click()
  await expect(page.getByText('NET-2 au niveau 3 : +50 XP')).toBeVisible()
  await expect(fiche.getByRole('link', { name: /github.com\/exemple/ })).toBeVisible()
  await expect(fiche.getByText('Exercice de contrôle le 10 mars.')).toBeVisible()
  await page.goto('/')
  await expect(xp(page)).toHaveText('620 XP')
})

test('de 0 à 2, un toucher suffit', async ({ page }) => {
  await page.goto('/parcours?c=WEB-1')
  const fiche = page.getByRole('dialog')
  await fiche.getByRole('radio', { name: /avec un guide/ }).check()
  await expect(page.getByText('WEB-1 enregistrée.')).toBeVisible()
  await expect(fiche.getByText('Niveau 2, le 10 février')).toBeVisible()
  await page.reload()
  await expect(fiche.getByRole('radio', { name: /avec un guide/ })).toBeChecked()
})

test('quitter le niveau 3 se confirme', async ({ page }) => {
  await page.goto('/parcours?c=LIN-1')
  const fiche = page.getByRole('dialog')
  await fiche.getByRole('radio', { name: /avec un guide/ }).check()
  await page.reload()
  await expect(fiche.getByRole('radio', { name: /seul, avec une preuve/ })).toBeChecked()

  await fiche.getByRole('radio', { name: /avec un guide/ }).check()
  await fiche.getByRole('button', { name: 'Redescendre au niveau 2' }).click()
  await expect(fiche.getByText('Niveau 2, le 10 février')).toBeVisible()
})

test('se note entièrement au clavier, sans perdre sa place', async ({ page }) => {
  await page.goto('/parcours')
  await page.getByRole('link', { name: /^WEB-2/ }).focus()
  await page.keyboard.press('Enter')
  const fiche = page.getByRole('dialog', { name: /^WEB-2/ })
  await expect(fiche).toBeVisible()
  await fiche.getByRole('radio', { name: 'Pas vu' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(fiche.getByText('Niveau 1, le 10 février')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect(fiche.getByText('Niveau 2, le 10 février')).toBeVisible()
  await expect(fiche.getByRole('radio', { name: /avec un guide/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('link', { name: /^WEB-2/ })).toBeFocused()
})

test('un projet se termine avec son livrable, un jalon se coche', async ({ page }) => {
  await page.goto('/parcours')
  const p2 = page.getByRole('region', { name: /P2/ })
  await p2.getByRole('button', { name: 'Terminer' }).click()
  await p2.getByLabel(/Où le trouver/).fill('rapports/audit.pdf')
  await p2.getByRole('button', { name: 'Projet terminé' }).click()
  await expect(page.getByText('Projet 2 terminé : +200 XP')).toBeVisible()
  await expect(p2.getByText('rapports/audit.pdf')).toBeVisible()

  await p2.getByLabel(/jalon de P2/).check()
  await expect(p2).toContainText("S'ouvre le 1er mars")
  await page.goto('/')
  await expect(xp(page)).toHaveText('770 XP')
  await expect(page.getByRole('region', { name: /Badges/ })).toContainText('Premier auditdébloqué')
})

test('un code inconnu dans l’adresse n’ouvre rien', async ({ page }) => {
  await page.goto('/parcours?c=<script>')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parcours')
  await expect(page.getByRole('dialog')).toBeHidden()
})
