/**
 * Remet une sauvegarde dans la base : `pnpm restaurer rootpath-2027-06-10.json --remplacer`.
 * Sert aussi à déménager la base, par exemple de Tokyo vers l'Europe (voir README).
 */
import { readFileSync } from 'node:fs'
import { reglagesBase } from '../src/donnees/connexion'

const [fichier, accord] = process.argv.slice(2)
if (!fichier) {
  console.error('Indique le fichier à restaurer : pnpm restaurer <fichier.json> --remplacer')
  process.exit(1)
}

const { base } = await import('../src/donnees/base')
const { restaurer } = await import('../src/donnees/sauvegarde')
const faites = await base.tache.count({ where: { faitLe: { not: null } } })
const notees = await base.competence.count()
const textes = (await base.note.count()) + (await base.resume.count())

if (faites + notees + textes > 0 && accord !== '--remplacer') {
  console.error(
    `Cette base (${reglagesBase().url}) contient déjà ${faites} tâches faites, ${notees} compétences notées et ${textes} textes du journal ou de la veille.\n` +
      'Tout serait effacé. Si c’est voulu, ajoute --remplacer à la fin de la commande.',
  )
  process.exitCode = 1
} else {
  try {
    const { taches, competences, notes, resumes } = await restaurer(
      JSON.parse(readFileSync(fichier, 'utf8')),
    )
    console.log(
      `Restauré : ${taches.length} tâches, ${competences.length} compétences et ${notes.length + resumes.length} textes.`,
    )
  } catch (erreur) {
    // Fichier absent, illisible ou étranger : la base n'a pas été touchée.
    console.error(`Rien n'a été changé. ${erreur instanceof Error ? erreur.message : erreur}`)
    process.exitCode = 1
  }
}
await base.$disconnect()
