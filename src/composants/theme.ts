export type Theme = 'sombre' | 'clair'

export const COOKIE_THEME = 'theme'

/** Couleur de la barre du téléphone : celle du fond de page. */
export const FONDS: Record<Theme, string> = { sombre: '#0e141b', clair: '#f3f6f8' }

export const lireTheme = (valeur: string | undefined): Theme =>
  valeur === 'clair' ? 'clair' : 'sombre'
