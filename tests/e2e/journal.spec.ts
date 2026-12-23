import { createClient } from '@libsql/client'
import type { Page } from '@playwright/test'
import { MOT_DE_PASSE } from './serveur'
import { expect, ligne, prete, sansDebordement, test } from './test'

const JEUDI = 'des identifiants en clair'
const NMAP = 'Scanner ton labo avec Nmap'
const FIND = 'Retrouver un fichier par son propriétaire'

const ouverts = (page: Page) => page.getByRole('region', { name: 'Blocages ouverts' })
const entree = (page: Page, titre: string) =>
  page.getByRole('main').getByRole('listitem').filter({ hasText: titre })
const enregistrer = (page: Page) => page.getByRole('button', { name: 'Enregistrer' })

test('se note depuis une tâche, reste au tableau de bord, puis se referme', async ({ page }) => {
  await page.goto('/')
  await ligne(page, JEUDI)
    .getByRole('link', { name: /^Blocage/ })
    .click()
  await expect(page).toHaveURL(/\/journal\/ecrire\?tache=\d+$/)
  await expect(page.getByLabel('Sur quoi')).toHaveValue(`Root-Me, Réseau : ${JEUDI}`)
  await expect(page.getByLabel('Compétence')).toHaveValue('NET-4')
  await page.getByLabel('Où ça coince').fill('Je ne vois que du TLS.')
  await page.getByLabel(/^Déjà essayé/).fill('Le filtre `http`')
  await enregistrer(page).click()
  await expect(page.getByText('Blocage noté.')).toBeVisible()
  await expect(page).toHaveURL('/journal')
  await expect(ouverts(page).getByRole('listitem').first()).toContainText('Je ne vois que du TLS.')

  await page.goto('/')
  const carte = ouverts(page).getByRole('listitem').filter({ hasText: JEUDI })
  await expect(carte).toContainText("ouvert aujourd'hui")
  await expect(carte.locator('code')).toHaveText('http')
  await carte.getByRole('button', { name: /^J'ai trouvé/ }).click()
  await expect(carte.getByLabel('Ce qui a débloqué')).toBeFocused()
  await carte.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(carte.getByText('Écris ce qui a débloqué.')).toBeVisible()
  await carte.getByLabel('Ce qui a débloqué').fill('Filtrer sur `ftp`.')
  await carte.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Résolu. La solution est dans ton journal.')).toBeVisible()
  await expect(carte).toHaveCount(0)
  await expect(ouverts(page)).toContainText(NMAP)

  await page.goto('/journal')
  const semaine = page.getByRole('region', { name: 'Cette semaine' })
  await expect(semaine).toContainText('résolu le 10 février, le jour même')
  await expect(semaine).toContainText('Filtrer sur ftp.')
})

test('« Annuler » referme le champ et rend le bouton', async ({ page }) => {
  await page.goto('/')
  const trouve = ouverts(page).getByRole('button', { name: /^J'ai trouvé/ })
  await trouve.click()
  await ouverts(page).getByRole('button', { name: 'Annuler' }).click()
  await expect(ouverts(page).getByLabel('Ce qui a débloqué')).toHaveCount(0)
  await expect(trouve).toBeFocused()
})

test('un rechargement ne perd rien, et le brouillon s’efface d’un geste', async ({ page }) => {
  await page.goto('/journal')
  await page.getByRole('link', { name: 'Noter un blocage' }).click()
  await page.getByLabel('Sur quoi').fill('Un essai')
  await page.getByLabel('Compétence').selectOption('NET-3')
  await page.getByLabel('Où ça coince').fill('Ligne 1\nLigne 2')
  await page.reload()
  await expect(page.getByText('Brouillon retrouvé.')).toBeVisible()
  await expect(page.getByLabel('Compétence')).toHaveValue('NET-3')
  await expect(page.getByLabel('Où ça coince')).toHaveValue('Ligne 1\nLigne 2')

  await page.getByRole('button', { name: 'Effacer ce brouillon' }).click()
  await expect(page.getByLabel('Où ça coince')).toHaveValue('')
  await expect(page.getByLabel('Compétence')).toHaveValue('')
  await expect(page.getByText('Brouillon retrouvé.')).toHaveCount(0)
  await page.reload()
  await prete(page)
  await expect(page.getByLabel('Sur quoi')).toHaveValue('')
})

test('un champ oublié reçoit le curseur, sans perdre le reste', async ({ page }) => {
  await page.goto('/journal/ecrire')
  await page.getByLabel('Sur quoi').fill('Un essai')
  await page.getByLabel(/^Déjà essayé/).fill('x'.repeat(4001))
  await enregistrer(page).click()
  await expect(page.getByText('Écris où ça coince.')).toBeVisible()
  await expect(page.getByText(/4\s001 caractères, pour 4\s000 au plus/)).toBeVisible()
  await expect(page.getByLabel('Où ça coince')).toBeFocused()
  await expect(page.getByLabel('Sur quoi')).toHaveValue('Un essai')
})

test('sans réseau, la note attend, puis part toute seule', async ({ context, page }) => {
  await page.goto('/journal/ecrire')
  await page.getByLabel('Sur quoi').fill('Un essai')
  await page.getByLabel('Où ça coince').fill('Un texte long à retaper')
  await context.setOffline(true)
  await enregistrer(page).click()
  await expect(page.getByText(/^Hors connexion/)).toBeVisible()
  await expect(enregistrer(page)).toBeDisabled()
  await expect(page.getByLabel('Où ça coince')).toHaveValue('Un texte long à retaper')
  await context.setOffline(false)
  await expect(page).toHaveURL('/journal')
  await expect(entree(page, 'Un essai')).toHaveCount(1)
})

test('une session qui expire ne fait rien perdre', async ({ context, page }) => {
  // Réseau au repos : une réponse encore en route remettrait le cookie.
  await page.goto('/journal/ecrire?c=NET-4', { waitUntil: 'networkidle' })
  await page.getByLabel('Sur quoi').fill('Un essai')
  await page.getByLabel('Où ça coince').fill('Un texte long à retaper')
  await context.clearCookies({ name: 'authjs.session-token' })
  await enregistrer(page).click()
  await expect(page).toHaveURL(/\/connexion/)
  await page.getByLabel('Mot de passe').fill(MOT_DE_PASSE)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL('/')
  await page.goto('/journal/ecrire?c=NET-4')
  await expect(page.getByText('Brouillon retrouvé.')).toBeVisible()
  await expect(page.getByLabel('Où ça coince')).toHaveValue('Un texte long à retaper')
  await enregistrer(page).click()
  await expect(entree(page, 'Un essai')).toContainText('Un texte long à retaper')
})

test('une commande se copie au caractère près', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const COMMANDE = 'find / -perm -4000 \\\n  -type f 2>/dev/null; echo "fini ?"'
  await page.goto('/journal/ecrire?genre=note')
  await page.getByLabel('Titre').fill('Chercher les SUID')
  await page.getByLabel('Ta note').fill(`Voilà :\n\n\`\`\`bash\n${COMMANDE}\n\`\`\``)
  await enregistrer(page).click()
  await expect(page.getByText('Note enregistrée.')).toBeVisible()
  await entree(page, 'Chercher les SUID').getByRole('button', { name: 'Copier' }).click()
  await expect(page.getByText('Copié.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(COMMANDE)
})

test('se cherche par mots et par compétence', async ({ page }) => {
  await page.goto('/journal')
  await expect(entree(page, NMAP)).toBeVisible()
  const recherche = page.getByRole('search')
  await recherche.getByLabel('Chercher dans le journal').fill('PROPRIETAIRE find')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/q=PROPRIETAIRE\+find/)
  await expect(page.getByText('1 résultat')).toBeVisible()
  await expect(entree(page, FIND)).toBeVisible()
  await expect(entree(page, NMAP)).toHaveCount(0)

  await page.getByRole('link', { name: 'Tout afficher' }).click()
  await expect(page).toHaveURL('/journal')
  await expect(recherche.getByLabel('Chercher dans le journal')).toHaveValue('')
  await expect(entree(page, NMAP)).toBeVisible()

  await recherche.getByLabel('Compétence').selectOption('PEN-3')
  await recherche.getByRole('button', { name: 'Chercher' }).click()
  await expect(entree(page, NMAP)).toBeVisible()
  await expect(entree(page, FIND)).toHaveCount(0)
  await page.goBack()
  await expect(entree(page, FIND)).toBeVisible()
  await expect(recherche.getByLabel('Compétence')).toHaveValue('')

  await recherche.getByLabel('Chercher dans le journal').fill('introuvable')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Rien dans ton journal avec ces mots.')).toBeVisible()
})

test('se relit depuis la fiche de la compétence, qui permet aussi d’écrire', async ({ page }) => {
  await page.goto('/parcours?c=LIN-1')
  const fiche = page.getByRole('dialog')
  await fiche.getByRole('link', { name: new RegExp(`^${FIND}.*résolu`) }).click()
  await expect(page).toHaveURL(/\/journal\?c=LIN-1#note-\d+$/)
  await expect(entree(page, FIND)).toBeVisible()
  await expect(entree(page, NMAP)).toHaveCount(0)

  await page.goto('/parcours?c=NET-2')
  await fiche.getByRole('link', { name: 'Noter un blocage' }).click()
  await expect(page.getByLabel('Compétence')).toHaveValue('NET-2')
  await expect(page.getByLabel('Sur quoi')).toHaveValue('')
})

test('une révision mène à ce qui avait bloqué, une fois expliquée', async ({ page }) => {
  await page.goto('/')
  const revoir = page.getByRole('region', { name: /À revoir/ })
  await expect(revoir.getByRole('link', { name: /^Ensuite, relis/ })).toHaveCount(1)
  await revoir
    .getByRole('listitem')
    .filter({ hasText: 'LIN-1' })
    .getByRole('link', { name: /^Ensuite, relis/ })
    .click()
  await expect(page).toHaveURL('/journal?c=LIN-1')
  await expect(entree(page, FIND)).toBeVisible()
})

test('se modifie, se rouvre, puis se supprime en deux temps', async ({ page }) => {
  await page.goto('/journal')
  await entree(page, FIND)
    .getByRole('link', { name: /^Modifier/ })
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Modifier ce blocage')
  await page.getByLabel('Ce qui a débloqué').fill('')
  await enregistrer(page).click()
  await expect(page).toHaveURL('/journal')
  await expect(ouverts(page)).toContainText(FIND)

  await entree(page, FIND)
    .getByRole('link', { name: /^Modifier/ })
    .click()
  await page.getByLabel('Où ça coince').fill('Un mot de passe écrit par erreur')
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click()
  await page.getByRole('button', { name: 'Supprimer pour de bon' }).click()
  await expect(page).toHaveURL('/journal')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('par erreur')
  await expect(entree(page, NMAP)).toBeVisible()
  await expect(entree(page, FIND)).toHaveCount(0)
})

test('résolu sur un autre appareil, il ne s’écrase pas', async ({ context, page }) => {
  await page.goto('/')
  await ouverts(page)
    .getByRole('button', { name: /^J'ai trouvé/ })
    .click()
  const autre = await context.newPage()
  await autre.goto('/journal')
  await ouverts(autre)
    .getByRole('button', { name: /^J'ai trouvé/ })
    .click()
  await autre.getByLabel('Ce qui a débloqué').fill('La première.')
  await enregistrer(autre).click()
  await expect(autre.getByText(/^Résolu\./)).toBeVisible()

  await page.getByLabel('Ce qui a débloqué').fill('La seconde.')
  await enregistrer(page).click()
  await expect(page.getByRole('alert').getByText(/déjà été résolu/)).toBeVisible()
  await page.goto('/journal')
  await expect(entree(page, NMAP)).toContainText('La première.')
})

test('replie les semaines les plus anciennes, sauf pendant une recherche', async ({
  page,
  fichier,
}) => {
  const client = createClient({ url: `file:${fichier}` })
  await client.batch(
    ['2026-12-28', '2027-01-04'].map((le) => ({
      sql: `INSERT INTO "Note" ("genre", "titre", "ecritLe", "texte") VALUES ('note', ?, ?, 'x')`,
      args: [`Idée du ${le}`, le],
    })),
    'write',
  )
  client.close()
  await page.goto('/journal')
  await expect(entree(page, FIND)).toBeVisible()
  await expect(entree(page, 'Idée du 2027-01-04')).toBeVisible()
  await expect(entree(page, 'Idée du 2026-12-28')).toBeHidden()
  await page.getByText("Voir la semaine d'avant").click()
  await expect(entree(page, 'Idée du 2026-12-28')).toBeVisible()
  await page.goto('/journal?q=2026-12-28')
  await expect(entree(page, 'Idée du 2026-12-28')).toBeVisible()
})

test('un texte piégé reste du texte', async ({ page }) => {
  await page.goto('/journal/ecrire')
  await page.getByLabel('Sur quoi').fill('<img src=x onerror=alert(1)>')
  await page
    .getByLabel('Où ça coince')
    .fill('<script>alert(1)</script> [clic](javascript:alert(1)) `<svg onload=alert(1)>`')
  await enregistrer(page).click()
  const carte = entree(page, '<img src=x onerror=alert(1)>')
  await expect(carte).toContainText('<script>alert(1)</script> [clic](javascript:alert(1))')
  await expect(carte.locator('code')).toHaveText('<svg onload=alert(1)>')
  await expect(carte.locator('img, script, a[href^="javascript"]')).toHaveCount(0)
})

test('une adresse périmée donne une page utile, pas une erreur', async ({ page }) => {
  for (const reste of ['?tache=99999', '?id=99999', '?id=abc', '?c=ZZZ-9', '?tache=1&tache=2']) {
    await page.goto(`/journal/ecrire${reste}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Noter un blocage')
    await expect(page.getByLabel('Sur quoi')).toHaveValue('')
    await expect(page.getByLabel('Compétence')).toHaveValue('')
  }
  for (const reste of ['?c=ZZZ-9', '?q=a&q=b', '?q=%25']) {
    await page.goto(`/journal${reste}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Journal')
  }
})

test.describe('premier jour', () => {
  test.use({ donnees: 'neuve', horloge: '2027-01-04T04:00:00Z' })
  test('le tableau de bord n’en parle pas, et le journal dit par où commencer', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: 'Cette semaine' })).toBeVisible()
    await expect(ouverts(page)).toHaveCount(0)
    await page.goto('/journal')
    await expect(page.getByText(/^Rien pour l’instant\./)).toBeVisible()
    await expect(page.getByRole('search')).toHaveCount(0)
  })
})

test.describe('petit téléphone', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true })
  test('tient dans l’écran, commandes à rallonge comprises', async ({ page }) => {
    await page.goto('/')
    await page
      .getByRole('navigation', { name: 'Pages' })
      .getByRole('button', { name: 'Plus' })
      .tap()
    await page.getByRole('link', { name: 'Journal' }).tap()
    await expect(page).toHaveURL('/journal')
    await page.getByRole('link', { name: 'Noter un blocage' }).tap()
    await page.getByLabel('Sur quoi').fill('x'.repeat(200))
    await page
      .getByLabel('Où ça coince')
      .fill(`${'y'.repeat(300)} \`${'z'.repeat(300)}\`\n\`\`\`\n${'w '.repeat(200)}\n\`\`\``)
    await sansDebordement(page)
    await enregistrer(page).tap()
    await expect(page).toHaveURL('/journal')
    await expect(entree(page, 'xxx')).toBeVisible()
    await sansDebordement(page)
    await page.goto('/')
    await expect(ouverts(page)).toContainText('xxx')
    await sansDebordement(page)
  })
})
