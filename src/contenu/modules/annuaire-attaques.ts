import { q, type Module } from './modele'

export const AD_3: Module = {
  code: 'AD-3',
  promesse:
    'Cartographier un domaine et lire le graphe BloodHound pour trouver le chemin vers l’admin.',
  lecon: [
    'Tu as un compte dans le domaine, même tout simple. Avant d’attaquer, tu **cartographies**. Active Directory est un graphe : des comptes, des machines, des groupes, et des droits qui les relient. **BloodHound** dessine ce graphe et trouve le plus court chemin vers les administrateurs. Sur ton labo (AD-1) uniquement.',
    { titre: 'Un simple compte suffit' },
    'C’est le point qui surprend : un compte **ordinaire** peut lire presque tout l’annuaire. C’est voulu, l’annuaire doit être interrogeable. L’énumération ne demande donc aucun droit d’administrateur, et c’est bien pour ça qu’elle est si utile à l’attaquant.',
    {
      code: `# Depuis Linux, avec un compte quelconque du domaine
nxc smb 192.168.56.10 -u alice -p '...' --users --groups

# Depuis un poste du domaine, en PowerShell
Get-ADUser -Filter * -Properties Description
Get-ADGroupMember 'Admins du domaine'`,
      legende: 'La description d’un compte contient parfois un mot de passe laissé là par erreur',
    },
    { titre: 'Collecter pour BloodHound' },
    'Un **collecteur** interroge l’annuaire et écrit le résultat en JSON. Sous Windows on utilise SharpHound ; depuis Linux, le collecteur Python fait le même travail avec un simple compte.',
    {
      code: `# Depuis Linux
bloodhound-python -u alice -p '...' -d labo.test -ns 192.168.56.10 -c All`,
      legende: 'Tu obtiens des fichiers JSON à importer dans BloodHound CE',
    },
    { titre: 'Lire le graphe' },
    'Dans BloodHound, chaque **nœud** est un compte, une machine ou un groupe. Chaque **arête** est une relation. La requête « Shortest paths to Domain Admins » cherche toute suite d’arêtes qui mène de là où tu es jusqu’aux administrateurs.',
    {
      tableau: {
        entete: ['Arête', 'Ce qu’elle veut dire'],
        lignes: [
          ['`MemberOf`', 'Membre d’un groupe'],
          ['`AdminTo`', 'Administrateur local sur une machine'],
          ['`HasSession`', 'Une session ouverte sur une machine : identité capturable'],
          ['`GenericAll`, `WriteDacl`', 'Contrôle total sur un objet'],
          ['`ForceChangePassword`', 'Peut réinitialiser le mot de passe d’un compte'],
          ['`CanRDP`', 'Peut ouvrir un bureau à distance'],
        ],
      },
    },
    'Un chemin n’est qu’une **suite** de ces arêtes. Exemple : `alice` est `MemberOf` du groupe Support, Support a `GenericAll` sur `bob`, et `bob` est `MemberOf` des Admins du domaine. Trois petits droits mis bout à bout, et `alice` atteint l’administrateur. Tu dérouleras cette chaîne en AD-5.',
    { titre: 'Les chemins les plus parlants' },
    {
      liste: [
        'Marque tes comptes compromis comme **owned** : BloodHound recalcule les chemins depuis eux.',
        'Marque les cibles sensibles en **high value** : tu vois vers quoi tendre.',
        'La requête « Shortest paths from owned principals » part de ce que tu contrôles déjà.',
      ],
    },
    { titre: 'Côté défense' },
    'L’énumération est **dure à bloquer** : lire l’annuaire est un usage prévu. La défense agit donc sur le graphe lui-même : moins de droits d’administration, moins de sessions de comptes privilégiés sur des machines ordinaires, revue des `GenericAll` injustifiés. Et BloodHound est aussi un outil **bleu** : fais-le tourner sur ton labo en défenseur, repère les chemins dangereux et coupe-les avant l’attaquant. Pour les traces, revois AD-6.',
  ],
  astuces: [
    'Un compte ordinaire suffit à tout énumérer : c’est pour ça qu’Active Directory est si exposé.',
    'Marque tes comptes « owned » dans BloodHound : il recalcule aussitôt les chemins possibles.',
    'Fais tourner BloodHound en défenseur sur ton propre labo : coupe les chemins avant de corriger.',
    'Dans ton rapport, recopie le chemin exact. Un graphe dit en une image ce que dix phrases peinent à expliquer (AD-6).',
  ],
  liens: [
    { lien: 'bloodhound', quoi: 'La doc BloodHound CE', competences: ['AD-3'] },
    { lien: 'netexec', quoi: 'Énumérer un domaine avec NetExec', competences: ['AD-3', 'AD-4'] },
    { lien: 'htbAcademy', quoi: 'Les modules AD de HTB Academy', competences: ['AD-3', 'AD-5'] },
    {
      lien: 'goad',
      quoi: 'GOAD, un labo AD volontairement vulnérable',
      competences: ['AD-3', 'AD-5'],
    },
  ],
  quiz: [
    q(
      'Faut-il un compte administrateur pour énumérer un domaine ?',
      'Non, un simple compte suffit',
      [
        'Oui, seul un administrateur peut lire l’annuaire',
        'Oui, sinon aucune requête ne passe le pare-feu',
        'Non, mais il faut un accès physique au contrôleur',
      ],
      'Lire l’annuaire est un usage prévu : un compte ordinaire y a accès, et c’est ce qui rend l’énumération si facile.',
    ),
    q(
      'Que produit un collecteur comme SharpHound ?',
      'Du JSON à importer dans BloodHound',
      [
        'Un rapport PDF prêt à livrer au client',
        'Un exploit tout prêt contre le contrôleur de domaine',
        'La liste des correctifs manquants du domaine',
      ],
      'Le collecteur lit l’annuaire ; BloodHound dessine le graphe à partir de ce JSON.',
    ),
    q(
      'Que représente BloodHound ?',
      'Le domaine comme un graphe',
      [
        'Le trafic réseau en temps réel du domaine',
        'La liste de tous les ports ouverts du domaine',
        'Les journaux de sécurité du contrôleur de domaine',
      ],
      'Des nœuds (comptes, machines, groupes) et des arêtes (les droits qui les relient).',
    ),
    q(
      'Que veut dire l’arête `AdminTo` ?',
      'Administrateur local sur une machine',
      [
        'Membre du groupe des administrateurs du domaine',
        'Une session ouverte sur une machine distante',
        'Le droit de réinitialiser un mot de passe de compte',
      ],
      'C’est un droit local, pas un rôle dans le domaine. Il ouvre souvent un rebond (AD-5).',
    ),
    q(
      'Que cherche la requête « Shortest paths to Domain Admins » ?',
      'Le plus court chemin vers l’admin',
      [
        'La liste de tous les administrateurs du domaine actifs',
        'Les mots de passe en clair des comptes privilégiés',
        'Les sessions actuellement ouvertes sur le contrôleur',
      ],
      'Une suite d’arêtes qui mène d’où tu es jusqu’aux administrateurs du domaine.',
    ),
    q(
      'Pourquoi l’énumération est-elle dure à bloquer ?',
      'Lire l’annuaire est un usage prévu',
      [
        'Parce qu’elle passe toujours par un port chiffré',
        'Parce qu’aucun journal n’enregistre les requêtes LDAP',
        'Parce que le collecteur efface lui-même ses traces',
      ],
      'On agit alors sur le graphe : moins de droits, moins de sessions privilégiées (AD-6).',
    ),
    q(
      'À quoi sert de marquer un compte « owned » ?',
      'BloodHound recalcule les chemins depuis lui',
      [
        'À verrouiller définitivement le compte visé dans l’annuaire',
        'À changer son mot de passe automatiquement',
        'À le cacher des autres pentesteurs',
      ],
      'Tu vois alors où ce compte peut te mener, pas à pas.',
    ),
    q(
      'Qui d’autre que l’attaquant utilise BloodHound ?',
      'Les défenseurs, pour couper les chemins',
      [
        'Personne, c’est un outil strictement réservé à l’attaque',
        'Uniquement les administrateurs de la box Internet',
        'Seulement les auteurs de l’outil eux-mêmes',
      ],
      'Fait tourner en amont, il montre quels chemins dangereux fermer.',
    ),
    q(
      'Que signifie l’arête `HasSession` ?',
      'Une identité capturable sur la machine',
      [
        'Un partage de fichiers ouvert à tout le monde',
        'Une connexion chiffrée vers un site Internet distant',
        'Un service web exposé publiquement sur le poste',
      ],
      'Si un compte privilégié a une session là où tu es admin local, son identité est à portée (AD-5).',
    ),
    q(
      'Comment réduire le graphe d’attaque ?',
      'Moins de droits, moins de sessions privilégiées',
      [
        'En masquant la version du système d’exploitation des postes',
        'En changeant le port d’écoute du contrôleur de domaine',
        'En renommant le compte administrateur par défaut',
      ],
      'Chaque arête en moins est un chemin en moins vers l’administrateur.',
    ),
  ],
}

export const AD_4: Module = {
  code: 'AD-4',
  promesse:
    'Récupérer de quoi casser dans un domaine, par trois voies, et dire comment les fermer.',
  lecon: [
    'Trois attaques classiques partent d’un compte ordinaire et donnent de la matière à casser hors ligne ou un identifiant à réutiliser. Elles reposent toutes sur un secret faible. Revois PEN-7 (en ligne contre hors ligne) et CRY-1 (les empreintes). Ton labo seulement.',
    { titre: 'Kerberoasting' },
    'N’importe quel compte peut demander un **ticket de service** (TGS) pour un compte de service. Une partie du ticket est chiffrée avec l’empreinte du mot de passe de ce compte. Tu demandes le ticket, tu l’emportes hors ligne, tu le casses. Ça marche parce que les comptes de service ont souvent un mot de passe faible et jamais changé.',
    {
      code: `nxc ldap 192.168.56.10 -u alice -p '...' --kerberoasting sortie.txt
# Puis hors ligne (revois PEN-7)
hashcat -m 13100 sortie.txt dico.txt   # ticket RC4
hashcat -m 19700 sortie.txt dico.txt   # ticket AES`,
      legende:
        'Depuis les mises à jour de 2026, les tickets sont en AES par défaut : prévois les deux',
    },
    { titre: 'AS-REP roasting' },
    'Certains comptes ont la **pré-authentification désactivée**. Pour eux, n’importe qui peut demander la première réponse Kerberos, qui contient une part chiffrée avec l’empreinte du mot de passe. On la casse hors ligne, sans même avoir de ticket.',
    {
      code: `nxc ldap 192.168.56.10 -u alice -p '...' --asreproast sortie.txt
hashcat -m 18200 sortie.txt dico.txt`,
    },
    { titre: 'Réutilisation d’identifiants' },
    'Dès que tu casses ou captures un secret, essaie-le **partout**. Soit le même mot de passe sur plusieurs comptes, soit le **passage de l’empreinte** : réutiliser une empreinte NTLM sans connaître le mot de passe en clair.',
    {
      code: `nxc smb 192.168.56.0/24 -u bob -p 'MotCasse1'        # le même partout ?
nxc smb 192.168.56.0/24 -u bob -H <empreinte-NTLM>  # passage de l'empreinte`,
      legende: 'Observé en labo : un mot de passe réutilisé ouvre souvent plus d’une machine',
    },
    { titre: 'Pourquoi ça marche' },
    'Le fil commun des trois : un secret **faible, partagé ou réutilisable**. Kerberos et NTLM ont été pensés pour le confort, pas d’abord pour résister à ces abus. La correction attaque toujours le secret.',
    { titre: 'Côté défense' },
    {
      liste: [
        'Comptes de service → **gMSA** : mot de passe long, aléatoire, changé tout seul.',
        'Réactiver la **pré-authentification** partout où elle manque.',
        'Mots de passe forts et uniques, réutilisation interdite, **Windows LAPS** pour l’admin local.',
        'Forcer **AES**, retirer peu à peu RC4 et NTLM.',
        'Détecter : 4769 (un compte, beaucoup de services), 4768 en pré-auth de type 0, 4624 de type 3 en NTLM (AD-6).',
      ],
    },
  ],
  astuces: [
    'Kerberoasting et AS-REP roasting se cassent hors ligne : aucun verrouillage de compte, aucun bruit (PEN-7).',
    'Un compte de service à mot de passe faible est le gain classique. Le gMSA le ferme.',
    'Le passage de l’empreinte n’a pas besoin du mot de passe en clair. LAPS et moins de NTLM le ferment.',
    'Depuis 2026, AES est le défaut de Kerberos : ne guette pas seulement les tickets RC4 (AD-6).',
  ],
  liens: [
    { lien: 'kerberoasting', quoi: 'Le Kerberoasting expliqué', competences: ['AD-4'] },
    { lien: 'kerberos', quoi: 'Rappel sur Kerberos', competences: ['AD-4', 'AD-2'] },
    { lien: 'hashcat', quoi: 'Casser les empreintes récupérées', competences: ['AD-4', 'PEN-7'] },
    { lien: 'netexec', quoi: 'Lancer les attaques depuis NetExec', competences: ['AD-4'] },
  ],
  quiz: [
    q(
      'Qu’est-ce que le Kerberoasting exploite ?',
      'Un compte de service mal protégé',
      [
        'Une faille connue du contrôleur de domaine',
        'Le chiffrement TLS mal configuré du site web',
        'Un port laissé ouvert sur le pare-feu',
      ],
      'Le ticket est chiffré avec l’empreinte de son mot de passe, souvent faible et jamais changé.',
    ),
    q(
      'Où casse-t-on un ticket Kerberos récupéré ?',
      'Hors ligne, chez soi',
      [
        'En ligne, contre le contrôleur de domaine',
        'Directement sur le serveur de fichiers visé',
        'Sur la page de connexion du site web',
      ],
      'Donc aucun compte verrouillé, aucune trace d’échec : c’est tout l’intérêt (PEN-7).',
    ),
    q(
      'Que vise l’AS-REP roasting ?',
      'Un compte sans pré-authentification',
      [
        'Un compte membre des administrateurs du domaine',
        'Un serveur web qui n’a pas de certificat valide',
        'Une machine à qui il manque un correctif récent',
      ],
      'Sans pré-authentification, la première réponse Kerberos livre une part chiffrée à casser.',
    ),
    q(
      'Qu’est-ce que le passage de l’empreinte ?',
      'Réutiliser une empreinte sans mot de passe',
      [
        'Déchiffrer l’empreinte avec la clé privée du domaine',
        'Envoyer l’empreinte au contrôleur pour qu’il la casse',
        'Transformer l’empreinte en un ticket Kerberos valide',
      ],
      'L’empreinte NTLM suffit à s’authentifier : le mot de passe en clair n’est pas nécessaire.',
    ),
    q(
      'Quel est le fil commun des trois attaques ?',
      'Un secret faible ou réutilisable',
      [
        'Une faille du système d’exploitation Windows',
        'Un port ouvert sur le contrôleur de domaine',
        'Un défaut matériel du serveur de fichiers',
      ],
      'La correction vise toujours le secret : le renforcer, le rendre unique, le faire tourner.',
    ),
    q(
      'Que règle un compte géré (gMSA) ?',
      'Un mot de passe long, changé tout seul',
      [
        'Il supprime complètement le compte de service',
        'Il chiffre les tickets avec une clé publique',
        'Il bloque tout accès réseau au compte visé',
      ],
      'Plus de mot de passe faible et figé à casser : le Kerberoasting perd sa cible.',
    ),
    q(
      'Comment fermer l’AS-REP roasting ?',
      'Réactiver la pré-authentification',
      [
        'Changer le port d’écoute du contrôleur de domaine',
        'Masquer la version exacte de Windows Server',
        'Interdire toute connexion venant d’Internet',
      ],
      'Sans pré-authentification désactivée, il n’y a plus de première réponse à demander.',
    ),
    q(
      'Quelle trace laisse le Kerberoasting ?',
      '4769 : un compte, beaucoup de services',
      [
        '4625 : une connexion refusée sur un poste ordinaire',
        '1102 : le journal de sécurité effacé',
        '4624 : une session réseau en NTLM',
      ],
      'Un compte normal ne demande pas des dizaines de tickets de service en une minute (AD-6).',
    ),
    q(
      'Depuis 2026, quel chiffrement Kerberos est par défaut ?',
      'AES',
      ['RC4', 'DES', 'MD5'],
      'Guetter seulement les tickets RC4 fait désormais manquer bien des Kerberoasting (AD-6).',
    ),
    q(
      'Que faire d’une empreinte cassée dans un domaine ?',
      'L’essayer sur d’autres machines',
      [
        'La publier pour prévenir la communauté',
        'La déchiffrer une seconde fois pour vérifier',
        'La transmettre au contrôleur de domaine',
      ],
      'La réutilisation d’identifiants ouvre souvent plus d’une porte (AD-5).',
    ),
  ],
}

export const AD_5: Module = {
  code: 'AD-5',
  promesse: 'Enchaîner des droits mal réglés pour passer de machine en machine jusqu’à l’admin.',
  lecon: [
    'On prend rarement un domaine par un seul gros trou. Le plus souvent, c’est une **chaîne** de petits défauts, chacun inoffensif isolé. BloodHound (AD-3) dessine la chaîne ; cette leçon la déroule. Ton labo seulement.',
    { titre: 'Les droits qui font mal' },
    {
      tableau: {
        entete: ['Droit', 'Ce qu’il permet'],
        lignes: [
          ['`GenericAll`', 'Tout faire sur l’objet : mot de passe, appartenance…'],
          ['`WriteDacl`', 'Se donner soi-même d’autres droits sur l’objet'],
          ['`ForceChangePassword`', 'Réinitialiser le mot de passe d’un compte'],
          ['`AddMember`', 'S’ajouter à un groupe'],
          ['Admin local partagé', 'La même empreinte ouvre plusieurs postes'],
        ],
      },
    },
    { titre: 'Le mouvement latéral' },
    'Le **mouvement latéral**, c’est passer d’une machine à l’autre en réutilisant des identités. Le cas d’école : tu es admin local sur un poste où un **administrateur du domaine** a laissé une session ouverte. Tu captures son identité et tu t’en sers sur le contrôleur. Dans BloodHound, c’est l’arête `HasSession`.',
    { titre: 'Abuser d’un droit' },
    {
      code: `# alice a ForceChangePassword sur bob (vu dans BloodHound)
Set-ADAccountPassword -Identity bob -Reset -NewPassword (Read-Host -AsSecureString)
# bob est admin local sur SRV01 : on y rebondit
nxc smb SRV01 -u bob -p 'NouveauMotDePasse'`,
      legende:
        'En labo, tu notes le nouveau mot de passe pour pouvoir tout remettre en état ensuite',
    },
    { titre: 'Se déplacer' },
    'Avec un identifiant valide, des outils exécutent une commande sur une machine distante. Chaque saut laisse une trace (un 4624 de type 3).',
    {
      code: `nxc smb SRV01 -u bob -p '...' -x 'whoami'   # exécuter à distance`,
    },
    { titre: 'La chaîne complète (exemple de labo)' },
    {
      liste: [
        '`alice`, compte ordinaire…',
        '…a `ForceChangePassword` sur `bob`, qu’elle réinitialise.',
        '`bob` est admin local sur `SRV01`, où `alice` rebondit.',
        'Un administrateur du domaine a une session ouverte sur `SRV01`.',
        'Son identité est capturée, et sert à atteindre `DC01`.',
      ],
    },
    { titre: 'Côté défense' },
    {
      liste: [
        'Revoir les droits sur les objets : `GenericAll` et `WriteDacl` doivent être rares et justifiés.',
        '**Cloisonner** (tiering) : un compte privilégié ne se connecte jamais sur une machine ordinaire. L’arête `HasSession` disparaît.',
        '**Windows LAPS** : un admin local unique par machine, donc plus d’empreinte partagée.',
        'Détecter : 4728 (ajout à un groupe), 4624 de type 3 en NTLM entre deux postes, réinitialisations de mots de passe (AD-6).',
      ],
    },
    'Dans ton rapport, **dessine la chaîne**. Chaque maillon a sa propre correction, et couper un seul maillon brise souvent tout le chemin : c’est le correctif le moins cher à proposer.',
  ],
  astuces: [
    'Pense chaîne, pas trou unique. BloodHound (AD-3) la dessine, tu la déroules maillon par maillon.',
    'L’arête la plus dangereuse est souvent une session privilégiée sur une machine ordinaire : le cloisonnement la coupe.',
    'Couper un seul maillon brise tout le chemin : c’est le correctif le moins cher à recommander.',
    'Chaque rebond laisse une trace (un 4624 de type 3). Sache ce que tu verrais côté défense (AD-6).',
  ],
  liens: [
    { lien: 'bloodhound', quoi: 'Lire et suivre un chemin', competences: ['AD-5', 'AD-3'] },
    { lien: 'netexec', quoi: 'Rebondir d’une machine à l’autre', competences: ['AD-5'] },
    {
      lien: 'attackReseau',
      quoi: 'Le mouvement latéral chez MITRE ATT&CK',
      competences: ['AD-5', 'DEF-2'],
    },
    { lien: 'goad', quoi: 'S’entraîner sur GOAD', competences: ['AD-5'] },
  ],
  quiz: [
    q(
      'Comment se présente le plus souvent un chemin vers l’admin ?',
      'Une chaîne de petits défauts',
      [
        'Une seule grosse faille du contrôleur de domaine',
        'Un port laissé ouvert sur le serveur de fichiers',
        'Un mot de passe administrateur resté par défaut',
      ],
      'Chaque maillon paraît inoffensif seul ; c’est leur enchaînement qui mène à l’administrateur.',
    ),
    q(
      'Que permet le droit `GenericAll` sur un objet ?',
      'Tout faire sur cet objet',
      [
        'Lire seulement sa description publique',
        'Se connecter en bureau à distance au poste',
        'Changer le port du service associé',
      ],
      'Changer son mot de passe, l’ajouter à un groupe… : c’est un contrôle total.',
    ),
    q(
      'Qu’est-ce que le mouvement latéral ?',
      'Passer d’une machine à l’autre',
      [
        'Augmenter ses droits sur la même machine',
        'Scanner tout le réseau en une seule passe',
        'Effacer les journaux du contrôleur de domaine',
      ],
      'On réutilise des identités de machine en machine, jusqu’à une cible intéressante.',
    ),
    q(
      'Pourquoi une session d’admin sur un poste ordinaire est-elle dangereuse ?',
      'Son identité peut y être capturée',
      [
        'Elle ralentit fortement le poste de travail visé',
        'Elle ouvre automatiquement un port vers Internet',
        'Elle désactive le pare-feu du poste',
      ],
      'Qui est admin local sur ce poste peut s’emparer de cette identité (arête `HasSession`).',
    ),
    q(
      'Que montre l’arête `HasSession` de BloodHound ?',
      'Une session ouverte sur une machine',
      [
        'Le droit d’ajouter un membre à un groupe du domaine',
        'Un partage de fichiers accessible à tout le monde',
        'Un service web exposé publiquement sur la machine',
      ],
      'Elle relie un compte à la machine où il est connecté : une identité à portée.',
    ),
    q(
      'Que permet le droit `ForceChangePassword` ?',
      'Réinitialiser le mot de passe d’un compte',
      [
        'Lire tous les anciens mots de passe du compte visé',
        'Supprimer définitivement le compte visé',
        'Chiffrer le mot de passe actuel du compte',
      ],
      'On prend la main sur le compte, puis on rebondit là où il a des droits.',
    ),
    q(
      'Quelle défense casse l’arête `HasSession` ?',
      'Le cloisonnement (tiering)',
      [
        'Changer le port d’écoute des services internes',
        'Masquer la version du système d’exploitation',
        'Allonger les mots de passe des utilisateurs',
      ],
      'Un compte privilégié qui ne se connecte jamais sur un poste ordinaire n’y laisse plus de session.',
    ),
    q(
      'Que règle Windows LAPS pour le mouvement latéral ?',
      'Un admin local unique par machine',
      [
        'Un seul mot de passe partagé mais plus long',
        'Le chiffrement des disques de chaque poste',
        'La fermeture du port 445 sur les postes',
      ],
      'Plus d’empreinte d’admin local commune : une machine prise n’ouvre plus les autres.',
    ),
    q(
      'Quelle trace laisse un rebond en NTLM entre deux postes ?',
      '4624 de type 3',
      [
        '1102 : le journal de sécurité effacé',
        '4768 avec une pré-authentification de type 0',
        '4728 : un ajout à un groupe sensible',
      ],
      'Une session réseau de machine à machine : la forme à repérer côté défense (AD-6).',
    ),
    q(
      'Quel est le correctif le moins cher à recommander ?',
      'Couper un seul maillon du chemin',
      [
        'Reconstruire tout le domaine depuis zéro',
        'Changer tous les mots de passe du domaine',
        'Isoler le réseau entier d’Internet',
      ],
      'Un maillon coupé suffit souvent à briser tout le chemin vers l’administrateur.',
    ),
  ],
}
