import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { auth } from './auth'

/** À appeler dans chaque page, action et route : le proxy ne suffit pas à protéger les données. */
export const exigerSession = cache(async (): Promise<void> => {
  if (!(await auth())) redirect('/connexion')
})
