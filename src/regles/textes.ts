/** « 1 h 30 », « 40 min » */
export function duree(minutes: number): string {
  if (minutes > 0 && minutes < 60) return `${minutes} min`
  const reste = minutes % 60
  return `${Math.floor(minutes / 60)} h${reste ? ` ${String(reste).padStart(2, '0')}` : ''}`
}

/** Espaces insécables avant la ponctuation double : un « : » ne passe jamais seul à la ligne. */
export const insecables = (texte: string): string => texte.replace(/ ([:;!?])/g, '\u00a0$1')

export const accorder = (nombre: number, nom: string): string =>
  `${nombre} ${nom}${nombre > 1 ? 's' : ''}`

export const majuscule = (texte: string): string => texte.charAt(0).toUpperCase() + texte.slice(1)
