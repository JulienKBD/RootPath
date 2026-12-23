import { expect, test } from './test'

test('la progression reprend les chiffres du tableau de bord', async ({ page }) => {
  await page.goto('/progression')
  const xp = page.getByRole('region', { name: /viennent tes XP/ })
  await expect(xp).toContainText('570')
  await expect(xp).toContainText('32 × 10')
  await expect(xp).toContainText('5 × 50')
  // 10 h + 4 × 9 h + 2 h 30
  await expect(page.getByRole('region', { name: 'Heures par semaine' })).toContainText('48 h 30')
  await expect(page.getByText('Au-dessus des 60 % visés.')).toBeVisible()
})

test('les heures se lisent au clavier et en tableau', async ({ page }) => {
  await page.goto('/progression')
  const graphique = page.getByLabel(/^Heures faites, semaine par semaine/)
  await graphique.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(graphique).toContainText('Semaine 5, du 1er au 7 février')
  await expect(graphique).toContainText('9 h')
  await page
    .getByRole('region', { name: 'Heures par semaine' })
    .getByText('Voir les chiffres')
    .click()
  await expect(page.getByRole('row', { name: /Semaine 1, du 4 au 10 janvier 10 h/ })).toBeVisible()
})

test('une compétence à renforcer ouvre sa fiche', async ({ page }) => {
  await page.goto('/progression')
  await page
    .getByRole('region', { name: 'À renforcer' })
    .getByRole('link', { name: /^CRY-2/ })
    .click()
  await expect(page).toHaveURL('/parcours?c=CRY-2')
  await expect(page.getByRole('dialog', { name: /^CRY-2/ })).toBeVisible()
})

test('les badges montrent dates, manques et verrous', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Voir tous les badges' }).click()
  await expect(page).toHaveURL('/badges')
  const badge = (groupe: string, nom: string) =>
    page
      .getByRole('region', { name: groupe, exact: true })
      .getByRole('listitem')
      .filter({ hasText: new RegExp(`^${nom}`) })
  await expect(badge('Phases', 'Installation')).toContainText('débloquéle 10 janvier')
  await expect(badge('Phases', 'Fondamentaux')).toContainText('reste 7 compétences et le jalon')
  await expect(badge('Phases', 'Web et API')).toContainText("s'ouvre le 1er mars")
  await expect(badge('Régularité', '4 semaines')).toContainText('le 28 janvier')
  await expect(badge('Régularité', '8 semaines')).toContainText('série de 5 sur 8')
  await expect(badge('Premières fois', 'Premier niveau 3')).toContainText('le 17 janvier')
  await expect(page.getByText('5 sur 40')).toBeVisible()
})

test('une certification s’enregistre avec date et preuve, puis se retire', async ({ page }) => {
  await page.goto('/badges')
  const pt1 = page.getByRole('region', { name: 'PT1' })
  await pt1.getByRole('button', { name: /^Obtenue/ }).click()
  await pt1.getByLabel("Date d'obtention").fill('2027-02-09')
  await pt1.getByLabel('Lien ou chemin du certificat').fill('https://exemple.test/pt1')
  await pt1.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(pt1).toContainText('Obtenue le 9 février 2027.')
  await expect(pt1.getByRole('link', { name: /exemple.test/ })).toBeVisible()
  await page.goto('/')
  await expect(page.getByRole('region', { name: /Badges/ })).toContainText('PT1obtenue')
  await expect(page.getByText('570 XP')).toBeVisible()

  await page.goto('/badges')
  await pt1.getByRole('button', { name: 'Retirer' }).click()
  await pt1.getByRole('button', { name: 'Retirer pour de bon' }).click()
  await expect(pt1.getByRole('button', { name: /^Obtenue/ })).toBeVisible()
})

test.describe('premier jour', () => {
  test.use({ horloge: '2026-12-24T04:00:00Z', donnees: 'neuve' })
  test('les deux pages restent claires sans aucune donnée', async ({ page }) => {
    await page.goto('/progression')
    await expect(page.getByText('Tout se remplira tout seul')).toBeVisible()
    await expect(page.getByText('Elle apparaîtra avec ta première tâche faite.')).toBeVisible()
    await page.goto('/badges')
    await expect(page.getByText(/^0 badge sur 23/)).toBeVisible()
  })
})
