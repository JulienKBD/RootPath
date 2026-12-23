import type { NextConfig } from 'next'

const reglages: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Sinon `next dev` écrit un AGENTS.md à la racine du dépôt.
  agentRules: false,
  // La politique de contenu, qui change à chaque requête, est dans src/proxy.ts.
  headers: async () => [
    {
      source: '/:chemin*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        // Les plateformes ouvertes depuis une tâche n'apprennent pas l'adresse du site.
        { key: 'Referrer-Policy', value: 'same-origin' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ],
    },
  ],
}

export default reglages
