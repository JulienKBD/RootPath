import { expect, ligne, prete, test, xp } from './test'

const JEUDI = 'des identifiants en clair'

test('cocher « Fait » ajoute 10 XP et survit au rechargement', async ({ page }) => {
  await page.goto('/')
  await expect(xp(page)).toHaveText('570 XP')
  await ligne(page, JEUDI).getByLabel(/^Fait/).check()
  await expect(page.getByRole('status').getByText('+10 XP')).toBeVisible()
  await expect(xp(page)).toHaveText('580 XP')
  await page.reload()
  await expect(ligne(page, JEUDI).getByLabel(/^Fait/)).toBeChecked()
  await expect(ligne(page, JEUDI).getByLabel(/^Appris/)).not.toBeChecked()
  await expect(xp(page)).toHaveText('580 XP')
})

test('« Appris » fait revenir la compétence le lendemain', async ({ page, unAutreJour }) => {
  await page.goto('/')
  await ligne(page, JEUDI)
    .getByLabel(/^Appris/)
    .check()
  await expect(page.getByText('NET-4 revient demain pour une première révision.')).toBeVisible()
  const revoir = page.getByRole('region', { name: /À revoir/ })
  await expect(revoir).not.toContainText('NET-4')

  const demain = await unAutreJour('2027-02-11T04:00:00Z')
  await page.goto(demain.adresse)
  await expect(revoir).toContainText('NET-4')
})

test('répondre à une révision programme la suivante', async ({ page }) => {
  await page.goto('/')
  const revoir = page.getByRole('region', { name: /À revoir/ })
  const reseau = revoir.getByRole('group', { name: /^NET-3/ })
  await reseau.getByRole('button', { name: 'Je sais' }).click()
  await expect(page.getByText('NET-3 : prochaine révision mardi.')).toBeVisible()
  await expect(reseau).toHaveCount(0)

  // LIN-1 en est à sa troisième révision : elle devient « je sais l'expliquer ».
  await revoir
    .getByRole('group', { name: /^LIN-1/ })
    .getByRole('button', { name: 'Je sais' })
    .click()
  await expect(page.getByText("LIN-1 : tu sais l'expliquer. +30 XP")).toBeVisible()
  await expect(xp(page)).toHaveText('600 XP')
  await expect(revoir).toContainText('Prochain rendez-vous')
})

test('enregistre une case touchée avant que la page soit prête', async ({ page }) => {
  // Un téléphone lent : la page s'affiche, ses scripts n'arrivent qu'après le premier toucher.
  let liberer = () => {}
  const scripts = new Promise<void>((suite) => (liberer = suite))
  await page.route(/_next\/static\/.*\.js/, async (route) => {
    await scripts
    await route.continue()
  })
  await page.goto('/', { waitUntil: 'commit' })
  await ligne(page, JEUDI).getByLabel(/^Fait/).check()
  await expect(xp(page)).toHaveText('570 XP')
  liberer()
  await expect(xp(page)).toHaveText('580 XP')
  await expect(ligne(page, JEUDI).getByLabel(/^Fait/)).toBeChecked()
})

test('garde l’écran hors connexion et enregistre au retour du réseau', async ({
  context,
  page,
}) => {
  await page.goto('/')
  await prete(page)
  await context.setOffline(true)
  await ligne(page, JEUDI).getByLabel(/^Fait/).check()
  await expect(page.getByText(/^Hors connexion/)).toBeVisible()
  // Changer de page attend aussi, au lieu d'afficher l'erreur du navigateur.
  await page.getByRole('link', { name: 'Tâches' }).click()
  await page.waitForTimeout(500)
  await expect(xp(page)).toHaveText('570 XP')

  await context.setOffline(false)
  await expect(page).toHaveURL('/taches')
  await expect(page.getByText(/^Hors connexion/)).toBeHidden()
  await expect(ligne(page, JEUDI).getByLabel(/^Fait/)).toBeChecked()
  await page.goto('/')
  await expect(xp(page)).toHaveText('580 XP')
})

test.describe('panne', () => {
  test.use({ erreursPermises: /status of 500|unexpected response/ })
  test('remet la case et prévient quand le serveur est en panne', async ({ page }) => {
    await page.goto('/')
    await page.route('/', (route) =>
      route.request().method() === 'POST' ? route.fulfill({ status: 500 }) : route.continue(),
    )
    await ligne(page, JEUDI).getByLabel(/^Fait/).click()
    await expect(page.getByRole('alert').getByText(/rien n'a été enregistré/)).toBeVisible()
    await expect(ligne(page, JEUDI).getByLabel(/^Fait/)).not.toBeChecked()
    await expect(xp(page)).toHaveText('570 XP')
  })
})

test('prévient quand le serveur refuse', async ({ context, page }) => {
  await page.goto('/taches')
  const autre = await context.newPage()
  await autre.goto('/taches')
  await ligne(autre, JEUDI)
    .getByRole('button', { name: /^Modifier/ })
    .click()
  await autre.getByRole('button', { name: 'Supprimer' }).click()
  await autre.getByRole('button', { name: 'Supprimer pour de bon' }).click()
  await expect(ligne(autre, JEUDI)).toHaveCount(0)

  await ligne(page, JEUDI).getByLabel(/^Fait/).click()
  await expect(page.getByRole('alert').getByText(/n'existe plus/)).toBeVisible()
  await expect(ligne(page, JEUDI)).toHaveCount(0)
})

test('ne compte qu’une fois la tâche cochée sur deux appareils', async ({ context, page }) => {
  await page.goto('/')
  const telephone = await context.newPage()
  await telephone.goto('/')
  await ligne(page, JEUDI).getByLabel(/^Fait/).check()
  await expect(xp(page)).toHaveText('580 XP')
  await prete(telephone)
  await ligne(telephone, JEUDI).getByLabel(/^Fait/).check()
  await expect(xp(telephone)).toHaveText('580 XP')
  await expect(telephone.getByText('Déjà cochée sur un autre appareil.')).toBeVisible()
})

test('met en avant la séance du jour', async ({ page, unAutreJour }) => {
  const jeudi = await unAutreJour('2027-02-11T04:00:00Z')
  await page.goto(jeudi.adresse)
  await expect(page.getByText("Aujourd'hui : 1 h 30 au programme.")).toBeVisible()
  const lien = page.getByRole('link', { name: /^Ouvrir Root-Me/ })
  await expect(lien).toHaveAttribute('href', 'https://www.root-me.org/')
  await expect(lien).toHaveAttribute('target', '_blank')
})

test('fête le passage au niveau suivant', async ({ page, unAutreJour }) => {
  test.setTimeout(30_000)
  await page.goto('/parcours?c=WEB-1')
  // 570 XP au départ : cinq compétences validées mènent à 820, au-dessus des 800 du niveau 5.
  for (const code of ['WEB-1', 'WEB-2', 'WEB-3', 'WEB-4']) {
    const fiche = page.getByRole('dialog', { name: new RegExp(`^${code}`) })
    await fiche.getByRole('radio', { name: /seul, avec une preuve/ }).check()
    await fiche.getByLabel(/Ta preuve/).fill('notes/web.md')
    await fiche.getByRole('button', { name: 'Valider le niveau 3' }).click()
    await expect(page.getByText(`${code} au niveau 3 : +50 XP`)).toBeVisible()
    await fiche.getByRole('button', { name: /^Suivante/ }).click()
  }
  const { adresse } = await unAutreJour('2027-02-11T04:00:00Z')
  await page.goto(adresse)
  await expect(xp(page)).toHaveText('770 XP')
  for (const titre of [
    'identifiants en clair',
    'Monter un petit réseau',
    'routage, VLAN et pare-feu',
  ])
    await ligne(page, titre).getByLabel(/^Fait/).check()
  await expect(page.getByText('Niveau 5 : te voilà Pisteur.')).toBeVisible()
})

test.describe('hors calendrier', () => {
  for (const [moment, horloge, titre] of [
    ['avant le départ', '2026-12-23T10:00:00Z', 'Installer le labo et mesurer ton niveau'],
    ['après la fin', '2028-03-01T10:00:00Z', 'Une année de pentest'],
  ] as const)
    test.describe(moment, () => {
      test.use({ horloge, donnees: 'neuve' })
      test('chaque page reste utilisable', async ({ page }) => {
        await page.goto('/')
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(titre)
        await page.getByLabel(/^Fait/).first().check()
        await expect(xp(page)).toHaveText('10 XP')
        for (const chemin of ['/parcours', '/taches']) {
          await page.goto(chemin)
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        }
      })
    })
})

test.describe('fuseau', () => {
  // Dimanche 20 h en UTC : déjà lundi à Taipei, encore dimanche à Paris.
  test.use({ horloge: '2027-02-07T20:00:00Z' })

  test('à Taipei, la semaine a commencé', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('Semaine 6, du 8 au 14 février')).toBeVisible()
  })

  test.describe('à Paris', () => {
    test.use({ timezoneId: 'Europe/Paris' })
    test('c’est encore la semaine d’avant', async ({ page }) => {
      await page.goto('/')
      await expect(page.getByText('Semaine 5, du 1er au 7 février')).toBeVisible()
    })
  })
})

test('lit la courbe au clavier et montre les chiffres', async ({ page }) => {
  await page.goto('/')
  const courbe = page.getByLabel(/^Maîtrise réelle et prévue/)
  await courbe.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(courbe).toContainText('Semaine 5, du 1er au 7 février')
  await page.getByText('Voir les chiffres').click()
  await expect(page.getByRole('row', { name: /Active Directory 98 % à venir/ })).toBeVisible()
})

test('exporte toutes les données', async ({ page }) => {
  await page.goto('/')
  const attente = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Exporter mes données' }).click()
  const fichier = await attente
  expect(fichier.suggestedFilename()).toBe('rootpath-2027-02-10.json')
  const { readFileSync } = await import('node:fs')
  const contenu = JSON.parse(readFileSync(await fichier.path(), 'utf8'))
  expect(contenu.taches).toHaveLength(272)
  expect(contenu.competences.find((c: { code: string }) => c.code === 'NET-1')).toMatchObject({
    niveau: 3,
    preuve: 'notes/net-1.md',
  })
  expect(contenu.jalons).toEqual([{ phase: 'P0', atteintLe: '2027-01-10' }])
  // Ni les adresses des visiteurs, ni rien d'autre que la progression.
  expect(Object.keys(contenu).sort()).toEqual(
    ['competences', 'jalons', 'projets', 'releves', 'taches', 'version'].sort(),
  )
})
