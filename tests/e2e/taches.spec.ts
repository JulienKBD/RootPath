import { expect, ligne, sansDebordement, test } from './test'

test('passe d’une semaine à l’autre', async ({ page }) => {
  await page.goto('/taches')
  await page.getByRole('link', { name: 'Semaine suivante' }).click()
  await expect(page).toHaveURL('/taches?semaine=7')
  await page.getByText('Web et API').click()
  await page.getByRole('link', { name: /Injecter à la main/ }).click()
  await expect(page.getByText('Semaine 12, du 22 au 28 mars')).toBeVisible()
  await page.getByRole('link', { name: 'Revenir à la semaine 6' }).click()
  await expect(page).toHaveURL('/taches')
})

test('garde une semaine valable quand l’adresse ne l’est pas', async ({ page }) => {
  for (const semaine of ['0', '53', 'abc', '6.5', '-1']) {
    await page.goto(`/taches?semaine=${semaine}`)
    await expect(page.getByText('Semaine 6, du 8 au 14 février')).toBeVisible()
  }
})

test('ajoute, modifie, reporte puis supprime une tâche', async ({ page }) => {
  await page.goto('/taches')
  await page.getByRole('button', { name: 'Ajouter une tâche' }).click()
  const panneau = page.getByRole('dialog')
  await panneau.getByLabel('Titre').fill('Relire mes notes de cours')
  await panneau.getByLabel('Type').selectOption('Fiche')
  await panneau.getByLabel('Durée en minutes').fill('30')
  await panneau.getByLabel('Compétence visée').selectOption('NET-2')
  await panneau.getByLabel('Jour').selectOption('Vendredi')
  await panneau.getByRole('button', { name: 'Ajouter la tâche' }).click()
  await expect(page.getByText('Tâche ajoutée en semaine 6.')).toBeVisible()
  await expect(panneau).toBeHidden()
  const tache = ligne(page, 'Relire mes notes de cours')
  await expect(tache).toContainText('NET-2')
  await expect(tache).toContainText('Fiche de 30 min')

  await tache.getByRole('button', { name: /^Modifier/ }).click()
  await panneau.getByLabel('Titre').fill('Relire mes notes de réseau')
  await panneau.getByRole('button', { name: 'Enregistrer' }).click()
  const modifiee = ligne(page, 'Relire mes notes de réseau')
  await expect(modifiee).toBeVisible()

  await modifiee.getByRole('button', { name: /^Modifier/ }).click()
  await panneau.getByRole('button', { name: 'Reporter à la semaine suivante' }).click()
  await expect(page.getByText('Tâche reportée à la semaine 7.')).toBeVisible()
  await expect(page.getByText('Relire mes notes de réseau')).toHaveCount(0)

  await page.goto('/taches?semaine=7')
  await modifiee.getByRole('button', { name: /^Modifier/ }).click()
  await panneau.getByRole('button', { name: 'Supprimer' }).click()
  await expect(modifiee).toHaveCount(1)
  await panneau.getByRole('button', { name: 'Supprimer pour de bon' }).click()
  await expect(page.getByText('Relire mes notes de réseau')).toHaveCount(0)
})

test('explique un refus sans vider le formulaire', async ({ page }) => {
  await page.goto('/taches')
  await page.getByRole('button', { name: 'Ajouter une tâche' }).click()
  const panneau = page.getByRole('dialog')
  await panneau.getByLabel('Titre').fill('Piège')
  await panneau.getByLabel(/^Lien/).fill('javascript:alert(1)')
  await panneau.getByRole('button', { name: 'Ajouter la tâche' }).click()
  await expect(panneau.getByText('Le lien doit commencer par https:// ou http://.')).toBeVisible()
  await expect(panneau.getByLabel('Titre')).toHaveValue('Piège')
  await expect(panneau.getByLabel(/^Lien/)).toHaveAttribute('aria-invalid', 'true')
})

test.describe('petit téléphone', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true })
  test('un titre interminable ne déborde pas', async ({ page }) => {
    await page.goto('/taches')
    await page.getByRole('button', { name: 'Ajouter une tâche' }).click()
    const panneau = page.getByRole('dialog')
    await panneau.getByLabel('Titre').fill('a'.repeat(200))
    await panneau.getByLabel('Compétence visée').selectOption('NET-2')
    await panneau.getByLabel(/^Lien/).fill(`https://${'sous-domaine.'.repeat(8)}exemple.com/`)
    await panneau.getByRole('button', { name: 'Ajouter la tâche' }).click()
    await expect(panneau).toBeHidden()
    await sansDebordement(page)
    await page.goto('/')
    await sansDebordement(page)
    await page.goto('/parcours?c=NET-2')
    await sansDebordement(page)
  })
})
