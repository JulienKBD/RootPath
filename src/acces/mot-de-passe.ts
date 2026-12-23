import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto'
import { promisify } from 'node:util'

const deriver = promisify<string, Buffer, number, ScryptOptions, Buffer>(scrypt)

/** Coût conseillé par l'OWASP pour scrypt : 128 Mo de mémoire par essai. */
const COUT = { N: 131_072, r: 8, p: 1 }
const TAILLE = 32
const LONGUEUR_MAX = 256

const calculer = (motDePasse: string, sel: Buffer, taille: number, { N, r, p }: typeof COUT) =>
  deriver(motDePasse.normalize('NFC'), sel, taille, { N, r, p, maxmem: 256 * N * r })

/** Séparateur « : » et non « $ » : Next remplace les « $… » dans les fichiers d'environnement. */
export async function hacher(motDePasse: string): Promise<string> {
  const sel = randomBytes(16)
  const cle = await calculer(motDePasse, sel, TAILLE, COUT)
  const { N, r, p } = COUT
  return ['scrypt', N, r, p, sel.toString('base64url'), cle.toString('base64url')].join(':')
}

export async function verifier(
  motDePasse: string,
  empreinte: string | undefined,
): Promise<boolean> {
  const [methode, N, r, p, sel, cle] = empreinte?.split(':') ?? []
  if (methode !== 'scrypt' || !sel || !cle || motDePasse.length > LONGUEUR_MAX) return false
  const attendue = Buffer.from(cle, 'base64url')
  try {
    const cout = { N: Number(N), r: Number(r), p: Number(p) }
    const obtenue = await calculer(motDePasse, Buffer.from(sel, 'base64url'), attendue.length, cout)
    return timingSafeEqual(obtenue, attendue)
  } catch {
    return false
  }
}

/** Gravée dans chaque session : changer le mot de passe déconnecte tous les appareils. */
export const empreinteCourte = (empreinte: string | undefined): string =>
  createHash('sha256')
    .update(empreinte ?? '')
    .digest('base64url')
    .slice(0, 16)
