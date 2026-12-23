import { z } from 'zod'
import { TOUS_LES_CODES } from '@/contenu/competences'
import { estUnGenre, type Genre } from '@/contenu/genres'
import { NB_SEMAINES } from '@/regles/dates'
import { sansLignesVidesAutour } from '@/regles/journal'

const TITRE_MAX = 200
const DUREE = 'Indique une durée entre 5 et 600 minutes.'
const ADRESSE = 'Le lien doit commencer par https:// ou http://.'

/** Un champ laissé vide dans un formulaire arrive en chaîne vide. */
const facultatif = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (valeur) => (typeof valeur === 'string' && valeur.trim() === '' ? null : valeur),
    schema.nullable(),
  )

/** z.url() accepte « javascript: », qui exécuterait du code au clic. */
const adresse = z
  .string()
  .trim()
  .max(2000, 'Ce lien est trop long.')
  .refine((texte) => URL.canParse(texte) && /^https?:$/.test(new URL(texte).protocol), ADRESSE)

const titre = (siVide: string) =>
  z
    .string()
    .trim()
    .min(1, siVide)
    .max(TITRE_MAX, `Le titre ne peut pas dépasser ${TITRE_MAX} caractères.`)

const competence = facultatif(
  z.string().refine((code) => TOUS_LES_CODES.includes(code), 'Cette compétence est inconnue.'),
)

const schemaTache = z.object({
  titre: titre('Donne un titre à la tâche.'),
  genre: z.string().refine((texte): texte is Genre => estUnGenre(texte), 'Choisis un type.'),
  competence,
  semaine: z.coerce
    .number()
    .int()
    .min(1, 'Choisis une semaine entre 1 et 52.')
    .max(NB_SEMAINES, 'Choisis une semaine entre 1 et 52.'),
  jour: facultatif(
    z.coerce.number('Choisis un jour.').int().min(1, 'Choisis un jour.').max(7, 'Choisis un jour.'),
  ),
  minutes: z.coerce.number(DUREE).int(DUREE).min(5, DUREE).max(600, DUREE),
  lien: facultatif(adresse),
})

const LIGNE_MAX = 400

const ligne = z
  .string()
  .trim()
  .min(1, 'Complète cette ligne.')
  .max(LIGNE_MAX, `Une ligne ne peut pas dépasser ${LIGNE_MAX} caractères.`)

const schemaResume = z.object({
  titre: titre('Donne un titre à ce résumé.'),
  lien: facultatif(adresse),
  quoi: ligne,
  comment: ligne,
  impact: ligne,
  qui: ligne,
  queFaire: ligne,
})

const TEXTE_MAX = 4000
const nombre = new Intl.NumberFormat('fr-FR')

/** Un navigateur envoie des fins de ligne de Windows : une commande recopiée ne marcherait plus sous Linux. */
const texteLong = z
  .string()
  .transform((texte) => sansLignesVidesAutour(texte.replace(/\r\n?/g, '\n')))
  .refine((texte) => texte.length <= TEXTE_MAX, {
    error: ({ input }) =>
      `${nombre.format(String(input).length)} caractères, pour ${nombre.format(TEXTE_MAX)} au plus. Au-delà, c'est une fiche pour ton dépôt de notes.`,
  })

const texteDemande = (siVide: string) =>
  texteLong.refine((texte) => texte !== '', { error: siVide })

const schemaNote = z
  .discriminatedUnion('genre', [
    z.object({
      genre: z.literal('blocage'),
      titre: titre('Dis sur quoi tu bloques.'),
      competence,
      texte: texteDemande('Écris où ça coince.'),
      essaye: facultatif(texteLong),
      solution: facultatif(texteLong),
    }),
    z.object({
      genre: z.literal('note'),
      titre: titre('Donne un titre à ta note.'),
      competence,
      texte: texteDemande('Écris ta note.'),
    }),
  ])
  .transform((saisie) => ({ essaye: null, solution: null, ...saisie }))

const schemaSolution = z.object({ solution: texteDemande('Écris ce qui a débloqué.') })

export type SaisieNote = z.infer<typeof schemaNote>
export type ErreursNote = Partial<Record<keyof SaisieNote, string>>

export type SaisieResume = z.infer<typeof schemaResume>
export type ErreursResume = Partial<Record<keyof SaisieResume, string>>

export type SaisieTache = z.infer<typeof schemaTache>
export type ErreursTache = Partial<Record<keyof SaisieTache, string>>

type Lecture<T> =
  | { saisie: T; erreurs?: undefined }
  | { saisie?: undefined; erreurs: Partial<Record<keyof T, string>> }

function lire<T>(schema: z.ZodType<T>, formulaire: FormData): Lecture<T> {
  const lu = schema.safeParse(Object.fromEntries(formulaire))
  if (lu.success) return { saisie: lu.data }
  const erreurs: Partial<Record<keyof T, string>> = {}
  for (const { path, message } of lu.error.issues) erreurs[path[0] as keyof T] ??= message
  return { erreurs }
}

export const lireSaisieTache = (formulaire: FormData) => lire(schemaTache, formulaire)
export const lireSaisieResume = (formulaire: FormData) => lire(schemaResume, formulaire)
export const lireSaisieNote = (formulaire: FormData) => lire(schemaNote, formulaire)
export const lireSolution = (formulaire: FormData) => lire(schemaSolution, formulaire)
