import type { MetadataRoute } from 'next'
import { FONDS } from '@/composants/theme'

/** Permet d'installer rootpath sur l'écran d'accueil du téléphone. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'rootpath',
    short_name: 'rootpath',
    description: 'Un an pour apprendre le pentest, jour après jour.',
    lang: 'fr',
    start_url: '/',
    display: 'standalone',
    background_color: FONDS.sombre,
    theme_color: FONDS.sombre,
    icons: [
      { src: '/icones/192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icones/512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icones/512-pleine.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
