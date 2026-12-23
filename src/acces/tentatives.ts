import 'server-only'
import { base } from '@/donnees/base'

const ESSAIS = 5
const QUART_D_HEURE = 15 * 60_000

/**
 * Compte un essai **avant** de vérifier le mot de passe, pour qu'une rafale simultanée ne passe pas.
 * Renvoie la fin du blocage, ou null si l'essai est permis.
 */
export async function compterEssai(adresse: string, le = new Date()): Promise<Date | null> {
  const limite = new Date(le.getTime() - QUART_D_HEURE)
  await base.tentative.deleteMany({ where: { le: { lte: limite } } })
  const { id } = await base.tentative.create({ data: { adresse, le } })
  const precedents = await base.tentative.findMany({
    where: { adresse, id: { lt: id } },
    orderBy: { id: 'asc' },
    take: ESSAIS,
  })
  if (precedents.length < ESSAIS) return null
  // Un essai refusé ne prolonge pas l'attente.
  await base.tentative.delete({ where: { id } })
  return new Date(precedents[0]!.le.getTime() + QUART_D_HEURE)
}

export async function oublierEssais(adresse: string): Promise<void> {
  await base.tentative.deleteMany({ where: { adresse } })
}
