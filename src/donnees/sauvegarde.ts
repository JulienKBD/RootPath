import 'server-only'
import { z } from 'zod'
import { base, Refus } from './base'

const VERSION = 4
const jour = z.string()

const schema = z.object({
  // 1 : avant les certifications. 2 : avant les résumés de veille. 3 : avant le journal.
  version: z.literal([1, 2, 3, VERSION]),
  taches: z.array(
    z.object({
      id: z.number().int(),
      semaine: z.number().int(),
      jour: z.number().int().nullable(),
      genre: z.string(),
      titre: z.string(),
      competence: z.string().nullable(),
      minutes: z.number().int(),
      lien: z.string().nullable(),
      faitLe: jour.nullable(),
      apprisLe: jour.nullable(),
    }),
  ),
  competences: z.array(
    z.object({
      code: z.string(),
      niveau: z.number().int(),
      preuve: z.string().nullable(),
      acquiseLe: jour.nullable(),
      confirmeeLe: jour.nullable(),
      etape: z.number().int(),
      reviserLe: jour.nullable(),
      expliqueeLe: jour.nullable(),
    }),
  ),
  releves: z.array(
    z.object({ id: z.number().int(), competence: z.string(), niveau: z.number().int(), le: jour }),
  ),
  jalons: z.array(z.object({ phase: z.string(), atteintLe: jour })),
  projets: z.array(z.object({ id: z.string(), termineLe: jour, preuve: z.string() })),
  certifications: z
    .array(z.object({ id: z.string(), obtenueLe: jour, preuve: z.string() }))
    .default([]),
  resumes: z
    .array(
      z.object({
        id: z.number().int(),
        titre: z.string(),
        lien: z.string().nullable(),
        ecritLe: jour,
        quoi: z.string(),
        comment: z.string(),
        impact: z.string(),
        qui: z.string(),
        queFaire: z.string(),
      }),
    )
    .default([]),
  notes: z
    .array(
      z.object({
        id: z.number().int(),
        genre: z.string(),
        titre: z.string(),
        competence: z.string().nullable(),
        ecritLe: jour,
        texte: z.string(),
        essaye: z.string().nullable(),
        solution: z.string().nullable(),
        resoluLe: jour.nullable(),
      }),
    )
    .default([]),
})

export type Sauvegarde = z.infer<typeof schema>

/** Toute la progression, dans un format lisible et indépendant de l'hébergeur. */
export async function exporter(): Promise<Sauvegarde> {
  const [taches, competences, releves, jalons, projets, certifications, resumes, notes] =
    await base.$transaction([
      base.tache.findMany({ orderBy: { id: 'asc' } }),
      base.competence.findMany({ orderBy: { code: 'asc' } }),
      base.releve.findMany({ orderBy: { id: 'asc' } }),
      base.jalon.findMany({ orderBy: { phase: 'asc' } }),
      base.projet.findMany({ orderBy: { id: 'asc' } }),
      base.certification.findMany({ orderBy: { id: 'asc' } }),
      base.resume.findMany({ orderBy: { id: 'asc' } }),
      base.note.findMany({ orderBy: { id: 'asc' } }),
    ])
  return {
    version: VERSION,
    taches,
    competences,
    releves,
    jalons,
    projets,
    certifications,
    resumes,
    notes,
  }
}

/** Remplace tout le contenu de la base, en une seule fois : en cas d'échec, rien ne change. */
export async function restaurer(contenu: unknown): Promise<Sauvegarde> {
  const lu = schema.safeParse(contenu)
  if (!lu.success) throw new Refus("Ce fichier n'est pas une sauvegarde de rootpath.")
  const { taches, competences, releves, jalons, projets, certifications, resumes, notes } = lu.data
  await base.$transaction([
    base.tache.deleteMany(),
    base.competence.deleteMany(),
    base.releve.deleteMany(),
    base.jalon.deleteMany(),
    base.projet.deleteMany(),
    base.certification.deleteMany(),
    base.resume.deleteMany(),
    base.note.deleteMany(),
    base.tache.createMany({ data: taches }),
    base.competence.createMany({ data: competences }),
    base.releve.createMany({ data: releves }),
    base.jalon.createMany({ data: jalons }),
    base.projet.createMany({ data: projets }),
    base.certification.createMany({ data: certifications }),
    base.resume.createMany({ data: resumes }),
    base.note.createMany({ data: notes }),
  ])
  return lu.data
}
