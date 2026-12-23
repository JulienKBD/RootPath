import type { SVGProps } from 'react'

/** Tracés sur une grille de 24, avec le même trait que les badges de la maquette. */
const TRACES = {
  coche: 'M5 12.5l4.5 4.5L19 7.5',
  verrou: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z',
  sortie: 'M8 16L17 7M9.5 7H17v7.5',
  accueil: 'M4 11l8-6.5L20 11v8.5h-5.5V14h-5v5.5H4z',
  arbre: 'M6 4v16M6 7h7M6 16h7M13 4.5h6v5h-6zM13 13.5h6v5h-6z',
  agenda: 'M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4',
  plus: 'M12 5v14M5 12h14',
  menu: 'M5 7h14M5 12h14M5 17h14',
  gauche: 'M14.5 6l-6 6 6 6',
  droite: 'M9.5 6l6 6-6 6',
  crayon: 'M5 19l1-4L16 5l3 3L9 18z',
  soleil:
    'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4',
  lune: 'M19.5 14A8 8 0 0 1 10 4.5a8 8 0 1 0 9.5 9.5z',
  export: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
  quitter: 'M10 5H5v14h5M10 12h10M16.5 8l4 4-4 4',
  fermer: 'M6 6l12 12M18 6L6 18',
  courbe: 'M4 4v16h16M7.500 15l3.500-4.500 3.500 2.500L20 6.500',
  medaille: 'M12 3l7.800 4.500v9L12 21l-7.800-4.500v-9zM8.500 12l2.500 2.500 4.500-5',
  flux: 'M5 4.500A14.500 14.500 0 0 1 19.500 19M5 11a8 8 0 0 1 8 8M6 18h.01',
  livre:
    'M12 7v13M12 7C10 5.500 7.500 5 4 5v13c3.500 0 6 .5 8 2 2-1.500 4.500-2 8-2V5c-3.500 0-6 .5-8 2z',
  carnet: 'M7 4h11.5v16H7zM4.500 8H9M4.500 12H9M4.500 16H9M12.500 9H15M12.500 13H15',
  copier: 'M9 9h10v11H9zM5 15V4h10',
  voix: 'M4.5 5.5h15v10.500h-8L7 20v-4H4.500zM8.500 10.700h7',
  drapeau: 'M6 21V4h12l-2.5 4L18 12H6',
} as const

export type NomIcone = keyof typeof TRACES

export function Icone({ nom, ...reste }: { nom: NomIcone } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...reste}
    >
      <path d={TRACES[nom]} />
    </svg>
  )
}
