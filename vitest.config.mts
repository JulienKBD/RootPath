import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const racine = (chemin: string) => fileURLToPath(new URL(chemin, import.meta.url))

// « server-only » refuse d'être importé hors de Next : les tests en prennent une version vide.
const alias = { '@': racine('./src'), 'server-only': racine('./tests/vide.ts') }

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: 'unitaires', include: ['tests/unitaires/**/*.test.ts'] },
      },
      {
        // Une base SQLite neuve par fichier de test.
        resolve: { alias },
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          setupFiles: ['tests/integration/preparer.ts'],
          hookTimeout: 30_000,
        },
      },
    ],
  },
})
