import { semaine } from './modele'

/** Réseau et élévation de privilèges (80 h). */
export const SEMAINES_P3 = [
  semaine(25, 'Se renseigner sans toucher', {
    lun: ['PEN-2', "OSINT : ce qu'une cible dit d'elle-même", { lien: 'tryhackme' }],
    mar: ['PEN-1', "Rédiger périmètre et règles d'engagement pour ton labo"],
    jeu: ['PEN-2', 'OSINT sur toi-même : ce que tu laisses en ligne'],
    sam: [
      'SCR-2',
      'Projet 1 : une liste de cibles autorisées, refus de tout le reste',
      { genre: 'projet' },
    ],
    dim: ['PEN-1', "Ta page type de règles d'engagement"],
  }),
  semaine(26, 'Lire un scan comme un livre', {
    lun: ['PEN-3', 'Types de scans, scripts NSE et discrétion', { lien: 'nmap' }],
    mar: ['PEN-3', 'Comparer cinq réglages de Nmap sur ton labo', { lien: 'nmap' }],
    jeu: ['PEN-3', 'Machine inconnue : tout déduire du seul scan', { lien: 'tryhackme' }],
    sam: ['PEN-3', 'Projet 1 : lancer Nmap, exporter en JSON et en HTML', { genre: 'projet' }],
    dim: ['PEN-3', 'Quelle option Nmap pour quelle question'],
  }),
  semaine(27, 'Interroger chaque service', {
    lun: ['PEN-4', 'SMB, FTP, SSH, SNMP, HTTP : que leur demander', { lien: 'jrPentester' }],
    mar: ['PEN-4', 'Énumérer SMB et FTP', { lien: 'jrPentester' }],
    jeu: ['PEN-4', 'Root-Me, Réseau : SNMP et FTP, sans solution', { lien: 'rootMe' }],
    sam: ['PEN-4', 'Énumérer entièrement une machine du labo et tout noter'],
    dim: ['PEN-4', 'Ta liste de contrôle par service'],
  }),
  semaine(28, "De la CVE à l'exploit", {
    lun: ['PEN-5', 'Lire une CVE : version, condition, impact', { lien: 'nvd' }],
    mar: ['PEN-5', "Vérifier une faille connue du labo sans l'exploiter", { lien: 'kev' }],
    jeu: ['PEN-5', 'Adapter un exploit public à ta cible de labo'],
    sam: ['PEN-5', "Machine facile : d'un service vulnérable à un accès", { lien: 'htb' }],
    dim: ['DEF-2', 'Situer tes techniques dans MITRE ATT&CK', { lien: 'attack' }],
  }),
  semaine(29, 'Avec Metasploit, puis sans', {
    lun: ['PEN-6', 'Modules, charges utiles et sessions', { lien: 'metasploit' }],
    mar: ['PEN-6', 'Exploiter une cible du labo avec Metasploit', { lien: 'metasploit' }],
    jeu: ['PEN-6', 'Refaire la même exploitation à la main'],
    sam: ['PEN-6', 'Machine facile sans Metasploit, notes complètes', { lien: 'tryhackme' }],
    dim: ['PEN-6', 'Ce que Metasploit faisait à ta place'],
  }),
  semaine(30, 'Faire tomber les mots de passe faibles', {
    lun: ['PEN-7', 'En ligne ou hors ligne, empreintes et sel', { lien: 'hashcat' }],
    mar: ['PEN-7', 'Casser des empreintes de ton labo avec Hashcat', { lien: 'hashcat' }],
    jeu: ['PEN-7', 'Attaquer une connexion du labo, puis la bloquer'],
    sam: [null, 'CTF du trimestre, puis ton write-up', { lien: 'ctftime' }],
    dim: ['DEF-1', 'Reconnaître une force brute dans les logs'],
  }),
  semaine(31, 'Devenir root', {
    lun: ['PEN-8', 'SUID, sudo, tâches planifiées, capacités', { lien: 'gtfobins' }],
    mar: ['PEN-8', 'Élévation de privilèges Linux, avec guide', { lien: 'jrPentester' }],
    jeu: ['PEN-8', 'Root-Me, App-Script : trois défis sans solution', { lien: 'rootMe' }],
    sam: ['PEN-8', "Deux machines Linux, de l'accès simple à root", { lien: 'tryhackme' }],
    dim: ['PEN-8', 'Ta méthode pour passer root'],
  }),
  semaine(32, 'Devenir SYSTEM', {
    lun: ['PEN-9', 'Services, jetons et droits Windows', { lien: 'lolbas' }],
    mar: ['PEN-9', 'Élévation de privilèges Windows, avec guide', { lien: 'jrPentester' }],
    jeu: ['PEN-9', 'Un service Windows mal configuré dans ton labo'],
    sam: ['PEN-9', 'Machine Windows complète, sans solution', { lien: 'htb' }],
    dim: ['PEN-9', 'Ta méthode pour passer SYSTEM'],
  }),
  semaine(33, "Atteindre le réseau d'à côté", {
    lun: ['PEN-10', 'Tunnels SSH et proxy SOCKS', { lien: 'ssh' }],
    mar: ['PEN-10', 'Atteindre un second réseau de ton labo', { lien: 'ssh' }],
    jeu: ['REP-3', 'Projet 3 : finir le rapport interne', { genre: 'projet' }],
    sam: ['PEN-10', 'Compromettre une machine seul, du scan au rapport', { lien: 'htb' }],
    dim: ['REP-4', 'Raconter ta machine en 5 minutes, en anglais'],
  }),
]
