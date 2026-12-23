import type { PhaseId } from './phases'

export type Branche = {
  id: string
  /** null : transversale, travaillée toute l'année. */
  phase: PhaseId | null
  nom: string
  codes: string[]
}

export type Competence = {
  code: string
  titre: string
  /** Ce qu'il faut savoir faire seul pour atteindre le niveau 3. */
  critere: string
}

/** Textes de la feuille de route, section 3. */
export const COMPETENCES: Competence[] = [
  {
    code: 'LIN-1',
    titre: 'Shell et fichiers',
    critere: 'Retrouver une information avec find, grep, pipes et redirections.',
  },
  {
    code: 'LIN-2',
    titre: 'Droits',
    critere: 'Expliquer et corriger propriétaires, permissions, SUID, sudo.',
  },
  {
    code: 'LIN-3',
    titre: 'Services, processus, logs',
    critere: 'Diagnostiquer un service en panne.',
  },
  {
    code: 'NET-1',
    titre: 'Modèle TCP/IP',
    critere: 'Suivre une requête du navigateur au serveur.',
  },
  { code: 'NET-2', titre: 'Adressage', critere: 'Calculer des sous-réseaux sans outil.' },
  {
    code: 'NET-3',
    titre: 'DNS, DHCP, NAT, routage, VLAN',
    critere: 'Dessiner et expliquer un petit réseau, pare-feu compris.',
  },
  {
    code: 'NET-4',
    titre: 'Wireshark',
    critere: 'Retrouver une connexion et des données en clair dans une capture.',
  },
  { code: 'SCR-1', titre: 'Bash', critere: 'Automatiser une énumération simple.' },
  { code: 'SCR-2', titre: 'Python', critere: 'Écrire un client réseau et un client HTTP.' },
  {
    code: 'CRY-1',
    titre: 'Hachage et chiffrement',
    critere: 'Choisir le bon entre hachage, symétrique et asymétrique pour un besoin donné.',
  },
  {
    code: 'CRY-2',
    titre: 'TLS, certificats, PKI',
    critere: 'Lire un certificat et repérer une mauvaise configuration.',
  },
  {
    code: 'WIN-1',
    titre: 'Bases Windows et PowerShell',
    critere: 'Utilisateurs, services, registre, journaux.',
  },

  {
    code: 'WEB-1',
    titre: 'HTTP, cookies, sessions, CORS',
    critere: 'Expliquer une requête complète.',
  },
  {
    code: 'WEB-2',
    titre: 'Burp Suite',
    critere: 'Intercepter, rejouer et modifier des requêtes.',
  },
  {
    code: 'WEB-3',
    titre: "Contrôle d'accès",
    critere: 'Trouver et corriger un IDOR et une élévation.',
  },
  { code: 'WEB-4', titre: 'Mauvaise configuration', critere: 'Repérer et corriger.' },
  {
    code: 'WEB-5',
    titre: "Dépendances et chaîne d'approvisionnement",
    critere: 'Auditer un projet.',
  },
  {
    code: 'WEB-6',
    titre: 'Injections',
    critere: 'Exploiter SQL et commandes à la main, puis corriger.',
  },
  { code: 'WEB-7', titre: 'XSS et CSRF', critere: "Démontrer l'impact et corriger." },
  {
    code: 'WEB-8',
    titre: 'Authentification et JWT',
    critere: 'Casser une implémentation faible.',
  },
  {
    code: 'WEB-9',
    titre: 'SSRF, fichiers, répertoires',
    critere: 'Exploiter en lab SSRF, envoi de fichiers et traversée de répertoires.',
  },
  { code: 'WEB-10', titre: 'API', critere: 'Tester une API à partir de sa documentation.' },
  {
    code: 'WEB-11',
    titre: 'Conception et gestion des erreurs',
    critere: 'Faire une modélisation des menaces.',
  },
  { code: 'WEB-12', titre: 'Méthode', critere: "Dérouler un audit avec l'OWASP WSTG." },

  {
    code: 'PEN-1',
    titre: 'Cadrage',
    critere: "Rédiger périmètre et règles d'engagement.",
  },
  {
    code: 'PEN-2',
    titre: 'Reconnaissance et OSINT',
    critere: 'Sur une cible autorisée.',
  },
  {
    code: 'PEN-3',
    titre: 'Nmap',
    critere: 'Choisir ses options et interpréter les résultats.',
  },
  {
    code: 'PEN-4',
    titre: 'Énumération de services',
    critere: 'SMB, FTP, SSH, SNMP, HTTP.',
  },
  {
    code: 'PEN-5',
    titre: 'Vulnérabilités connues',
    critere: 'Lire une CVE, vérifier, adapter un exploit.',
  },
  {
    code: 'PEN-6',
    titre: 'Metasploit',
    critere: 'Exploiter avec, puis refaire la même exploitation sans lui.',
  },
  { code: 'PEN-7', titre: 'Mots de passe', critere: 'Attaques en ligne et hors ligne.' },
  {
    code: 'PEN-8',
    titre: 'Élévation de privilèges Linux',
    critere: "Passer root seul sur une machine que tu n'as jamais vue.",
  },
  {
    code: 'PEN-9',
    titre: 'Élévation de privilèges Windows',
    critere: "Passer SYSTEM seul sur une machine que tu n'as jamais vue.",
  },
  { code: 'PEN-10', titre: 'Pivot et tunnels', critere: 'Atteindre un second réseau.' },

  { code: 'AD-1', titre: 'Monter un domaine', critere: 'Utilisateurs, groupes, GPO.' },
  { code: 'AD-2', titre: 'Kerberos et NTLM', critere: "Expliquer l'authentification." },
  {
    code: 'AD-3',
    titre: 'Énumération et BloodHound',
    critere: "Énumérer un domaine et lire un graphe d'attaque.",
  },
  {
    code: 'AD-4',
    titre: "Attaques d'identifiants",
    critere: "Kerberoasting, AS-REP roasting, réutilisation d'identifiants.",
  },
  {
    code: 'AD-5',
    titre: 'Droits et mouvement latéral',
    critere: 'Exploiter des droits mal configurés pour changer de machine.',
  },
  {
    code: 'AD-6',
    titre: 'Détecter et corriger',
    critere: 'Pour chaque attaque : la détection dans les journaux et la correction.',
  },

  { code: 'REP-1', titre: 'Notes', critere: 'Tenir des notes reproductibles.' },
  {
    code: 'REP-2',
    titre: 'Gravité',
    critere: "Évaluer avec CVSS et argumenter l'impact métier.",
  },
  {
    code: 'REP-3',
    titre: 'Rapport',
    critere: 'Écrire synthèse, preuves et corrections.',
  },
  {
    code: 'REP-4',
    titre: 'Oral',
    critere: 'Présenter un résultat en français et en anglais.',
  },
  {
    code: 'DEF-1',
    titre: 'Lire des logs',
    critere: 'Reconnaître sa propre attaque.',
  },
  {
    code: 'DEF-2',
    titre: 'MITRE ATT&CK',
    critere: 'Situer une technique dans la matrice.',
  },
  {
    code: 'VEI-1',
    titre: 'Veille',
    critere: 'Résumer une vulnérabilité récente en 5 lignes, une fois par semaine.',
  },
]

/** Les branches de l'arbre, dans l'ordre où on les travaille. */
export const BRANCHES: Branche[] = [
  { id: 'linux', phase: 'P1', nom: 'Linux', codes: ['LIN-1', 'LIN-2', 'LIN-3'] },
  { id: 'reseau', phase: 'P1', nom: 'Réseau', codes: ['NET-1', 'NET-2', 'NET-3', 'NET-4'] },
  { id: 'scripts', phase: 'P1', nom: 'Scripts', codes: ['SCR-1', 'SCR-2'] },
  { id: 'crypto', phase: 'P1', nom: 'Cryptographie', codes: ['CRY-1', 'CRY-2'] },
  { id: 'windows', phase: 'P1', nom: 'Windows', codes: ['WIN-1'] },

  { id: 'web-bases', phase: 'P2', nom: 'Bases du web', codes: ['WEB-1', 'WEB-2'] },
  { id: 'web-acces', phase: 'P2', nom: 'Accès et réglages', codes: ['WEB-3', 'WEB-4', 'WEB-5'] },
  { id: 'web-injections', phase: 'P2', nom: 'Injections', codes: ['WEB-6', 'WEB-7'] },
  { id: 'web-serveur', phase: 'P2', nom: 'Identité et serveur', codes: ['WEB-8', 'WEB-9'] },
  { id: 'web-methode', phase: 'P2', nom: 'API et méthode', codes: ['WEB-10', 'WEB-11', 'WEB-12'] },

  { id: 'pen-preparer', phase: 'P3', nom: 'Préparer', codes: ['PEN-1', 'PEN-2'] },
  { id: 'pen-explorer', phase: 'P3', nom: 'Explorer', codes: ['PEN-3', 'PEN-4'] },
  { id: 'pen-exploiter', phase: 'P3', nom: 'Exploiter', codes: ['PEN-5', 'PEN-6', 'PEN-7'] },
  { id: 'pen-progresser', phase: 'P3', nom: 'Progresser', codes: ['PEN-8', 'PEN-9', 'PEN-10'] },

  { id: 'ad-comprendre', phase: 'P4', nom: 'Comprendre', codes: ['AD-1', 'AD-2'] },
  { id: 'ad-attaquer', phase: 'P4', nom: 'Attaquer', codes: ['AD-3', 'AD-4', 'AD-5'] },
  { id: 'ad-defendre', phase: 'P4', nom: 'Défendre', codes: ['AD-6'] },

  { id: 'rapport', phase: null, nom: 'Rapport', codes: ['REP-1', 'REP-2', 'REP-3', 'REP-4'] },
  { id: 'defense', phase: null, nom: 'Défense', codes: ['DEF-1', 'DEF-2'] },
  { id: 'veille', phase: null, nom: 'Veille', codes: ['VEI-1'] },
]

export const TOUS_LES_CODES = COMPETENCES.map((competence) => competence.code)

const parCode = new Map(COMPETENCES.map((competence) => [competence.code, competence]))

export const competence = (code: string): Competence | undefined => parCode.get(code)

/** Codes des compétences d'une phase. null : les transversales. */
export const codesDeLaPhase = (phase: PhaseId | null): string[] =>
  BRANCHES.filter((branche) => branche.phase === phase).flatMap((branche) => branche.codes)
