import { cheminInterne } from '@/acces/requete'
import { FormulaireConnexion } from './formulaire'

export default async function Connexion({ searchParams }: PageProps<'/connexion'>) {
  const { retour } = await searchParams
  return (
    <main>
      <h1>rootpath</h1>
      <FormulaireConnexion retour={cheminInterne(Array.isArray(retour) ? retour[0] : retour)} />
    </main>
  )
}
