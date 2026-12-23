import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier'

const reglages = [
  {
    ignores: [
      '.next/',
      '.superpowers/',
      'src/prisma/',
      'next-env.d.ts',
      'playwright-report/',
      'test-results/',
    ],
  },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Un jour est une chaîne AAAA-MM-JJ : seul regles/dates.ts parle de fuseaux.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/regles/dates.ts', 'src/acces/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'Date', message: 'Passer par src/regles/dates.ts : sinon le fuseau est faux.' },
      ],
    },
  },
  prettier,
]

export default reglages
