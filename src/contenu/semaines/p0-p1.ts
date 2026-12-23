import { semaine } from './modele'

/** Installation (10 h) et révision des fondamentaux (60 h). */
export const SEMAINES_P0_P1 = [
  semaine(1, 'Installer le labo et mesurer ton niveau', {
    lun: ['PEN-1', 'Ce que tu as le droit de tester, et pourquoi le labo reste isolé'],
    mar: [null, 'Installer Kali et une cible vulnérable en réseau host-only', { lien: 'kali' }],
    jeu: [null, 'Prouver que la cible ne voit ni Internet ni le Wi-Fi du campus'],
    sam: [null, 'Diagnostic : un exercice par famille, puis ta note de 0 à 3 partout'],
    dim: [
      'REP-1',
      'Créer ton modèle de fiche et ton dépôt de notes, sans secret',
      { minutes: 100 },
    ],
  }),
  semaine(2, "Retrouver n'importe quoi dans un terminal", {
    lun: ['LIN-1', 'Chemins, redirections et pipes', { lien: 'linuxJourney' }],
    mar: ['LIN-1', 'Bandit, niveaux 0 à 5', { lien: 'bandit' }],
    jeu: ['LIN-1', 'Bandit, niveaux 6 à 10, sans solution', { lien: 'bandit' }],
    sam: ['LIN-2', "Droits, SUID et sudo : casser les droits d'un compte, puis les réparer"],
    dim: ['LIN-1', 'find, grep et redirections'],
  }),
  semaine(3, 'Réparer un Linux en panne', {
    lun: ['LIN-3', 'Processus, services et journaux', { lien: 'linuxJourney' }],
    mar: ['LIN-2', 'Root-Me, App-Script : les défis sur sudo et les droits', { lien: 'rootMe' }],
    jeu: ['LIN-3', 'Un service refuse de démarrer : trouver la cause dans les logs'],
    sam: ['LIN-3', 'Casser trois services du labo, puis les réparer sans recherche web'],
    dim: ['LIN-2', 'Propriétaires, permissions, SUID et sudo'],
  }),
  semaine(4, 'Automatiser avec Bash', {
    lun: ['SCR-1', 'Variables, boucles et codes de retour', { lien: 'bash' }],
    mar: ['SCR-1', 'Un script qui liste comptes, fichiers SUID et services'],
    jeu: ['SCR-1', 'Bandit, niveaux 11 à 16, sans solution', { lien: 'bandit' }],
    sam: ['SCR-1', "Script d'énumération du labo, avec une sortie lisible", { genre: 'projet' }],
    dim: ['LIN-1', 'Reprendre tes fiches Linux et expliquer chacune en 2 minutes'],
  }),
  semaine(5, 'Suivre un paquet de bout en bout', {
    lun: ['NET-1', 'Les couches TCP/IP, du navigateur au serveur', { lien: 'netacad' }],
    mar: ['NET-2', 'Découper des sous-réseaux à la main', { lien: 'sousReseaux' }],
    jeu: ['NET-2', 'Vingt calculs de sous-réseaux, sans outil', { lien: 'sousReseaux' }],
    sam: ['NET-4', 'Capturer une connexion complète et la commenter', { lien: 'wireshark' }],
    dim: ['NET-1', 'TCP/IP en 2 minutes'],
  }),
  semaine(6, 'Parler réseau sans notes', {
    lun: ['NET-3', 'DNS, DHCP et NAT', { lien: 'netacad' }],
    mar: ['PEN-3', 'Scanner ton labo avec Nmap', { lien: 'nmap' }],
    jeu: ['NET-4', 'Root-Me, Réseau : des identifiants en clair', { lien: 'rootMe' }],
    sam: ['NET-3', 'Monter un petit réseau : routeur, VLAN, pare-feu, puis le dessiner'],
    dim: ['NET-3', 'DNS, DHCP, NAT, routage, VLAN et pare-feu'],
  }),
  semaine(7, 'Choisir le bon chiffrement et coder un client', {
    lun: ['CRY-1', 'Hachage, chiffrement symétrique et asymétrique', { lien: 'tryhackme' }],
    mar: ['SCR-2', 'Un client TCP en Python avec socket', { lien: 'socket' }],
    jeu: ['CRY-2', 'Lire trois certificats et repérer un mauvais réglage', { lien: 'reglagesTls' }],
    sam: [
      'SCR-2',
      'Projet 1 : premier scanner de ports et client HTTP',
      { genre: 'projet', lien: 'urllib' },
    ],
    dim: ['CRY-1', 'Quel chiffrement pour quel besoin'],
  }),
  semaine(8, 'Boucler les fondamentaux', {
    lun: ['WIN-1', 'Utilisateurs, services, registre et journaux', { lien: 'powershell' }],
    mar: ['WIN-1', 'Lister comptes, services et événements en PowerShell', { lien: 'powershell' }],
    jeu: ['CRY-2', 'Monter ta propre autorité et un site HTTPS dans le labo'],
    sam: [null, 'Refaire un exercice pour chaque notion encore fragile', { minutes: 60 }],
    dim: ['WIN-1', 'Où regarder en premier sur un Windows'],
  }),
]
