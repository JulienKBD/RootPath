# Feuille de route pentest : version 2

Rédigée le 23 décembre 2026. Prix et contenus vérifiés à cette date quand c'est indiqué : à recontrôler avant d'acheter.

**Cadre :** début le 4 janvier 2027, 9 h par semaine, objectif pentest. Échange à Taïwan jusqu'au 7 juin 2027, puis Paris. Stage l'an prochain, sans urgence. Ordinateur avec 32 Go de RAM.

**Priorité :** des compétences solides avant toute certification. Les bases sont connues : il s'agit de les réviser jusqu'à savoir les expliquer sans notes.

---

## 0. Les règles avant tout

- Tu ne testes **que** tes propres machines, les plateformes prévues pour (TryHackMe, HTB, Root-Me, PortSwigger) ou un périmètre avec **autorisation écrite**.
- En France, l'accès frauduleux à un système est un délit (article 323-1 du Code pénal). Taïwan le sanctionne aussi.
- Ton labo reste isolé (réseau « host-only » ou interne) : aucune machine vulnérable exposée sur Internet ou sur le Wi-Fi du campus.
- Rien de sensible sur GitHub : ni identifiants, ni tokens, ni données réelles.

## 1. Ton budget temps

45 semaines de travail × 9 h ≈ **400 h**, et 7 semaines de marge (examens, vacances, voyages, imprévus). Sur ces 400 h, vise environ **60 % en pratique**, soit 240 h.

### Semaine type (9 h)

| Jour | Durée | Activité |
|---|---|---|
| Lundi | 1 h | Leçon |
| Mardi | 1 h 30 | Lab guidé |
| Jeudi | 1 h 30 | Lab sans solution |
| Samedi | 4 h | Lab ou projet |
| Dimanche | 1 h | Fiche, mise à jour des compétences, veille |

Semaine chargée : **mode minimum de 3 h** (un lab de 2 h et 1 h de révision). Ne rattrape pas en doublant la suivante.

## 2. Le calendrier

| Phase | Semaines | Période indicative | Heures | Jalon |
|---|---|---|---|---|
| P0 Installation et diagnostic | 1 | début janvier | 10 | Labo prêt, niveau mesuré |
| P1 Révision des fondamentaux | 2 à 8 | janvier à février | 60 | Chaque notion expliquée sans notes |
| P2 Web et API | 9 à 20 | mars à mi-mai | 110 | Premier audit web |
| Pause déménagement | 22 à 24 | juin | 0 | Retour à Paris |
| P3 Réseau et élévation de privilèges | 25 à 33 | fin juin à août | 80 | Première machine compromise seul |
| P4 Windows et Active Directory | 34 à 41 | fin août à mi-octobre | 70 | Labo AD audité |
| P5 Consolidation | 42 à 47 | mi-octobre à novembre | 50 | Examen blanc réussi avec rapport |
| P6 Portfolio et stage | 48 à 52 | décembre | 20 | CV et rapport prêts |

La semaine 21 reste libre (marge). Les mois sont indicatifs : on avance quand les compétences sont acquises. Prépare ton CV plus tôt si une offre de stage se présente.

### Savoir expliquer (surtout en P1)

1. Explique la notion à voix haute en 2 minutes, sans notes.
2. Réponds à un quiz court.
3. Revois-la à J+1, J+7 puis J+30.

Si les trois passent, la compétence reçoit la mention « je sais l'expliquer ».

## 3. Les compétences à cocher

### Comment noter

| Niveau | Signification |
|---|---|
| 0 | Pas vu |
| 1 | Je comprends et je sais l'expliquer |
| 2 | Je l'ai fait avec un guide |
| 3 | Je l'ai fait seul, sur une cible nouvelle, avec une preuve (note, script, capture) |

Une compétence est **acquise** au niveau 3. Au bout de 4 semaines, refais un exercice : si tu bloques, elle redescend à 2.

Chaque ligne ci-dessous indique le critère du niveau 3.

### P1 Fondamentaux

- [ ] **LIN-1** Shell et fichiers : retrouver une information avec `find`, `grep`, pipes et redirections
- [ ] **LIN-2** Droits : expliquer et corriger propriétaires, permissions, SUID, sudo
- [ ] **LIN-3** Services, processus, logs : diagnostiquer un service en panne
- [ ] **NET-1** Modèle TCP/IP : suivre une requête du navigateur au serveur
- [ ] **NET-2** Adressage : calculer des sous-réseaux sans outil
- [ ] **NET-3** DNS, DHCP, NAT, routage, VLAN, pare-feu : dessiner et expliquer un petit réseau
- [ ] **NET-4** Wireshark : retrouver une connexion et des données en clair dans une capture
- [ ] **SCR-1** Bash : automatiser une énumération simple
- [ ] **SCR-2** Python : écrire un client réseau et un client HTTP
- [ ] **CRY-1** Hachage, chiffrement symétrique et asymétrique : choisir le bon pour un besoin donné
- [ ] **CRY-2** TLS, certificats, PKI : lire un certificat et repérer une mauvaise configuration
- [ ] **WIN-1** Bases Windows et PowerShell : utilisateurs, services, registre, journaux

### P2 Web et API (OWASP Top 10:2025)

- [ ] **WEB-1** HTTP, cookies, sessions, CORS : expliquer une requête complète
- [ ] **WEB-2** Burp Suite : intercepter, rejouer et modifier des requêtes
- [ ] **WEB-3** Contrôle d'accès (IDOR, élévation) : trouver et corriger
- [ ] **WEB-4** Mauvaise configuration : repérer et corriger
- [ ] **WEB-5** Dépendances et chaîne d'approvisionnement : auditer un projet
- [ ] **WEB-6** Injections (SQL, commandes) : exploiter à la main puis corriger
- [ ] **WEB-7** XSS et CSRF : démontrer l'impact et corriger
- [ ] **WEB-8** Authentification et JWT : casser une implémentation faible
- [ ] **WEB-9** SSRF, envoi de fichiers, traversée de répertoires : exploiter en lab
- [ ] **WEB-10** API : tester une API à partir de sa documentation
- [ ] **WEB-11** Conception et gestion des erreurs : faire une modélisation des menaces
- [ ] **WEB-12** Méthode : dérouler un audit avec l'OWASP WSTG

### P3 Réseau et élévation de privilèges

- [ ] **PEN-1** Cadrage : rédiger périmètre et règles d'engagement
- [ ] **PEN-2** Reconnaissance et OSINT sur une cible autorisée
- [ ] **PEN-3** Nmap : choisir ses options et interpréter les résultats
- [ ] **PEN-4** Énumération de services (SMB, FTP, SSH, SNMP, HTTP)
- [ ] **PEN-5** Vulnérabilités connues : lire une CVE, vérifier, adapter un exploit
- [ ] **PEN-6** Metasploit, et la même exploitation sans lui
- [ ] **PEN-7** Mots de passe : attaques en ligne et hors ligne
- [ ] **PEN-8** Élévation de privilèges Linux
- [ ] **PEN-9** Élévation de privilèges Windows
- [ ] **PEN-10** Pivot et tunnels : atteindre un second réseau

### P4 Active Directory

- [ ] **AD-1** Monter un domaine : utilisateurs, groupes, GPO
- [ ] **AD-2** Kerberos et NTLM : expliquer l'authentification
- [ ] **AD-3** Énumération et lecture d'un graphe BloodHound
- [ ] **AD-4** Kerberoasting, AS-REP roasting, réutilisation d'identifiants
- [ ] **AD-5** Droits mal configurés et mouvement latéral
- [ ] **AD-6** Pour chaque attaque : la détection dans les journaux et la correction

### Transversal (toute l'année)

- [ ] **REP-1** Tenir des notes reproductibles
- [ ] **REP-2** Évaluer la gravité avec CVSS et argumenter l'impact métier
- [ ] **REP-3** Écrire un rapport : synthèse, preuves, corrections
- [ ] **REP-4** Présenter un résultat à l'oral, en français et en anglais
- [ ] **DEF-1** Lire des logs et reconnaître sa propre attaque
- [ ] **DEF-2** Situer une technique dans MITRE ATT&CK
- [ ] **VEI-1** Résumer une vulnérabilité récente en 5 lignes, une fois par semaine

## 4. Leçons et labs par phase

| Phase | Leçons | Pratique |
|---|---|---|
| P0, P1 | [Linux Journey](https://labex.io/linuxjourney), Cisco Networking Academy, TryHackMe | OverTheWire Bandit, Root-Me |
| P2 | [PortSwigger Web Security Academy](https://portswigger.net/web-security), OWASP WSTG | Labs PortSwigger, OWASP Juice Shop |
| P3 | TryHackMe [Jr Penetration Tester](https://tryhackme.com/path/outline/jrpenetrationtester) | Machines TryHackMe et HTB, Root-Me |
| P4 | Modules AD de TryHackMe ou HTB Academy | Ton labo, puis GOAD si ta machine suit |
| P5 | Révision de tes fiches | Examens blancs chronométrés |

Le parcours Jr Penetration Tester annonce 18 modules, 98 labs et environ 95 h. Il est réparti sur P2 à P4, pas à finir d'un bloc.

## 5. Les projets

| Projet | Phase | Livrable | Terminé quand |
|---|---|---|---|
| 1. Outil de reconnaissance (Python, Nmap) | P1, P3 | Code, tests, export JSON et HTML | Refuse toute cible hors d'une liste autorisée ; un tiers peut l'installer avec le README |
| 2. Audit et correction d'une appli web | P2 | Rapport et correctifs | 5 vulnérabilités prouvées, corrigées, revérifiées |
| 3. Audit de MiddleCloud (avec l'accord de l'équipe) | P2, P3 | Modèle de menaces et rapport interne | Les secrets, l'authentification et l'API sont passés en revue |
| 4. Labo Active Directory et rapport final | P4, P6 | Rapport de pentest anonymisé | Chaque faille a preuve, gravité, correction et détection |

Ne publie pas les failles de MiddleCloud tant qu'elles ne sont pas corrigées et que l'équipe n'a pas donné son accord.

Ajoute 1 CTF par trimestre et des write-ups (uniquement de défis terminés ou retirés, selon les règles de la plateforme).

## 6. Certifications (plus tard)

Aucun achat prévu avant que les compétences soient solides.

| Certification | Ce que c'est | Prix repéré (décembre 2026) |
|---|---|---|
| **PT1** (TryHackMe), à viser en premier | Examen pratique de 48 h : web, réseau, AD et rapport | 349 $ (301 €), une reprise incluse |
| eJPT (INE), alternative | Pratique, 48 h, 45 questions, valable 3 ans | environ 249 $ |
| HTB CPTS, ensuite | 10 jours ; 100 % d'un parcours de 28 modules requis | voucher 210 $, ou Silver annuel 550 $ |
| OSCP+ (OffSec), bien plus tard | La plus lourde de cette liste | à partir de 1 749 $ |

**Condition de déblocage de PT1 :** 100 % des compétences P1 à P4 au niveau 3, et un examen blanc réussi avec rapport.

## 7. Cahier des charges du site

### En une phrase

Un intranet d'apprentissage personnel et gamifié. Il ne lance aucune room ni CTF : il suit la progression et renvoie vers les bonnes plateformes.

### Direction artistique

- Inspiration TryHackMe et Hack The Box, avec une identité propre (ni leurs logos ni leurs mascottes)
- Thème sombre par défaut, thème clair au choix
- Un vert « terminal » pour les actions et la progression
- Police à chasse fixe réservée aux étiquettes et aux chiffres
- Simple, moderne, reposant : peu d'effets, beaucoup d'air

### Pages

1. **Tableau de bord** : mission de la semaine, niveau, XP, série, courbe prévue et réelle
2. **Parcours** : phases sous forme d'arbre de compétences à débloquer
3. **Module** : leçon, tips, quiz, tâches, boutons « Faire cette room » avec les compétences visées
4. **Tâches** : planning sur plusieurs mois, avec deux cases distinctes « fait » et « appris »
5. **Badges et certifications** : débloqués, en cours, verrouillés
6. **Veille** : titres, court résumé, lien vers la source, « à lire » et « lu »
7. **Journal** : notes et blocages

### Gamification

| Action | XP |
|---|---|
| Tâche faite | 10 |
| Compétence au niveau 3 | 50 |
| « Je sais l'expliquer » | 30 |
| Projet terminé | 200 |

Les badges récompensent des preuves (une phase finie, un projet, 4 semaines régulières). Le mode minimum de 3 h conserve la série.

### Veille

Flux RSS en priorité : [CERT-FR](https://cert.cyber.gouv.fr/flux-rss/), [CISA](https://www.cisa.gov/cybersecurity-advisories/all.xml), [PortSwigger Research](https://portswigger.net/research). Pas de copie d'articles entiers : titre, court résumé et lien.

### Contenu

Leçons et tips rédigés pour toi, plus des liens vers les cours officiels. Chaque lien de room est vérifié avant d'être ajouté.

### Technique (proposition, à valider)

Application web à toi (code sur GitHub), connexion obligatoire, base de données, utilisable sur ordinateur et téléphone. Ce développement ne compte pas dans les 400 h.

### Ordre de construction

1. Tableau de bord, parcours, compétences et tâches
2. Modules, leçons et quiz
3. Badges, certifications et courbes
4. Veille automatique
