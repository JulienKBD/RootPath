import type { NextConfig } from 'next'

const reglages: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Sinon `next dev` écrit un AGENTS.md à la racine du dépôt.
  agentRules: false,
}

export default reglages
