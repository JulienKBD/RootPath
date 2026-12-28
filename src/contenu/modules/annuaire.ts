import { q, type Module } from './modele'

export const AD_1: Module = {
  code: 'AD-1',
  promesse: 'Monter ton propre domaine Windows, et savoir à quoi sert chaque pièce.',
  lecon: [
    "Dans la plupart des entreprises, un seul système décide qui peut ouvrir quoi : **Active Directory**. C'est un annuaire. Il connaît chaque utilisateur, chaque ordinateur et chaque groupe. Qui le contrôle contrôle tout, d'où sa place dans un pentest. Pour le comprendre, construis-en un.",
    { titre: 'Le vocabulaire' },
    {
      tableau: {
        entete: ['Mot', 'En clair'],
        lignes: [
          ['**Domaine**', 'Un ensemble de comptes et de machines, géré ensemble : `labo.test`'],
          [
            '**Contrôleur de domaine**',
            'Le serveur qui garde l’annuaire et vérifie les connexions',
          ],
          ['**Forêt**', 'Un ou plusieurs domaines liés. La vraie frontière de sécurité'],
          ['**Unité d’organisation**', 'Un dossier pour ranger les comptes : `OU=Paris`'],
          ['**Groupe**', 'Une liste de comptes à qui on donne des droits'],
          ['**GPO**', 'Un paquet de réglages appliqué aux machines ou aux utilisateurs'],
        ],
      },
    },
    "Ne confonds pas les deux « dossiers » : on **range** dans une unité d'organisation, on **donne des droits** à un groupe. Un compte n'est que dans une seule unité, mais dans autant de groupes qu'il faut.",
    { titre: 'Ton labo' },
    {
      tableau: {
        entete: ['Machine', 'Rôle', 'Mémoire'],
        lignes: [
          ['`DC01`', 'Contrôleur de domaine et DNS', '4 Go'],
          ['`SRV01`', 'Serveur de fichiers', '4 Go'],
          ['`PC01`', 'Poste Windows 11', '4 Go'],
        ],
      },
    },
    "Avec 32 Go, tu es à l'aise. Prends les versions d'évaluation de Microsoft, gratuites et limitées dans le temps. Réseau **host-only** pour les trois, adresse IP fixe pour le contrôleur, et un **instantané** de chaque machine avant de commencer.",
    { titre: 'Créer le domaine' },
    {
      code: `# Sur DC01, PowerShell en administrateur
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools
Install-ADDSForest -DomainName 'labo.test' -InstallDns`,
      legende:
        'Le serveur redémarre tout seul. `.test` est réservé aux essais : aucun conflit possible',
    },
    { titre: 'Le peupler' },
    {
      code: `$ou = 'OU=Paris,DC=labo,DC=test'
New-ADOrganizationalUnit -Name 'Paris'
New-ADGroup -Name 'Comptabilite' -GroupScope Global -Path $ou

$alice = @{
  Name                  = 'Alice Martin'
  SamAccountName        = 'alice'
  Path                  = $ou
  AccountPassword       = Read-Host 'Mot de passe de départ' -AsSecureString
  ChangePasswordAtLogon = $true
  Enabled               = $true
}
New-ADUser @alice
Add-ADGroupMember -Identity 'Comptabilite' -Members 'alice'`,
      legende: 'Garde ce script dans ton dépôt : tu reconstruiras ton labo en dix minutes',
    },
    "`OU=Paris,DC=labo,DC=test` est un **nom distingué**. Il se lit de droite à gauche, comme un chemin : le domaine `labo.test`, puis l'unité Paris.",
    { titre: 'Ajouter un poste' },
    {
      code: `# Sur PC01 : l'annuaire se trouve grâce au DNS
Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses 192.168.56.10
Add-Computer -DomainName 'labo.test' -Credential 'LABO\\Administrateur' -Restart`,
      legende: 'Sur un Windows en anglais, le compte s’appelle `Administrator`',
    },
    "« Le domaine n'a pas pu être contacté » ? Neuf fois sur dix, c'est le **DNS** : le poste doit interroger `DC01`, pas ta box.",
    { titre: 'Appliquer un réglage' },
    {
      code: `New-GPO -Name 'Verrouillage ecran' | New-GPLink -Target 'OU=Paris,DC=labo,DC=test'
gpmc.msc              # ouvrir la console, et choisir les réglages

# Puis sur PC01
gpupdate /force
gpresult /r           # quels réglages sont vraiment appliqués ?`,
    },
    "Une GPO s'applique dans l'ordre : machine locale, site, domaine, puis unité d'organisation. En cas de conflit, la **dernière** l'emporte, donc la plus proche du compte. `gpresult` te dit ce qui a gagné.",
    { titre: 'Les comptes à ne pas mélanger' },
    "Le groupe **Admins du domaine** peut tout, partout. Ses membres ne devraient se connecter qu'aux contrôleurs de domaine : sur un poste ordinaire, leur identité peut être volée. Crée donc deux comptes pour toi, un de tous les jours et un d'administration. C'est la règle la plus utile de toute cette phase.",
  ],
  astuces: [
    'Sur un Windows en français, les groupes ont un nom traduit : `Domain Admins` devient `Admins du domaine`. Les scripts trouvés en ligne échouent souvent pour cette seule raison.',
    'Fais un instantané « domaine propre » avant chaque exercice. Tu reviendras en arrière en une minute.',
    'Les mots de passe du labo ne doivent servir nulle part ailleurs, et n’ont rien à faire dans ton dépôt.',
    'Mets les trois machines à l’heure : au-delà de cinq minutes d’écart, Kerberos refuse les connexions.',
    'Dessine ton domaine à la main : machines, unités, groupes, GPO. Si tu bloques, tu sais quoi revoir.',
  ],
  liens: [
    { lien: 'adds', quoi: 'La présentation de Microsoft', competences: ['AD-1'] },
    { lien: 'evaluation', quoi: 'Télécharger les versions d’évaluation', competences: ['AD-1'] },
    { lien: 'installerAd', quoi: 'L’installation, pas à pas', competences: ['AD-1'] },
    { lien: 'thmAd', quoi: 'Active Directory Basics', competences: ['AD-1', 'AD-2'] },
  ],
  quiz: [
    q(
      'À quoi sert un contrôleur de domaine ?',
      'À garder l’annuaire et vérifier les connexions',
      [
        'À filtrer le trafic venant d’Internet',
        'À sauvegarder les fichiers des utilisateurs du domaine',
        'À installer Windows sur les nouveaux postes',
      ],
      "C'est la machine la plus sensible du réseau. Le compromettre revient à compromettre tout le domaine.",
    ),
    q(
      'Quelle différence entre une unité d’organisation et un groupe ?',
      "L'une range, l'autre donne des droits",
      [
        "L'une est pour Windows, l'autre pour Linux",
        'Aucune, ce sont deux noms de la même chose',
        "L'une contient des machines, l'autre des serveurs",
      ],
      'On applique une GPO à une unité, et on ouvre un dossier partagé à un groupe.',
    ),
    q(
      'Le poste ne trouve pas le domaine. Que vérifier d’abord ?',
      'Son serveur DNS',
      ['Sa licence Windows', 'La taille de son disque', 'Le nom de son utilisateur'],
      "Le poste cherche le contrôleur par le DNS. S'il interroge ta box, il ne trouvera jamais `labo.test`.",
    ),
    q(
      'Comment lire `OU=Paris,DC=labo,DC=test` ?',
      "L'unité Paris du domaine `labo.test`",
      [
        'Le groupe Paris du serveur `labo`',
        "L'utilisateur Paris de la forêt `test`",
        'Le contrôleur Paris, sur le port `test`',
      ],
      'On lit de droite à gauche, du plus général au plus précis.',
    ),
    q(
      'Deux GPO se contredisent : domaine et unité d’organisation. Laquelle gagne en général ?',
      "Celle de l'unité d'organisation",
      [
        'Celle du domaine, plus haute',
        'La plus ancienne des deux',
        'Aucune, le réglage est ignoré',
      ],
      "La dernière appliquée l'emporte, et c'est la plus proche du compte. Une option permet toutefois d'imposer celle du dessus.",
    ),
    q(
      'Quelle commande montre les GPO réellement appliquées ?',
      '`gpresult /r`',
      ['`gpupdate /force`', '`New-GPLink`', '`Get-ADUser`'],
      '`gpupdate` redemande les réglages, mais ne dit pas lesquels ont gagné.',
    ),
    q(
      'Pourquoi un administrateur du domaine ne doit-il pas se connecter à un poste ordinaire ?',
      'Son identité pourrait y être volée',
      [
        'Le poste deviendrait un contrôleur',
        'Windows refuse ce type de connexion',
        'Les GPO du poste seraient effacées',
      ],
      'Si le poste est compromis, tout ce qui y passe l’est aussi. Un compte puissant ne va que sur des machines sûres.',
    ),
    q(
      'Un script échoue sur `Domain Admins`, « groupe introuvable ». Cause probable ?',
      'Un Windows installé en français',
      [
        'Un domaine sans administrateur',
        'Une forêt de plus d’un domaine',
        'Une version d’évaluation expirée',
      ],
      'Le groupe s’appelle « Admins du domaine ». Son identifiant, qui finit par 512, est le même partout.',
    ),
    q(
      'Quel réseau pour ton labo Active Directory ?',
      'Host-only, sans accès au campus',
      [
        'En pont, pour avoir Internet partout',
        'Le Wi-Fi du campus, avec un mot de passe fort',
        'Un serveur loué, pour y accéder de partout',
      ],
      'Tu vas y créer des faiblesses exprès. Elles ne doivent être visibles que de toi.',
    ),
    q(
      'Quelle est la vraie frontière de sécurité dans Active Directory ?',
      'La forêt',
      ['Le domaine', "L'unité d'organisation", 'Le groupe'],
      "Les domaines d'une même forêt se font confiance. Un administrateur de l'un peut finir par atteindre les autres.",
    ),
  ],
}

export const AD_2: Module = {
  code: 'AD-2',
  promesse: 'Expliquer Kerberos et NTLM, et les reconnaître dans les journaux.',
  lecon: [
    "Tu ouvres un dossier partagé, et Windows ne te redemande rien. Comment le serveur sait-il qui tu es ? Deux protocoles répondent : **Kerberos**, la règle, et **NTLM**, l'ancien, encore là pour dépanner. Les attaques de la phase 4 se comprennent toutes à partir d'ici.",
    { titre: 'Kerberos, comme un cinéma' },
    {
      liste: [
        "À l'accueil, tu montres ta carte d'identité et tu reçois un **bracelet** pour la journée.",
        'Avec le bracelet, tu demandes un **billet** pour une salle précise.',
        "À l'entrée de la salle, tu donnes le billet. Personne ne te redemande ta carte.",
      ],
    },
    {
      tableau: {
        entete: ['Étape', 'Échange', 'Tu obtiens', 'Journal'],
        lignes: [
          ['1. Accueil', '`AS-REQ`, `AS-REP`', 'Le bracelet : **TGT**', '4768'],
          ['2. Billet', '`TGS-REQ`, `TGS-REP`', 'Un **ticket de service**', '4769'],
          ['3. Entrée', '`AP-REQ`', "L'accès au service", '4624, sur le serveur'],
        ],
      },
    },
    "Les étapes 1 et 2 se passent avec le contrôleur de domaine, sur le port 88. Ton mot de passe, lui, **ne voyage jamais** : il sert à chiffrer une heure. Le contrôleur la déchiffre et sait que c'est toi. C'est la **pré-authentification**.",
    { titre: 'Qui chiffre quoi' },
    {
      tableau: {
        entete: ['Ticket', 'Chiffré avec la clé de', 'Donc'],
        lignes: [
          ['TGT', '`krbtgt`, un compte du domaine', 'Qui a cette clé peut fabriquer des bracelets'],
          ['Ticket de service', 'Le compte du service', 'Un mot de passe faible le met en danger'],
        ],
      },
    },
    'Garde ce tableau en tête : il explique à lui seul pourquoi les comptes de service ont besoin de mots de passe très longs.',
    { titre: 'Trois détails qui comptent' },
    {
      liste: [
        "**L'heure** : plus de cinq minutes d'écart, et Kerberos refuse.",
        '**Le nom** : un service est connu par son **SPN**, comme `cifs/srv01.labo.test`. Avec une adresse IP, pas de SPN, donc en général pas de Kerberos.',
        "**Le ticket dit qui tu es**, pas ce que tu peux faire. C'est le serveur qui décide des droits.",
      ],
    },
    { titre: 'NTLM, le défi' },
    {
      code: `Client  -> Serveur   Bonjour, je suis alice
Client  <- Serveur   Voici un nombre au hasard : 7F3A…
Client  -> Serveur   Voici ce nombre, transformé avec mon empreinte
           Serveur   -> Contrôleur : est-ce bien elle ? (4776)`,
      legende: 'Ici non plus, le mot de passe ne voyage pas',
    },
    "Deux faiblesses. L'**empreinte** du mot de passe suffit pour répondre : la voler revient à voler le mot de passe. Et le client ne vérifie pas bien **à qui** il répond, donc un intermédiaire peut relayer l'échange.",
    'Microsoft a déclaré NTLM obsolète en juin 2024, et NTLMv1 a disparu de Windows 11 24H2 et de Windows Server 2025. NTLMv2 reste présent, surtout à cause de vieux logiciels.',
    { titre: 'Observer les deux' },
    {
      code: `klist purge                      # oublier les tickets
dir \\\\srv01.labo.test\\partage    # par le nom
klist                            # un ticket cifs/srv01 est apparu
dir \\\\192.168.56.11\\partage      # par l'adresse : plutôt NTLM`,
      legende: 'Sur PC01, avec Wireshark ouvert et le filtre `kerberos || ntlmssp`',
    },
    "Regarde ensuite l'événement **4624** sur `SRV01`. Le champ « Package d'authentification » indique `Kerberos` ou `NTLM` : c'est ta preuve.",
    { titre: 'AES a remplacé RC4' },
    "Longtemps, les tickets de service pouvaient être chiffrés avec RC4, bien plus rapide à attaquer. Depuis les mises à jour d'**avril 2026**, un contrôleur de domaine à jour utilise AES par défaut. Beaucoup de cours en ligne n'en parlent pas encore. Et une version d'évaluation jamais mise à jour garde l'ancien comportement.",
  ],
  astuces: [
    "Raconte Kerberos avec le cinéma, puis recommence avec les vrais noms. Si tu bloques sur un sigle, c'est lui qu'il faut revoir.",
    'Dans les journaux, le type de chiffrement est un code : `0x17` pour RC4, `0x11` et `0x12` pour AES.',
    'Un compte dont le nom finit par `$` est une machine, ou un compte de service géré. Pas un humain.',
    "En panne, cherche dans l'ordre : l'heure, le DNS, le nom utilisé, puis le mot de passe.",
  ],
  liens: [
    { lien: 'kerberos', quoi: 'Kerberos selon Microsoft', competences: ['AD-2'] },
    { lien: 'rc4', quoi: 'Repérer et retirer RC4', competences: ['AD-2', 'AD-6'] },
    { lien: 'wireshark', quoi: 'Filtrer une capture', competences: ['AD-2', 'NET-4'] },
    { lien: 'evenements', quoi: 'Les événements à connaître', competences: ['AD-2', 'AD-6'] },
  ],
  quiz: [
    q(
      'Que contient ta première demande à Kerberos ?',
      'Une heure chiffrée avec ta clé',
      [
        'Ton mot de passe en clair',
        "L'empreinte de ton mot de passe, telle quelle",
        'La liste de tous tes groupes',
      ],
      "C'est la pré-authentification. Le contrôleur connaît ta clé, il déchiffre et vérifie l'heure.",
    ),
    q(
      'À quoi sert le TGT ?',
      'À demander des tickets de service',
      [
        'À ouvrir directement un dossier partagé',
        'À changer le mot de passe du compte',
        'À prouver ton identité au serveur DNS',
      ],
      "C'est le bracelet : il évite de retaper le mot de passe, mais n'ouvre aucune salle à lui seul.",
    ),
    q(
      'Avec quelle clé un ticket de service est-il chiffré ?',
      'Celle du compte qui fait tourner le service',
      [
        "Celle de l'utilisateur qui le demande",
        'Celle du compte `krbtgt` du domaine',
        "Celle de l'administrateur du domaine",
      ],
      "Le service doit pouvoir l'ouvrir. D'où l'importance d'un mot de passe très long pour ces comptes.",
    ),
    q(
      'Quel événement correspond à une demande de ticket de service ?',
      '4769',
      ['4768', '4624', '4776'],
      '4768 est le TGT, 4624 une ouverture de session, et 4776 une vérification NTLM.',
    ),
    q(
      'Tu ouvres `\\\\192.168.56.11\\partage`. Quel protocole attendre ?',
      'NTLM, car il manque un nom de service',
      [
        'Kerberos, car il est toujours prioritaire',
        "Aucun, l'accès par adresse est anonyme",
        'LDAP, car une adresse IP est utilisée',
      ],
      'Kerberos a besoin d’un SPN, construit à partir du nom. Avec une adresse, Windows se rabat en général sur NTLM.',
    ),
    q(
      'Pourquoi voler une empreinte NTLM est-il si grave ?',
      'Elle suffit pour répondre au défi',
      [
        'Elle se lit comme un mot de passe en Base64',
        'Elle donne toujours les droits d’administrateur',
        'Elle permet de changer l’heure du domaine',
      ],
      'Pas besoin de retrouver le mot de passe. Changer celui-ci est la seule façon de la rendre inutile.',
    ),
    q(
      'Un poste a dix minutes de retard. Que se passe-t-il ?',
      'Kerberos refuse ses demandes',
      [
        'Rien, Kerberos ignore l’heure',
        'Ses tickets deviennent valables dix minutes de plus',
        'Le contrôleur supprime son compte',
      ],
      "La tolérance est de cinq minutes. Elle limite la réutilisation d'un message capturé.",
    ),
    q(
      'Qui décide si tu peux lire un fichier partagé ?',
      'Le serveur de fichiers',
      ['Le ticket lui-même', 'Le contrôleur, au moment du TGT', 'Le serveur DNS du domaine'],
      'Le ticket dit qui tu es et tes groupes. Le serveur compare avec les droits du fichier.',
    ),
    q(
      'Dans un événement 4769, que signifie le chiffrement `0x17` ?',
      'RC4, l’ancien algorithme',
      ['AES-256', 'AES-128', 'Aucun chiffrement'],
      'AES correspond à `0x11` et `0x12`. Sur un domaine à jour, un `0x17` mérite une question.',
    ),
    q(
      'Un cours affirme que Kerberos utilise RC4 par défaut. Que répondre ?',
      'Plus sur un contrôleur à jour, depuis 2026',
      [
        "C'est vrai, et ce n'est pas près de changer",
        "C'est faux, Kerberos n'a jamais utilisé RC4",
        "C'est vrai, sauf si NTLM est désactivé",
      ],
      "Les mises à jour d'avril 2026 ont fait d'AES le choix par défaut. Un compte peut encore autoriser RC4 explicitement.",
    ),
    q(
      'Où en est NTLM aujourd’hui ?',
      'Obsolète, mais encore présent',
      [
        'Supprimé de toutes les versions de Windows',
        'Recommandé pour les nouveaux serveurs',
        'Réservé aux connexions par carte à puce',
      ],
      'NTLMv1 a été retiré des versions récentes. NTLMv2 survit, surtout pour de vieux logiciels.',
    ),
  ],
}

export const AD_6: Module = {
  code: 'AD-6',
  promesse: 'Pour chaque attaque, dire quelle trace elle laisse et comment la fermer.',
  lecon: [
    "Beaucoup de rapports s'arrêtent à « j'ai pris le domaine ». Les meilleurs répondent à deux questions de plus : **l'aurait-on vu ?** et **que changer lundi matin ?** C'est ce tableau que le client gardera.",
    { titre: 'Une trace, ça se prépare' },
    "Windows n'enregistre pas tout par défaut. Dans une GPO liée aux contrôleurs de domaine, active la **stratégie d'audit avancée**, en succès et en échec, pour l'authentification Kerberos, les tickets de service et la gestion des groupes. Agrandis aussi le journal Sécurité : trop petit, il efface la veille.",
    { titre: 'Les événements à connaître' },
    {
      tableau: {
        entete: ['Numéro', 'Ce qui s’est passé', 'Où'],
        lignes: [
          ['4624, 4625', 'Session ouverte, refusée', 'La machine visée'],
          ['4768, 4771', 'TGT demandé, pré-authentification ratée', 'Contrôleur'],
          ['4769', 'Ticket de service demandé', 'Contrôleur'],
          ['4776', 'Vérification NTLM', 'Contrôleur'],
          ['4728, 4732, 4756', 'Membre ajouté à un groupe', 'Contrôleur'],
          ['1102', 'Journal Sécurité **effacé**', 'La machine visée'],
        ],
      },
    },
    { titre: 'Attaque, trace, correction' },
    {
      tableau: {
        entete: ['Attaque', 'Ce qui se voit', 'Ce qui la ferme'],
        lignes: [
          [
            'Un mot de passe courant essayé partout',
            '4771 ou 4625 : une adresse, beaucoup de comptes',
            'Second facteur, mots de passe courants interdits',
          ],
          [
            'Kerberoasting',
            '4769 : un compte, beaucoup de services en peu de temps',
            'Comptes gérés (gMSA), AES seul, droits réduits',
          ],
          [
            'AS-REP roasting',
            '4768 avec une pré-authentification de type 0',
            'Réactiver la pré-authentification',
          ],
          [
            "Réutilisation d'une empreinte",
            '4624 de type 3 en NTLM, entre deux postes',
            'Windows LAPS, moins de NTLM, postes cloisonnés',
          ],
          [
            "Ajout discret d'un administrateur",
            '4728 sur un groupe sensible',
            'Alerte immédiate, revue chaque mois',
          ],
        ],
      },
    },
    { titre: 'Chercher une forme, pas un numéro' },
    "Un contrôleur produit des milliers de 4769 par jour, presque tous normaux. Ce qui trahit le Kerberoasting, c'est **un compte qui demande beaucoup de services différents** :",
    {
      code: `$depuis = (Get-Date).AddHours(-1)
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4769; StartTime = $depuis } |
  ForEach-Object {
    [pscustomobject]@{
      Compte  = $_.Properties[0].Value
      Service = $_.Properties[2].Value
    }
  } |
  Where-Object { $_.Service -notlike '*$' -and $_.Service -ne 'krbtgt' } |
  Group-Object Compte |
  Select-Object Name, @{ n = 'Services'; e = { ($_.Group.Service | Sort-Object -Unique).Count } } |
  Sort-Object Services -Descending`,
      legende: 'On retire les comptes de machine, qui finissent par `$`, et `krbtgt`',
    },
    "Beaucoup d'articles conseillent de chercher seulement le chiffrement `0x17`, RC4. Sur un domaine à jour en 2026, les tickets sont en **AES** par défaut : une alerte limitée à RC4 peut donc ne rien voir. Le nombre de services, lui, reste parlant.",
    { titre: 'Trouver avant l’attaquant' },
    {
      code: `# Comptes sans pré-authentification : la liste devrait être vide
Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'

# Comptes de service : l'âge du mot de passe, et leurs groupes
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet, MemberOf |
  Select-Object Name, PasswordLastSet, MemberOf

# Admins du domaine, quelle que soit la langue de Windows
Get-ADGroupMember -Identity "$((Get-ADDomain).DomainSID)-512" -Recursive |
  Select-Object Name`,
      legende: 'Trois questions à poser à tout domaine, sans rien attaquer',
    },
    "Un compte de service dont le mot de passe a six ans, et qui est administrateur du domaine : voilà souvent toute l'histoire d'un pentest.",
    { titre: 'Corriger dans le bon ordre' },
    {
      liste: [
        '**Cette semaine** : retirer les administrateurs inutiles, réactiver la pré-authentification, changer les vieux mots de passe de service.',
        '**Ce mois-ci** : Windows LAPS, pour que chaque poste ait un mot de passe local différent. Comptes gérés **gMSA**, dont Windows change seul le très long mot de passe.',
        '**Ce trimestre** : séparer les comptes d’administration par niveau, et réduire NTLM après avoir mesuré qui s’en sert encore.',
      ],
    },
    'Mesure avant de couper : un vieux logiciel oublié peut dépendre de RC4 ou de NTLM. Une correction qui arrête la paie sera annulée le jour même.',
    { titre: 'Vérifier' },
    "Une détection jamais testée n'existe pas. Dans ton labo, rejoue l'attaque après la correction, et note trois heures : celle de l'**action**, celle de la **trace**, celle de l'**alerte**.",
  ],
  astuces: [
    "Crée un compte **leurre** dans ton labo : un faux compte de service que rien n'utilise. Tout ticket demandé pour lui est suspect, sans fausse alerte.",
    'Un événement 1102 en dehors d’une opération prévue est une alerte à lui seul.',
    "Écris aussi ce qui n'a **pas** été vu. Pour le client, c'est la ligne la plus utile du rapport.",
    'Relie chaque attaque à son numéro ATT&CK (DEF-2) : `T1558.003` pour le Kerberoasting, `T1558.004` pour l’AS-REP roasting.',
  ],
  liens: [
    { lien: 'evenements', quoi: 'La liste des événements à surveiller', competences: ['AD-6'] },
    { lien: 'evenement4769', quoi: 'L’événement 4769, champ par champ', competences: ['AD-6'] },
    { lien: 'laps', quoi: 'Windows LAPS', competences: ['AD-6'] },
    { lien: 'anssiAd', quoi: 'Le guide de l’ANSSI sur Active Directory', competences: ['AD-6'] },
    {
      lien: 'kerberoasting',
      quoi: 'Mesures et détection selon MITRE',
      competences: ['AD-6', 'DEF-2'],
    },
  ],
  quiz: [
    q(
      'Quelle forme trahit un Kerberoasting ?',
      'Un compte demande beaucoup de services',
      [
        'Un compte se trompe de mot de passe cent fois',
        'Un poste redémarre plusieurs fois dans la nuit',
        'Un utilisateur imprime un très grand nombre de pages',
      ],
      "Un utilisateur normal n'a besoin que de quelques services. En demander trente en une minute n'a rien d'humain.",
    ),
    q(
      'Pourquoi une alerte sur RC4 seul ne suffit-elle plus ?',
      'Les tickets sont maintenant en AES',
      [
        'RC4 est devenu impossible à détecter',
        "L'événement 4769 a été supprimé",
        'Le Kerberoasting ne marche plus du tout',
      ],
      "Depuis 2026, un contrôleur à jour choisit AES par défaut. L'attaque reste possible contre un mot de passe faible.",
    ),
    q(
      'Qu’apporte un compte gMSA ?',
      'Un très long mot de passe, changé tout seul',
      [
        "Les droits d'administrateur du domaine",
        'Un second facteur pour chaque utilisateur',
        'Une copie de sauvegarde de l’annuaire',
      ],
      'Personne ne le connaît ni ne le tape. Le deviner hors ligne devient irréaliste.',
    ),
    q(
      'Que règle Windows LAPS ?',
      'Le même mot de passe local sur tous les postes',
      [
        'Les comptes sans pré-authentification Kerberos',
        'Les tickets de service encore chiffrés en RC4',
        'Les GPO en conflit entre deux unités',
      ],
      'Sans lui, un seul poste compromis ouvre tous les autres. Avec lui, chacun a le sien, renouvelé régulièrement.',
    ),
    q(
      'Un événement 1102 apparaît un dimanche. Que signifie-t-il ?',
      'Le journal Sécurité a été effacé',
      [
        'Un mot de passe a expiré',
        'Un contrôleur a été mis à jour',
        'Une sauvegarde s’est bien terminée',
      ],
      "C'est rarement innocent. Les journaux déjà envoyés sur une autre machine prennent alors toute leur valeur.",
    ),
    q(
      'Comment fermer l’AS-REP roasting ?',
      'Réactiver la pré-authentification',
      [
        'Changer le nom des comptes visés',
        'Bloquer le port 88 sur tous les postes',
        'Agrandir le journal Sécurité',
      ],
      'Elle est active par défaut. Il faut trouver les comptes où quelqu’un l’a désactivée, et pourquoi.',
    ),
    q(
      'Pourquoi mesurer l’usage de NTLM avant de le couper ?',
      'Un vieux logiciel peut en dépendre',
      [
        'La loi impose un délai de six mois',
        'Kerberos a besoin de NTLM pour démarrer',
        'Le mesurer suffit à empêcher les attaques',
      ],
      'Une correction qui bloque un métier est annulée aussitôt. On mesure, on prévient, on coupe par étapes.',
    ),
    q(
      'Un mot de passe courant est essayé une fois sur 200 comptes. Que compter ?',
      'Les comptes différents par adresse',
      [
        'Les échecs de chaque compte',
        'Les réussites de la journée',
        'Les redémarrages des contrôleurs',
      ],
      "Chaque compte n'a qu'un échec : aucun seuil par compte ne se déclenche.",
    ),
    q(
      'Quel est l’intérêt d’un compte leurre ?',
      'Toute demande à son sujet est suspecte',
      [
        "Il remplace l'administrateur en cas de panne",
        'Il ralentit les ordinateurs des attaquants',
        'Il évite d’avoir à lire les journaux',
      ],
      'Rien de légitime ne l’utilise. L’alerte est donc simple, et presque sans erreur.',
    ),
    q(
      'Ton attaque n’a déclenché aucune alerte. Que mets-tu dans le rapport ?',
      'Ce qui n’a pas été vu, avec l’heure exacte',
      [
        'Rien, une absence ne se prouve pas',
        'Que la surveillance du client est excellente',
        'Seulement les attaques qui ont été détectées',
      ],
      "Le client peut alors chercher la trace dans ses journaux, et écrire l'alerte qui manque.",
    ),
    q(
      'Quelle action faire en premier ?',
      'Retirer les administrateurs inutiles',
      [
        'Remplacer tous les contrôleurs de domaine',
        'Supprimer NTLM le jour même, partout',
        'Changer le nom du domaine',
      ],
      "C'est rapide, sans risque pour les métiers, et cela réduit l'effet de presque toutes les attaques.",
    ),
  ],
}
