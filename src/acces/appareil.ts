import 'server-only'
import { cookies } from 'next/headers'
import { aujourdhui, fuseauOuDefaut, type Jour } from '@/regles/dates'

/** Posé par src/composants/fuseau.tsx : seul l'appareil sait dans quel pays il se trouve. */
export const COOKIE_FUSEAU = 'fuseau'

export const fuseauConnu = async (): Promise<string | undefined> =>
  (await cookies()).get(COOKIE_FUSEAU)?.value

/** Le jour qu'il est là où se trouve Julien. */
export const jourActuel = async (): Promise<Jour> => aujourdhui(fuseauOuDefaut(await fuseauConnu()))
