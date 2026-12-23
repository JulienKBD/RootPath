import type { PhaseId } from './phases'

export type Certification = {
  id: string
  nom: string
  organisme: string
  description: string
  /** Relevé en décembre 2026 : à recontrôler avant d'acheter. */
  prix: string
  url: string
}

export const PT1: Certification = {
  id: 'pt1',
  nom: 'PT1',
  organisme: 'TryHackMe',
  description:
    'Examen pratique de 48 h : web, réseau, Active Directory et rapport. Une reprise incluse.',
  prix: '349 $',
  url: 'https://tryhackme.com/certification/junior-penetration-tester',
}

/** Feuille de route, section 6 : ce qu'il faut avant d'acheter PT1. */
export const PHASES_PT1: PhaseId[] = ['P1', 'P2', 'P3', 'P4']

export const AUTRES_CERTIFICATIONS: Certification[] = [
  {
    id: 'ejpt',
    nom: 'eJPT',
    organisme: 'INE',
    description: 'Une alternative à PT1. Pratique, 48 h, 45 questions, valable 3 ans.',
    prix: 'environ 249 $',
    url: 'https://ine.com/security/certifications/ejpt-certification',
  },
  {
    id: 'cpts',
    nom: 'HTB CPTS',
    organisme: 'Hack The Box',
    description: "Pour la suite. 10 jours d'examen, après un parcours complet de 28 modules.",
    prix: '210 $ le bon, ou 550 $ par an',
    url: 'https://academy.hackthebox.com/preview/certifications/htb-certified-penetration-testing-specialist',
  },
  {
    id: 'oscp',
    nom: 'OSCP+',
    organisme: 'OffSec',
    description: 'Bien plus tard. La plus lourde de cette liste.',
    prix: 'à partir de 1 749 $',
    url: 'https://www.offsec.com/courses/pen-200/',
  },
]

export const CERTIFICATIONS = [PT1, ...AUTRES_CERTIFICATIONS]
