import type { NextAuthConfig } from 'next-auth'
import { empreinteCourte } from './mot-de-passe'

declare module 'next-auth' {
  interface Session {
    /** Un numéro par connexion, pour pouvoir la fermer côté serveur. */
    id: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    marque?: string
  }
}

const TRENTE_JOURS = 30 * 24 * 60 * 60

const marqueActuelle = () => empreinteCourte(process.env.MOT_DE_PASSE_HACHE)

/** La partie commune au proxy et aux pages. Sans la base : le proxy tourne à chaque requête. */
export const reglages = {
  trustHost: true,
  // Prolongée à chaque visite : un outil ouvert tous les jours ne redemande pas le mot de passe.
  session: { strategy: 'jwt', maxAge: TRENTE_JOURS },
  pages: { signIn: '/connexion', error: '/connexion' },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.marque = marqueActuelle()
        token.id = crypto.randomUUID()
      }
      return token.marque === marqueActuelle() && token.id ? token : null
    },
    session: ({ session, token }) => ({ ...session, id: token.id ?? '' }),
  },
  logger: {
    // Un mauvais mot de passe n'est pas une panne.
    error: (erreur) => {
      if (erreur.name !== 'CredentialsSignin') console.error(erreur)
    },
  },
} satisfies NextAuthConfig
