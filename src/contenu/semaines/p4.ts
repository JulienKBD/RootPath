import { semaine } from './modele'

/** Windows et Active Directory (70 h). Toutes les attaques visent ton labo ou GOAD. */
export const SEMAINES_P4 = [
  semaine(34, 'Monter ton domaine', {
    lun: ['AD-1', 'Domaine, forêt, contrôleur, GPO', { lien: 'adds' }],
    mar: ['AD-1', "Installer un contrôleur de domaine d'évaluation", { lien: 'evaluation' }],
    jeu: ['AD-1', 'Créer utilisateurs, groupes et GPO en PowerShell'],
    sam: ['AD-1', 'Projet 4 : un serveur et deux postes', { genre: 'projet', lien: 'evaluation' }],
    dim: ['AD-1', "Dessiner ton domaine et l'expliquer"],
  }),
  semaine(35, 'Comprendre les tickets', {
    lun: ['AD-2', 'Kerberos pas à pas', { lien: 'kerberos' }],
    mar: ['AD-2', 'Observer Kerberos et NTLM dans Wireshark', { lien: 'wireshark' }],
    jeu: ['AD-2', 'Retrouver chaque étape dans les journaux', { lien: 'evenements' }],
    sam: ['WIN-1', 'Durcir un poste du domaine avec des GPO'],
    dim: ['AD-2', 'Kerberos et NTLM, 2 minutes chacun'],
  }),
  semaine(36, 'Cartographier le domaine', {
    lun: ['AD-3', "Ce qu'un simple utilisateur lit dans l'annuaire", { lien: 'tryhackme' }],
    mar: ['AD-3', 'Collecter et lire un premier graphe', { lien: 'bloodhound' }],
    jeu: ['AD-3', "Trouver le plus court chemin vers l'administrateur", { lien: 'bloodhound' }],
    sam: ['AD-3', 'Projet 4 : ajouter des failles réalistes, puis énumérer', { genre: 'projet' }],
    dim: ['AD-3', "Lire un graphe d'attaque"],
  }),
  semaine(37, 'Demander des tickets de trop', {
    lun: ['AD-4', 'Kerberoasting et AS-REP roasting', { lien: 'attack' }],
    mar: ['AD-4', 'Kerberoasting sur ton domaine'],
    jeu: ['AD-4', 'AS-REP roasting, sans guide'],
    sam: ['AD-4', 'Réutiliser des identifiants pour changer de machine'],
    dim: ['AD-6', 'Détecter et corriger ces deux attaques', { lien: 'evenements' }],
  }),
  semaine(38, 'Exploiter des droits trop larges', {
    lun: ['AD-5', 'Droits délégués et mouvement latéral', { lien: 'htbAcademy' }],
    mar: ['AD-5', "Abuser d'un droit mal configuré du labo", { lien: 'bloodhound' }],
    jeu: ['AD-5', "Passer d'un poste au serveur, sans guide"],
    sam: ['AD-5', 'Une machine Active Directory complète', { lien: 'tryhackme' }],
    dim: ['AD-5', 'Chaque droit abusé et sa correction'],
  }),
  semaine(39, "Voir l'attaque côté défense", {
    lun: ['AD-6', 'Les événements Windows à surveiller', { lien: 'evenements' }],
    mar: ['AD-6', 'Retrouver ton Kerberoasting dans les journaux', { lien: 'evenements' }],
    jeu: ['DEF-1', 'Rejouer une attaque et la raconter avec les seuls logs'],
    sam: ['AD-6', 'Projet 4 : détection et correction de chaque attaque', { genre: 'projet' }],
    dim: ['DEF-2', 'Relier tes attaques AD à MITRE ATT&CK', { lien: 'attack' }],
  }),
  semaine(40, 'Attaquer un domaine inconnu', {
    lun: ['AD-4', 'Relire tes fiches AD et écrire ta méthode'],
    mar: ['AD-3', 'Installer GOAD, ou un second domaine plus léger', { lien: 'goad' }],
    jeu: ['AD-4', 'GOAD : un premier compte compromis', { lien: 'goad' }],
    sam: ['AD-5', 'GOAD : aller le plus loin possible en 4 h', { lien: 'goad' }],
    dim: ['REP-1', 'Nettoyer et compléter tes notes AD'],
  }),
  semaine(41, 'Auditer ton labo de bout en bout', {
    lun: ['PEN-1', "Projet 4 : cadrer l'audit du domaine"],
    mar: ['AD-3', 'Projet 4 : énumération complète, avec preuves', { genre: 'projet' }],
    jeu: ['AD-5', "Projet 4 : le chemin jusqu'à l'administrateur", { genre: 'projet' }],
    sam: ['REP-3', 'Projet 4 : premier jet du rapport', { genre: 'projet', lien: 'cvss' }],
    dim: ['REP-4', "Présenter le chemin d'attaque en 5 minutes"],
  }),
]
