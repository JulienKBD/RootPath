import { defineConfig } from 'prisma/config'

// Sert à générer le client et à écrire les migrations. Elles sont appliquées par scripts/migrer.ts.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Jamais ouverte par Prisma, mais son moteur refuse de démarrer sans adresse.
  datasource: { url: 'file:./donnees/rootpath.db' },
})
