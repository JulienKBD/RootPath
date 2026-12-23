import 'server-only'
import NextAuth, { CredentialsSignin } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { verifier } from './mot-de-passe'
import { reglages } from './reglages'
import { adresseDe } from './requete'
import { compterEssai, oublierEssais } from './tentatives'

class MotDePasseRefuse extends CredentialsSignin {
  override code = 'refuse'
}

export class TropDEssais extends CredentialsSignin {
  override code = 'bloque'
  readonly minutes: number
  constructor(jusqua: Date) {
    super()
    this.minutes = Math.max(1, Math.ceil((jusqua.getTime() - Date.now()) / 60_000))
  }
}

/** Le blocage est ici, et non dans la page : l'adresse /api/auth reste joignable sans passer par elle. */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...reglages,
  providers: [
    Credentials({
      credentials: { motDePasse: { type: 'password' } },
      async authorize({ motDePasse }, requete) {
        const adresse = adresseDe(requete.headers)
        const jusqua = await compterEssai(adresse)
        if (jusqua) throw new TropDEssais(jusqua)
        const bon =
          typeof motDePasse === 'string' &&
          (await verifier(motDePasse, process.env.MOT_DE_PASSE_HACHE))
        if (!bon) throw new MotDePasseRefuse()
        await oublierEssais(adresse)
        return { id: 'proprietaire' }
      },
    }),
  ],
})
