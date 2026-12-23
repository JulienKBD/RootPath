import { semaine } from './modele'

/** Consolidation (50 h), puis portfolio et stage (20 h). */
export const SEMAINES_P5_P6 = [
  semaine(42, 'Revoir tout ce qui rouille', {
    lun: [null, 'Classer les compétences encore sous le niveau 3'],
    mar: ['WEB-12', 'Reprendre ta plus faible en web', { lien: 'psTous' }],
    jeu: ['PEN-4', 'Reprendre ta plus faible en réseau', { lien: 'tryhackme' }],
    sam: ['AD-4', 'Reprendre ta plus faible en Active Directory'],
    dim: [null, 'Refaire à voix haute dix fiches tirées au hasard'],
  }),
  semaine(43, 'Tenir un chrono', {
    lun: ['PEN-1', 'Organiser un examen de 48 h : temps, pauses, notes'],
    mar: ['PEN-3', 'Machine facile en 90 minutes', { genre: 'lab', lien: 'tryhackme' }],
    jeu: ['WEB-6', 'Trois labs mystère en 90 minutes', { lien: 'psMystere' }],
    sam: [null, 'CTF du trimestre, en 4 h chrono, puis ton write-up', { lien: 'ctftime' }],
    dim: ['REP-1', "Ce qui t'a fait perdre du temps"],
  }),
  semaine(44, 'Passer un premier examen blanc', {
    lun: ['REP-3', "Préparer ton modèle de rapport d'examen"],
    mar: ['PEN-2', 'Examen blanc 1 : reconnaissance', { genre: 'lab' }],
    jeu: ['PEN-5', 'Examen blanc 1 : premier accès'],
    sam: ['PEN-10', 'Examen blanc 1 : élévation, pivot et preuves', { lien: 'htb' }],
    dim: ['REP-2', 'Examen blanc 1 : noter la gravité de chaque faille', { lien: 'cvss' }],
  }),
  semaine(45, 'Corriger tes points faibles', {
    lun: ['REP-3', "Relire le rapport de l'examen blanc comme un client"],
    mar: [null, 'Refaire avec un guide ce qui a bloqué', { lien: 'tryhackme' }],
    jeu: [null, 'Le même type de cible, sans guide', { lien: 'tryhackme' }],
    sam: ['PEN-9', 'Machine Windows chronométrée, sans Metasploit', { lien: 'htb' }],
    dim: ['AD-6', 'Attaque, détection, correction : le tableau complet'],
  }),
  semaine(46, "Passer l'examen blanc en conditions réelles", {
    lun: ['PEN-1', 'Examen blanc 2 : cadrage et plan de bataille'],
    mar: ['WEB-12', 'Examen blanc 2 : la partie web', { genre: 'lab' }],
    jeu: ['PEN-7', 'Examen blanc 2 : la partie réseau'],
    sam: ['AD-5', 'Examen blanc 2 : la partie Active Directory'],
    dim: ['REP-1', 'Vérifier que chaque preuve est rejouable'],
  }),
  semaine(47, "Rendre le rapport d'examen", {
    lun: ['REP-2', 'Vérifier gravités et corrections, faille par faille', { lien: 'cvss' }],
    mar: ['REP-3', 'Examen blanc 2 : rédiger le rapport', { genre: 'projet' }],
    jeu: ['REP-4', "Présenter l'examen blanc à voix haute, en anglais"],
    dim: [null, 'Décider : prêt pour PT1, ou quoi retravailler'],
  }),
  semaine(48, 'Écrire ton CV', {
    mar: [null, 'Traduire tes projets pour un recruteur', { genre: 'lecon', minutes: 60 }],
    sam: [
      'REP-3',
      "Un CV d'une page, en français et en anglais",
      { genre: 'projet', minutes: 160 },
    ],
  }),
  semaine(49, 'Montrer ton travail', {
    mar: [
      'REP-1',
      'Nettoyer tes dépôts GitHub : README clair, aucun secret',
      { genre: 'fiche', minutes: 60 },
    ],
    sam: [
      'PEN-3',
      "Projet 1 : faire installer l'outil par un tiers",
      { genre: 'projet', minutes: 160 },
    ],
  }),
  semaine(50, 'Anonymiser ton rapport', {
    mar: [
      'REP-2',
      'Relire les gravités du rapport final',
      { genre: 'fiche', minutes: 60, lien: 'cvss' },
    ],
    sam: [
      'REP-3',
      'Projet 4 : le rapport anonymisé, prêt à montrer',
      { genre: 'projet', minutes: 160 },
    ],
  }),
  semaine(51, 'Chercher un stage', {
    mar: [null, 'Lister quinze entreprises et leurs offres', { genre: 'lecon', minutes: 60 }],
    sam: [null, 'Écrire cinq candidatures ciblées', { genre: 'projet', minutes: 160 }],
  }),
  semaine(52, "Faire le bilan de l'année", {
    mar: ['REP-4', 'Entretien blanc : ton rapport en 10 minutes', { genre: 'lab', minutes: 60 }],
    sam: [null, "Bilan de l'année et cap de la suivante", { genre: 'fiche', minutes: 160 }],
  }),
]
