/** Les cinq lignes de la leçon VEI-1, dans l'ordre. */
export const LIGNES_RESUME = [
  {
    nom: 'quoi',
    libelle: 'Quoi',
    aide: "La CVE, son surnom s'il existe, et le logiciel touché.",
  },
  {
    nom: 'comment',
    libelle: 'Comment',
    aide: 'Le mécanisme, avec tes mots. Si tu bloques ici, relis la source.',
  },
  {
    nom: 'impact',
    libelle: 'Impact',
    aide: "Ce qu'un attaquant obtient, avec ou sans compte. Le score CVSS, si tu l'as.",
  },
  {
    nom: 'qui',
    libelle: 'Qui',
    aide: 'Les versions touchées, et si la faille est déjà exploitée.',
  },
  {
    nom: 'queFaire',
    libelle: 'Que faire',
    aide: "Le correctif, et comment repérer l'attaque.",
  },
] as const
