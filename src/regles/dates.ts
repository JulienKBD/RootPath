/**
 * Le seul fichier qui manipule des `Date`. Partout ailleurs, un jour est une chaîne AAAA-MM-JJ, celle du
 * calendrier de l'appareil : Julien change de fuseau en cours d'année, et son historique ne doit pas bouger.
 */
export type Jour = string

export const PREMIER_JOUR: Jour = '2027-01-04'
export const NB_SEMAINES = 52
export const FUSEAU_PAR_DEFAUT = 'Europe/Paris'

const MS_PAR_JOUR = 86_400_000

const versMs = (jour: Jour) => Date.parse(`${jour}T00:00:00Z`)
const versJour = (ms: number): Jour => new Date(ms).toISOString().slice(0, 10)

/** L'heure du serveur, ou celle que fixent les tests et la démonstration. */
const horloge = () => new Date(process.env.ROOTPATH_HORLOGE ?? Date.now())

/** Un moment précis, pour ce qui se compte en heures. Le reste de l'application raisonne en jours. */
export type Instant = Date
export const instant = (): Instant => horloge()

export function aujourdhui(fuseau: string, maintenant: Date = horloge()): Jour {
  const morceaux = new Intl.DateTimeFormat('en-US', {
    timeZone: fuseau,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(maintenant)
  const lire = (type: string) => morceaux.find((morceau) => morceau.type === type)?.value
  return `${lire('year')}-${lire('month')}-${lire('day')}`
}

/** Le fuseau vient d'un cookie : une valeur inconnue ferait échouer toute la page. */
export function fuseauOuDefaut(fuseau: string | undefined): string {
  if (!fuseau) return FUSEAU_PAR_DEFAUT
  try {
    return new Intl.DateTimeFormat('fr-FR', { timeZone: fuseau }).resolvedOptions().timeZone
  } catch {
    return FUSEAU_PAR_DEFAUT
  }
}

/** Le jour d'une date de flux RSS, en temps universel. null si elle est illisible. */
export function jourDePublication(texte: string): Jour | null {
  const ms = Date.parse(texte)
  return Number.isNaN(ms) ? null : versJour(ms)
}

const MOIS =
  'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ')

/** « 21 », « décembre », 2026 : le jour écrit en toutes lettres, ou null s'il n'existe pas. */
export function jourEcrit(numero: number, mois: string, annee: number): Jour | null {
  const rang = MOIS.indexOf(mois.toLowerCase()) + 1
  const jour = `${annee}-${String(rang).padStart(2, '0')}-${String(numero).padStart(2, '0')}`
  return rang > 0 && estUnJour(jour) ? jour : null
}

/** « il y a 12 min », « il y a 3 h » */
export function depuis(moment: Instant, maintenant: Instant = horloge()): string {
  const minutes = Math.floor((maintenant.getTime() - moment.getTime()) / 60_000)
  if (minutes < 1) return "à l'instant"
  if (minutes < 60) return `il y a ${minutes} min`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `il y a ${heures} h`
  const jours = Math.floor(heures / 24)
  return `il y a ${jours} ${jours > 1 ? 'jours' : 'jour'}`
}

export const estUnJour = (texte: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(texte) &&
  !Number.isNaN(versMs(texte)) &&
  versJour(versMs(texte)) === texte

export const ajouterJours = (jour: Jour, n: number): Jour =>
  versJour(versMs(jour) + n * MS_PAR_JOUR)

/** Nombre de jours de `de` à `a`, négatif si `a` est avant. */
export const ecart = (de: Jour, a: Jour): number => (versMs(a) - versMs(de)) / MS_PAR_JOUR

/** 1 = du 4 au 10 janvier 2027. Nulle ou négative avant, plus de 52 après. */
export const semaineDe = (jour: Jour): number => Math.floor(ecart(PREMIER_JOUR, jour) / 7) + 1

/** La semaine à montrer : le calendrier ne s'arrête ni avant le départ ni après la fin. */
export const semaineAffichee = (jour: Jour): number =>
  Math.min(NB_SEMAINES, Math.max(1, semaineDe(jour)))

export const joursDeLaSemaine = (semaine: number): Jour[] =>
  Array.from({ length: 7 }, (_, i) => ajouterJours(PREMIER_JOUR, (semaine - 1) * 7 + i))

/** Le lundi de la semaine qui contient ce jour. */
export const lundiDe = (jour: Jour): Jour => ajouterJours(jour, 1 - jourDeSemaine(jour))

/** 1 = lundi, 7 = dimanche. */
export const jourDeSemaine = (jour: Jour): number => (((ecart(PREMIER_JOUR, jour) % 7) + 7) % 7) + 1

const ecrire = (jour: Jour, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...options })
    .format(versMs(jour))
    .replace(/\b1(?= )/, '1er')

const JOUR_ET_MOIS = { day: 'numeric', month: 'long' } as const

export const libelleJour = (jour: Jour): string =>
  ecrire(jour, { weekday: 'long', ...JOUR_ET_MOIS })

export const jourEtMois = (jour: Jour): string => ecrire(jour, JOUR_ET_MOIS)

/** « du 8 au 14 février » */
export function periode(debut: Jour, fin: Jour): string {
  const memeMois = debut.slice(0, 7) === fin.slice(0, 7)
  return `du ${memeMois ? jourEtMois(debut).split(' ')[0] : jourEtMois(debut)} au ${jourEtMois(fin)}`
}

export function intervalle(semaine: number): string {
  const jours = joursDeLaSemaine(semaine)
  return periode(jours[0]!, jours[6]!)
}

/** « demain », « lundi », « le 17 février », « il y a 3 jours » */
export function quand(jour: Jour, aujourdhui: Jour): string {
  const jours = ecart(aujourdhui, jour)
  if (jours === 0) return "aujourd'hui"
  if (jours === 1) return 'demain'
  if (jours === -1) return 'hier'
  if (jours < 0) return `il y a ${-jours} jours`
  if (jours < 7) return ecrire(jour, { weekday: 'long' })
  return `le ${jourEtMois(jour)}`
}
