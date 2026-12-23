import { q, type Module } from './modele'

export const NET_1: Module = {
  code: 'NET-1',
  promesse: "Raconter ce qui se passe entre l'adresse tapée et la page affichée.",
  lecon: [
    "« Que se passe-t-il quand tu tapes une adresse dans ton navigateur ? » C'est la question d'entretien la plus classique. Y répondre couche par couche, c'est comprendre où intercepter, où bloquer et où attaquer.",
    { titre: 'Quatre couches, chacune sa question' },
    {
      tableau: {
        entete: ['Couche', 'Question', 'Exemples', 'Adresse'],
        lignes: [
          ['Application', 'Que veut-on dire ?', 'HTTP, DNS, SSH', 'Une URL, un nom'],
          ['Transport', 'À quel programme ?', 'TCP, UDP', 'Un port'],
          ['Internet', 'À quelle machine ?', 'IP, ICMP', 'Une adresse IP'],
          ['Accès réseau', 'Par quel voisin passer ?', 'Ethernet, Wi-Fi, ARP', 'Une adresse MAC'],
        ],
      },
    },
    "Chaque couche emballe ce que lui donne la précédente : c'est l'**encapsulation**. On parle de segment (TCP), de paquet (IP), puis de trame (Ethernet). Le modèle OSI découpe la même chose en 7 couches : « couche 7 » veut dire application, « couche 3 » IP, « couche 2 » Ethernet.",
    { titre: 'Le trajet, étape par étape' },
    {
      liste: [
        "**DNS** : le navigateur demande l'adresse IP du nom, en général en UDP sur le port 53.",
        '**Routage** : la machine compare cette adresse à son réseau. Elle est ailleurs, donc direction la passerelle.',
        "**ARP** : elle demande « qui a l'adresse de la passerelle ? » et reçoit son adresse MAC.",
        '**TCP** : elle ouvre une connexion vers le port 443 : SYN, SYN-ACK, ACK.',
        '**TLS** : le serveur présente son certificat, les deux conviennent de clés de session.',
        '**HTTP** : la requête part, chiffrée. Le serveur répond avec un code et une page.',
      ],
    },
    "En chemin, les **adresses MAC changent à chaque saut**, car elles ne servent qu'entre voisins. Les adresses IP restent les mêmes de bout en bout, sauf quand un NAT les réécrit.",
    { titre: 'TCP ou UDP ?' },
    "**TCP** établit une connexion, numérote les octets et renvoie ce qui s'est perdu. **UDP** envoie sans vérifier : plus léger, utile au DNS, à la voix ou au jeu. HTTP/3 passe par QUIC, au-dessus d'UDP.",
    {
      code: `ip route                       # ma passerelle : « default via »
ip neigh                       # les voisins connus (ARP)
dig +short portswigger.net     # résolution de nom
curl -v https://portswigger.net/ -o /dev/null
ss -tn                         # connexions TCP en cours`,
      legende: 'Regarde chaque étape de tes yeux. Si dig manque : sudo apt install dnsutils',
    },
    'Dans la sortie de `curl -v`, repère la connexion TCP, la négociation TLS, puis la requête (lignes `>`) et la réponse (lignes `<`).',
  ],
  astuces: [
    "Pour l'expliquer sans notes, retiens l'ordre : nom, route, voisin, connexion, chiffrement, requête.",
    "Un port répond « fermé » par un RST. S'il ne répond rien, un pare-feu jette sans doute les paquets.",
    "`ping` utilise ICMP, qui n'a pas de port. Une machine peut l'ignorer et servir le web normalement.",
    'Ports à connaître : 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 445 SMB, 3389 RDP.',
  ],
  liens: [
    { lien: 'thmConcepts', quoi: 'Networking Concepts', competences: ['NET-1'] },
    { lien: 'thmPaquets', quoi: 'Packets & Frames', competences: ['NET-1', 'NET-4'] },
    {
      lien: 'netacad',
      quoi: 'Le cours Cisco, pour aller plus loin',
      competences: ['NET-1', 'NET-3'],
    },
  ],
  quiz: [
    q(
      'Dans quel ordre se passe la poignée de main TCP ?',
      'SYN, SYN-ACK, ACK',
      ['SYN, ACK, SYN-ACK', 'ACK, SYN, SYN-ACK', 'SYN, ACK, FIN-ACK'],
      'Le client propose, le serveur accepte et propose à son tour, le client confirme.',
    ),
    q(
      'Que devient l’adresse MAC de destination quand le paquet traverse un routeur ?',
      'Elle est remplacée par celle du saut suivant',
      [
        'Elle reste celle du serveur final',
        'Elle est chiffrée par le routeur',
        'Elle est convertie en adresse IP',
      ],
      "Une adresse MAC ne sert qu'entre voisins. Chaque routeur fabrique une nouvelle trame.",
    ),
    q(
      'Quel protocole trouve la MAC correspondant à une IP du réseau local ?',
      'ARP',
      ['DNS', 'DHCP', 'ICMP'],
      'ARP diffuse « qui a telle adresse ? » sur le réseau local. IPv6 utilise NDP à la place.',
    ),
    q(
      'À quoi sert un numéro de port ?',
      'À désigner le programme visé sur la machine',
      [
        'À désigner la machine sur le réseau',
        'À désigner la carte réseau à utiliser',
        'À fixer la durée de vie du paquet',
      ],
      "L'IP mène à la machine, le port au service qui écoute dessus.",
    ),
    q(
      'Un site répond au navigateur mais pas au `ping`. Que conclure ?',
      'ICMP est sans doute filtré, rien de plus',
      ['Le site est en panne', 'Le DNS renvoie une mauvaise adresse', 'Le site est servi en UDP'],
      '`ping` utilise ICMP, souvent bloqué. Cela ne dit rien du port 443.',
    ),
    q(
      'Quel est l’ordre correct ?',
      'DNS, connexion TCP, TLS, requête HTTP',
      [
        'Connexion TCP, DNS, TLS, requête HTTP',
        'DNS, TLS, connexion TCP, requête HTTP',
        'DNS, connexion TCP, requête HTTP, TLS',
      ],
      "Il faut l'adresse avant de se connecter, et le tunnel chiffré avant d'envoyer la requête.",
    ),
    q(
      'Pourquoi le DNS utilise-t-il surtout UDP ?',
      'Une question et une réponse courtes, sans ouvrir de connexion',
      [
        'Pour chiffrer la question posée',
        "Parce que TCP n'autorise pas le port 53",
        'Pour garantir que la réponse arrive',
      ],
      'On évite la poignée de main. Le DNS passe en TCP quand la réponse est trop grosse, et sur le port 53 aussi.',
    ),
    q(
      '« Une attaque de couche 7 » vise quoi ?',
      "L'application",
      ['Le câblage', 'Les adresses MAC', 'Le routage IP'],
      'Dans le modèle OSI, 7 est la couche application, 3 le réseau et 2 la liaison.',
    ),
    q(
      'Un scan reçoit un RST en réponse à un SYN. Que dit-il du port ?',
      'Il est fermé',
      ['Il est ouvert', 'Il est filtré', 'Il est en UDP'],
      "RST : la machine répond, mais rien n'écoute. Ouvert donnerait un SYN-ACK, et filtré le plus souvent un silence.",
    ),
    q(
      'Ta machine veut joindre une IP hors de son réseau. À quelle MAC envoie-t-elle la trame ?',
      'Celle de la passerelle',
      ['Celle du serveur visé', 'Celle du serveur DNS', 'Celle de diffusion, `ff:ff:ff:ff:ff:ff`'],
      "La passerelle est le voisin qui sait aller plus loin. L'IP de destination, elle, reste celle du serveur.",
    ),
    q(
      "Comment s'appelle l'unité de données au niveau IP ?",
      'Le paquet',
      ['La trame', 'Le segment', 'Le cookie'],
      'Segment pour TCP, paquet pour IP, trame pour Ethernet.',
    ),
  ],
}

export const NET_2: Module = {
  code: 'NET-2',
  promesse: 'Découper un réseau de tête, sans calculatrice.',
  lecon: [
    "Un périmètre de pentest arrive souvent sous cette forme : `10.20.32.0/20`. Tu dois savoir d'un coup d'œil où il commence, où il finit et si une adresse en fait partie. Scanner à côté, c'est sortir du cadre autorisé.",
    { titre: 'Ce que dit le /' },
    'Une adresse IPv4 fait 32 bits, en quatre octets. `/26` veut dire : les 26 premiers bits désignent le **réseau**, les 6 derniers la **machine**. Plus le nombre est grand, plus le réseau est petit.',
    "Il y a donc 2⁶ = 64 adresses dans un `/26`. La première est l'adresse du réseau, la dernière celle de diffusion : il en reste **62 pour les machines**.",
    {
      tableau: {
        entete: ['Préfixe', 'Dernier octet du masque', 'Taille du bloc', 'Machines'],
        lignes: [
          ['/24', '0', '256', '254'],
          ['/25', '128', '128', '126'],
          ['/26', '192', '64', '62'],
          ['/27', '224', '32', '30'],
          ['/28', '240', '16', '14'],
          ['/29', '248', '8', '6'],
          ['/30', '252', '4', '2'],
        ],
      },
    },
    { titre: 'La méthode du bloc' },
    'Exemple : `192.168.10.77/26`.',
    {
      liste: [
        '**Bloc** : 256 − 192 = 64. Les réseaux commencent à 0, 64, 128 et 192.',
        '**Réseau** : le plus grand multiple de 64 sous 77, donc `192.168.10.64`.',
        '**Diffusion** : juste avant le réseau suivant (128), donc `192.168.10.127`.',
        '**Machines** : de `.65` à `.126`.',
      ],
    },
    { titre: "Quand la coupure n'est pas dans le dernier octet" },
    'Exemple : `172.16.37.5/20`. 20 = 16 + 4 : la coupure est dans le **troisième** octet, dont le masque vaut 240. Le bloc fait 256 − 240 = 16. Le plus grand multiple de 16 sous 37 est 32.',
    'Le réseau est donc `172.16.32.0`, et la diffusion `172.16.47.255`. On y compte 2¹² − 2 = 4094 machines.',
    { titre: 'Les plages privées' },
    {
      liste: ['`10.0.0.0/8`', '`172.16.0.0/12`, soit de `172.16` à `172.31`', '`192.168.0.0/16`'],
    },
    "Ces adresses ne circulent pas sur Internet. `127.0.0.0/8` désigne la machine elle-même, et `169.254.0.0/16` apparaît quand une machine n'a pas obtenu d'adresse par DHCP.",
    { titre: 'Vérifier son calcul' },
    {
      code: `python3 -c "import ipaddress as i; n=i.ip_network('172.16.37.5/20', strict=False); print(n, n.broadcast_address, n.num_addresses-2)"`,
      legende: 'Seulement après avoir trouvé de tête',
    },
  ],
  astuces: [
    'Apprends la suite 128, 192, 224, 240, 248, 252, 254, 255 : ce sont les seules valeurs possibles dans un masque.',
    'Ajouter 1 au préfixe coupe le réseau en deux. Retirer 1 le double.',
    'Une adresse réseau est toujours un multiple de la taille du bloc. `.77` ne peut donc pas être un réseau en /26.',
    'Avant tout scan, écris la première et la dernière adresse du périmètre. Une erreur de préfixe se voit tout de suite.',
  ],
  liens: [
    { lien: 'sousReseaux', quoi: 'Exercices à la chaîne', competences: ['NET-2'] },
    { lien: 'thmReseaux', quoi: 'Network Fundamentals', competences: ['NET-2', 'NET-3'] },
    { lien: 'rfcPrivees', quoi: 'La norme des adresses privées', competences: ['NET-2'] },
  ],
  quiz: [
    q(
      'Combien de machines dans un /27 ?',
      '30',
      ['32', '62', '14'],
      'Il reste 5 bits : 2⁵ = 32 adresses, moins celle du réseau et celle de diffusion.',
    ),
    q(
      'À quel réseau appartient `192.168.1.200/26` ?',
      '`192.168.1.192`',
      ['`192.168.1.128`', '`192.168.1.200`', '`192.168.1.0`'],
      'Bloc de 64 : 0, 64, 128, 192. Le plus grand multiple sous 200 est 192.',
    ),
    q(
      'Quelle est la diffusion de `10.0.5.32/28` ?',
      '`10.0.5.47`',
      ['`10.0.5.48`', '`10.0.5.63`', '`10.0.5.255`'],
      'Bloc de 16 : le réseau suivant commence à 48, donc la diffusion est juste avant.',
    ),
    q(
      'Quel masque correspond à /20 ?',
      '`255.255.240.0`',
      ['`255.255.255.240`', '`255.255.224.0`', '`255.240.0.0`'],
      '20 = 8 + 8 + 4. Quatre bits à 1 dans le troisième octet : 128+64+32+16 = 240.',
    ),
    q(
      'Laquelle de ces adresses est privée ?',
      '`172.20.4.1`',
      ['`172.32.4.1`', '`192.169.4.1`', '`11.0.4.1`'],
      'La plage 172.16.0.0/12 va de 172.16 à 172.31. Les trois autres sont juste à côté des plages privées, mais dehors.',
    ),
    q(
      '`172.16.50.9` est-elle dans `172.16.32.0/20` ?',
      'Non, ce réseau finit à `172.16.47.255`',
      [
        'Oui, car les deux commencent par `172.16`',
        'Oui, ce réseau finit à `172.16.63.255`',
        'Non, ce réseau finit à `172.16.32.255`',
      ],
      "Bloc de 16 dans le troisième octet : de 32 à 47. L'adresse 50 tombe dans le bloc suivant.",
    ),
    q(
      'Il te faut 50 machines par réseau. Quel est le plus petit réseau qui convient ?',
      '/26',
      ['/25', '/27', '/28'],
      "Un /27 n'offre que 30 machines, un /26 en offre 62. Un /25 marcherait, mais en gaspillant.",
    ),
    q(
      'Une machine a pris `169.254.12.8`. Que soupçonner ?',
      "Elle n'a pas reçu de réponse DHCP",
      ['Elle est derrière un double NAT', 'Elle est infectée', 'Elle utilise une adresse publique'],
      "Sans serveur DHCP, le système s'attribue une adresse de lien local dans 169.254.0.0/16.",
    ),
    q(
      'En combien de /26 peut-on découper un /24 ?',
      '4',
      ['2', '6', '8'],
      'Deux bits de plus : 2² = 4 réseaux de 64 adresses.',
    ),
    q(
      'Quel préfixe donne exactement 2 adresses de machines, pour relier deux routeurs ?',
      '/30',
      ['/28', '/29', '/32'],
      'Un /30 a 4 adresses, dont 2 utilisables. Le /31 est aussi permis entre deux routeurs, par une règle spéciale.',
    ),
    q(
      'Le périmètre autorisé est `10.10.8.0/22`. Quelle est la dernière adresse du bloc ?',
      '`10.10.11.255`',
      ['`10.10.8.255`', '`10.10.15.255`', '`10.10.22.255`'],
      'Masque 252 dans le troisième octet, bloc de 4 : de 8 à 11. Au-delà, tu sors du périmètre.',
    ),
  ],
}

export const NET_3: Module = {
  code: 'NET-3',
  promesse: 'Dessiner un petit réseau et expliquer le rôle de chaque pièce.',
  lecon: [
    "Un réseau d'entreprise, même petit, assemble toujours les mêmes pièces. Si tu sais les dessiner et dire ce qui casse quand l'une disparaît, tu sais aussi où un attaquant va chercher.",
    { titre: 'DHCP : obtenir une adresse' },
    'Une machine qui arrive ne connaît rien. Elle échange quatre messages : **Discover, Offer, Request, Acknowledge** (DORA). Elle repart avec une adresse, un masque, une passerelle et un serveur DNS. Un faux serveur DHCP peut donc se déclarer passerelle et voir passer le trafic.',
    { titre: 'DNS : traduire les noms' },
    {
      tableau: {
        entete: ['Type', 'Donne'],
        lignes: [
          ['A, AAAA', 'Une adresse IPv4, IPv6'],
          ['CNAME', 'Un alias vers un autre nom'],
          ['MX', 'Le serveur de messagerie'],
          ['TXT', 'Du texte libre, comme SPF pour le courrier'],
          ['NS', 'Les serveurs qui font autorité'],
        ],
      },
    },
    'Ton résolveur interroge la racine, puis `.net`, puis le serveur du domaine, et garde la réponse en mémoire pendant sa durée de vie (**TTL**).',
    {
      code: `dig example.com MX +short
dig +trace example.com     # le chemin depuis la racine`,
    },
    { titre: 'Routage' },
    "Un **commutateur** relie les machines d'un même réseau grâce aux adresses MAC. Un **routeur** relie des réseaux différents grâce aux adresses IP. Il choisit la route la plus **précise** : un `/24` passe avant un `/16`. La route `0.0.0.0/0` sert quand rien d'autre ne convient.",
    { titre: 'NAT' },
    "Le NAT remplace l'adresse privée par l'adresse publique, et note le port pour savoir à qui rendre la réponse. Une connexion venue d'Internet n'a pas de ligne dans cette table : elle est abandonnée, sauf redirection de port. C'est un effet pratique, **pas un pare-feu**.",
    { titre: 'VLAN' },
    "Un VLAN découpe un commutateur en plusieurs réseaux séparés. Un port **access** appartient à un seul VLAN. Un port **trunk** en transporte plusieurs, chaque trame portant une étiquette 802.1Q. Pour passer d'un VLAN à l'autre, il faut un routeur : c'est là qu'on filtre.",
    { titre: 'Pare-feu' },
    "Un pare-feu **à états** se souvient des connexions : il laisse revenir la réponse à une demande partie de l'intérieur. Les règles se lisent de haut en bas, et la première qui correspond gagne. La dernière doit être : tout refuser.",
    {
      code: `Internet
   │
[ Routeur + NAT + pare-feu ]
   │ trunk
[ Commutateur ]
   ├─ VLAN 10  postes      192.168.10.0/24
   ├─ VLAN 20  serveurs    192.168.20.0/24
   └─ VLAN 30  invités     192.168.30.0/24`,
      legende: 'À redessiner de mémoire, en ajoutant où sont DHCP et DNS',
    },
  ],
  astuces: [
    'Panne classique : si `ping 1.1.1.1` marche mais pas `ping example.com`, regarde du côté du DNS.',
    "Un DHCP ne traverse pas un routeur tout seul. D'un VLAN à l'autre, il faut un relais.",
    'Le Wi-Fi invité doit être dans son propre VLAN, sans route vers les serveurs.',
    'Pour chaque pièce de ton schéma, demande-toi : que voit-on si elle tombe ?',
  ],
  liens: [
    { lien: 'thmReseaux', quoi: 'Network Fundamentals', competences: ['NET-2', 'NET-3'] },
    { lien: 'netacad', quoi: 'Le cours Cisco', competences: ['NET-1', 'NET-3'] },
  ],
  quiz: [
    q(
      'Dans quel ordre se déroule DHCP ?',
      'Discover, Offer, Request, Acknowledge',
      [
        'Discover, Request, Offer, Acknowledge',
        'Request, Offer, Discover, Acknowledge',
        'Offer, Discover, Acknowledge, Request',
      ],
      'La machine cherche, le serveur propose, la machine demande, le serveur confirme.',
    ),
    q(
      "`ping 1.1.1.1` répond, `ping example.com` dit « nom introuvable ». Que vérifier d'abord ?",
      'Le DNS',
      ['La passerelle', 'Le câble réseau', 'Le NAT'],
      "Le réseau fonctionne jusqu'à Internet. Seule la traduction du nom échoue.",
    ),
    q(
      'Quel enregistrement DNS indique où livrer le courrier ?',
      'MX',
      ['CNAME', 'TXT', 'NS'],
      "MX pour Mail eXchanger. TXT contient souvent SPF, qui dit qui a le droit d'envoyer.",
    ),
    q(
      'Deux machines du même commutateur sont dans les VLAN 10 et 20. Peuvent-elles se parler ?',
      'Seulement à travers un routeur',
      [
        'Oui, elles partagent le commutateur',
        'Oui, si elles ont le même masque',
        "Non, c'est toujours impossible",
      ],
      "Deux VLAN sont deux réseaux séparés. Le routeur entre les deux est l'endroit où l'on autorise ou refuse.",
    ),
    q(
      'Que transporte un port trunk ?',
      'Plusieurs VLAN, avec une étiquette par trame',
      [
        'Un seul VLAN, à très haut débit',
        'Le trafic vers Internet uniquement',
        'Une copie de tout le trafic, pour la surveillance',
      ],
      "L'étiquette 802.1Q dit à quel VLAN appartient chaque trame. La copie du trafic, c'est un port miroir.",
    ),
    q(
      'Un routeur connaît `10.0.0.0/8` et `10.1.2.0/24`. Où envoie-t-il un paquet pour `10.1.2.9` ?',
      'Vers la route `/24`, la plus précise',
      [
        'Vers la route `/8`, la plus large',
        'Vers la route ajoutée en premier à la table',
        'Vers la route par défaut',
      ],
      "Le préfixe le plus long gagne toujours, quel que soit l'ordre.",
    ),
    q(
      "Pourquoi une connexion venue d'Internet n'atteint-elle pas un poste derrière un NAT ?",
      "Aucune ligne de la table ne dit à qui l'envoyer",
      [
        'Le NAT chiffre les adresses internes',
        'Le NAT analyse le trafic et bloque les attaques connues',
        "L'adresse privée est refusée par le DNS",
      ],
      'Le NAT ne sait rendre que les réponses attendues. Une redirection de port ajoute une ligne fixe.',
    ),
    q(
      'Que fait de plus un pare-feu à états ?',
      'Il reconnaît les réponses aux connexions déjà ouvertes',
      [
        'Il attribue une adresse à chaque état',
        'Il déchiffre le trafic HTTPS',
        'Il bloque toutes les connexions sortantes',
      ],
      "Pas besoin d'ouvrir une règle d'entrée pour chaque réponse : il se souvient de la demande.",
    ),
    q(
      'Quelle doit être la dernière règle d’un pare-feu ?',
      'Tout refuser',
      ['Tout autoriser', 'Autoriser le port 443', 'Refuser ICMP seulement'],
      'On ouvre ce qui est nécessaire, et tout le reste est refusé.',
    ),
    q(
      "Un attaquant installe un faux serveur DHCP. Qu'y gagne-t-il ?",
      'Il peut se déclarer passerelle et voir le trafic',
      [
        'Il obtient les mots de passe du vrai serveur',
        'Il devient administrateur du domaine',
        'Il change les adresses MAC des postes',
      ],
      'DHCP distribue la passerelle et le DNS. Les commutateurs ont une protection : le DHCP snooping.',
    ),
    q(
      'Quelle différence entre commutateur et routeur ?',
      'Le premier relie un même réseau, le second plusieurs',
      [
        'Le premier utilise les IP, le second les MAC',
        'Le premier est en Wi-Fi, le second filaire',
        'Le premier filtre, le second chiffre',
      ],
      'Le commutateur travaille avec les MAC, le routeur avec les IP.',
    ),
  ],
}

export const NET_4: Module = {
  code: 'NET-4',
  promesse: 'Retrouver une connexion, et ce qui passe en clair, dans des milliers de paquets.',
  lecon: [
    "Wireshark montre tout ce qui passe sur une interface. Le difficile n'est pas de capturer, mais de ne garder que ce qui compte. Capture seulement **ton** trafic ou celui de ton labo : écouter les autres sans leur accord est illégal.",
    { titre: 'Deux sortes de filtres' },
    {
      tableau: {
        entete: ['', 'Filtre de capture', "Filtre d'affichage"],
        lignes: [
          ['Quand', 'Avant de capturer', "Pendant l'analyse"],
          ['Effet', 'Le reste est perdu', 'Le reste est caché'],
          ['Syntaxe', '`tcp port 80`', '`tcp.port == 80`'],
        ],
      },
    },
    "Dans le doute, capture large et filtre à l'affichage : on ne revient pas sur un paquet jamais enregistré.",
    { titre: 'Les filtres qui servent vraiment' },
    {
      code: `ip.addr == 192.168.56.10
tcp.port == 80 && ip.src == 192.168.56.10
dns
http.request.method == "POST"
tcp.flags.syn == 1 && tcp.flags.ack == 0
tcp.analysis.retransmission
frame contains "password"`,
      legende: "À saisir dans la barre d'affichage",
    },
    '`==` pour égal, `&&` pour et, `||` pour ou, `!` pour non. La barre devient verte quand la syntaxe est bonne.',
    { titre: 'Suivre une conversation' },
    'Clic droit sur un paquet, **Suivre**, puis **Flux TCP** : Wireshark recolle toute la conversation. Avec un protocole en clair (HTTP, FTP, Telnet), tu lis directement les échanges, identifiants compris.',
    'Avec HTTPS, le contenu est chiffré. Il reste visible : les adresses, les volumes, les horaires, et le plus souvent le **nom du site** dans le premier message TLS (champ SNI).',
    { titre: 'Méthode face à une capture inconnue' },
    {
      liste: [
        '**Statistiques, Hiérarchie des protocoles** : de quoi est-elle faite ?',
        '**Statistiques, Conversations** : qui parle à qui, et combien ?',
        '**Filtrer** sur la conversation intéressante.',
        '**Suivre le flux**, puis noter le numéro des paquets qui prouvent ce que tu avances.',
      ],
    },
    { titre: 'En ligne de commande' },
    {
      code: `sudo tcpdump -i eth0 -w capture.pcap 'host 192.168.56.10'
tshark -r capture.pcap -Y 'http.request' -T fields -e ip.src -e http.host -e http.request.uri`,
      legende: 'Capturer sur un serveur sans écran, analyser ensuite',
    },
  ],
  astuces: [
    "Un clic droit sur n'importe quel champ, puis « Appliquer comme filtre », écrit le filtre à ta place.",
    "Beaucoup de SYN sans réponse vers des ports différents : c'est l'allure d'un scan.",
    '« Fichier, Exporter les objets, HTTP » récupère les fichiers échangés en clair.',
    "Une capture peut contenir des mots de passe. Ne la publie jamais telle quelle, même celle d'un labo.",
  ],
  liens: [
    { lien: 'thmWireshark', quoi: 'Wireshark: The Basics', competences: ['NET-4'] },
    { lien: 'captures', quoi: "Des captures d'exemple à analyser", competences: ['NET-4'] },
    { lien: 'rootMe', quoi: 'Les défis Réseau', competences: ['NET-4'] },
  ],
  quiz: [
    q(
      "Quel filtre d'affichage garde le trafic du port 80 ?",
      '`tcp.port == 80`',
      ['`tcp port 80`', '`port = 80`', '`http:80`'],
      '`tcp port 80` est la syntaxe des filtres de capture. Les deux langages sont différents.',
    ),
    q(
      'Que deviennent les paquets écartés par un filtre de capture ?',
      'Ils ne sont jamais enregistrés',
      [
        'Ils sont cachés, mais récupérables',
        'Ils sont gardés dans un second fichier',
        'Ils sont marqués en rouge',
      ],
      "D'où le conseil de capturer large. Seul le filtre d'affichage est réversible.",
    ),
    q(
      'Comment lire toute une conversation HTTP en clair ?',
      'Suivre le flux TCP',
      ['Trier par taille de paquet', 'Exporter en CSV', 'Filtrer sur `arp`'],
      "Wireshark remet les segments dans l'ordre et affiche les deux côtés de l'échange.",
    ),
    q(
      'Que voit-on encore dans une capture HTTPS ?',
      'Les adresses, les volumes et souvent le nom du site',
      [
        'Les cookies et les mots de passe, mais pas les images',
        'Le chemin complet de chaque page',
        'Rien, tout est chiffré',
      ],
      'Le SNI du premier message TLS donne en général le nom. Le chemin, les en-têtes et le contenu sont chiffrés.',
    ),
    q(
      'Que montre `tcp.flags.syn == 1 && tcp.flags.ack == 0` ?',
      "Les demandes d'ouverture de connexion",
      ['Les connexions établies et encore actives', 'Les fins de connexion', 'Les paquets perdus'],
      'Seul le premier paquet de la poignée de main a SYN sans ACK. Utile pour repérer un scan.',
    ),
    q(
      'Une machine envoie des SYN vers 500 ports de la même cible en 2 secondes. De quoi cela a-t-il l’air ?',
      "D'un scan de ports",
      ["D'un téléchargement", "D'une résolution DNS", "D'un renouvellement DHCP"],
      'Un client normal ouvre quelques connexions vers un ou deux ports.',
    ),
    q(
      'Capture inconnue de 200 000 paquets. Par quoi commencer ?',
      'Les statistiques : protocoles et conversations',
      [
        'Le premier paquet, puis les suivants',
        'Une recherche des mots « attaque » et « hacker »',
        'Une conversion en texte',
      ],
      'Elles donnent la carte de la capture, pour savoir où regarder.',
    ),
    q(
      'Quel filtre trouve les formulaires envoyés en HTTP ?',
      '`http.request.method == "POST"`',
      ['`http.method = POST`', '`tcp.post == 1`', '`http contains FORM`'],
      "Les identifiants d'un formulaire partent le plus souvent dans une requête POST.",
    ),
    q(
      'Quelle commande enregistre une capture sur un serveur sans écran ?',
      '`tcpdump -i eth0 -w capture.pcap`',
      ['`tcpdump -r capture.pcap`', '`netstat -w capture.pcap`', '`wireshark --save eth0`'],
      "`-w` écrit, `-r` relit. On récupère ensuite le fichier pour l'ouvrir dans Wireshark.",
    ),
    q(
      'As-tu le droit de capturer le trafic des autres sur le Wi-Fi du campus ?',
      "Non, sans leur accord c'est une interception illégale",
      [
        'Oui, le Wi-Fi est public',
        'Oui, si tu ne publies rien',
        "Oui, si le trafic n'est pas chiffré et reste sur le campus",
      ],
      "Que ce soit facile techniquement ne change rien au droit. Reste sur ton trafic, ton labo et les captures d'exemple.",
    ),
  ],
}
