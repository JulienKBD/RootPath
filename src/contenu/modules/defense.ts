import { q, type Module } from './modele'

export const DEF_1: Module = {
  code: 'DEF-1',
  promesse: 'Retrouver ta propre attaque dans les journaux, et en raconter l’histoire.',
  lecon: [
    "Chaque test laisse des traces. Savoir les lire te rend deux services : tu comprends ce que voit l'équipe d'en face, et tes rapports peuvent dire **comment détecter** l'attaque, pas seulement comment la corriger.",
    { titre: 'Où regarder' },
    {
      tableau: {
        entete: ['Quoi', 'Où, sur Debian ou Kali'],
        lignes: [
          ['Requêtes web', '`/var/log/nginx/access.log`'],
          ['Erreurs web', '`/var/log/nginx/error.log`'],
          ['Connexions SSH', '`journalctl -u ssh`'],
          ['Commandes sudo', '`journalctl _COMM=sudo`'],
          ['Actions dans l’application', 'Ses propres journaux, s’ils existent'],
        ],
      },
    },
    { titre: 'Lire une ligne' },
    {
      code: `192.168.56.1 - - [16/May/2027:14:02:07 +0200] "GET /admin HTTP/1.1" 404 153 "-" "curl/8.14.1"`,
      legende: 'Qui, quand, quoi, quel résultat, quelle taille, avec quel logiciel',
    },
    "Le dernier champ, le `User-Agent`, est choisi par le client. Il peut mentir : c'est un indice, jamais une preuve.",
    { titre: 'Trois questions, trois commandes' },
    {
      code: `# 1. Qui fait le plus de requêtes ?
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head

# 2. Avec quels résultats ?
awk '{print $1, $9}' access.log | sort | uniq -c | sort -rn | head

# 3. À quelle minute les 404 s'accumulent-ils ?
awk '$9 == 404 {print substr($4, 2, 17)}' access.log | sort | uniq -c`,
      legende: '`$1` est l’adresse, `$4` la date, `$9` le code de réponse',
    },
    "Sur un site normal, les 404 sont rares et étalés. **400 en une minute**, depuis une seule adresse, ce n'est pas un humain.",
    { titre: 'Reconnaître une forme' },
    {
      tableau: {
        entete: ['Ce que tu vois', 'Ce que c’est sans doute'],
        lignes: [
          ['Des centaines de 404 à la suite', 'Recherche de pages cachées'],
          ['Beaucoup de 401 sur la connexion', 'Essais de mots de passe'],
          ['Des 401, puis un 302 ou un 200', 'Un essai a **réussi** : urgent'],
          ['Un essai par compte, sur beaucoup de comptes', 'Un mot de passe courant testé partout'],
          ['`/factures/40`, `41`, `42`…, tous en 200', "Lecture des données d'autrui, en série"],
          ['Une rafale de 500', 'Quelqu’un envoie des données inattendues'],
        ],
      },
    },
    'Ce sont les **succès** qui comptent. Mille échecs sont du bruit. Un succès juste après mille échecs est un incident.',
    { titre: 'Côté SSH' },
    {
      code: `journalctl -u ssh --since today | grep -E 'Failed|Accepted' |
  grep -oE '(Failed|Accepted) .* from [0-9.]+' | sort | uniq -c | sort -rn`,
      legende: 'Cherche une ligne « Accepted » depuis une adresse qui a beaucoup échoué',
    },
    { titre: 'Raconter' },
    'Transforme les lignes en **frise** : une heure, un fait, une source.',
    {
      code: `14:02  400 pages inexistantes demandées par 192.168.56.1   access.log
14:05  60 connexions refusées, même adresse                access.log
14:06  Une connexion acceptée                              access.log
14:07  20 factures lues, de 40 à 59                        access.log`,
      legende: 'Quatre lignes, et tout le monde a compris',
    },
    "Garde les faits séparés de l'interprétation. « 20 factures lues » est un fait. « Vol de données » est une conclusion, à écrire comme telle.",
    { titre: 'Ce que les journaux ne disent pas' },
    {
      liste: [
        "Le journal web ne contient pas le **corps** des requêtes : tu vois un essai de connexion, pas sur quel compte. C'est à l'application de le noter.",
        'Une adresse peut cacher tout un campus, ou un serveur intermédiaire.',
        "Deux machines mal à l'heure rendent la frise fausse. Vérifie le fuseau et la synchronisation.",
        "Un attaquant entré sur le serveur peut effacer ses traces. D'où l'intérêt d'envoyer les journaux **ailleurs**, au fur et à mesure.",
      ],
    },
  ],
  astuces: [
    "Fais l'exercice à l'aveugle : attaque ton labo un samedi, et n'ouvre les journaux que le mardi, sans tes notes. Compare ensuite.",
    'Dans chaque fiche de faille, ajoute une ligne « Détection » : quelle trace, dans quel fichier. Peu de débutants le font.',
    'Un journal ne doit contenir ni mot de passe, ni jeton, ni numéro de carte. En trouver un est une faille à signaler.',
    'Pour suivre en direct pendant ton test : `tail -f access.log` dans un second terminal.',
  ],
  liens: [
    {
      lien: 'journalctl',
      quoi: 'Toutes les options de journalctl',
      competences: ['DEF-1', 'LIN-3'],
    },
    { lien: 'owaspJournaux', quoi: 'Ce qu’une application doit noter', competences: ['DEF-1'] },
    { lien: 'attack', quoi: 'Nommer ce que tu as reconnu', competences: ['DEF-1', 'DEF-2'] },
  ],
  quiz: [
    q(
      'Soixante 401 sur la connexion, puis un 302, depuis la même adresse. Que comprendre ?',
      'Un mot de passe a sans doute été trouvé',
      [
        'Le serveur a bloqué l’attaquant',
        'Un robot d’indexation visite le site',
        "L'attaque a échoué, car aucun 200 n'apparaît dans le journal",
      ],
      'Après une connexion réussie, beaucoup de sites redirigent. C’est la ligne à traiter en urgence.',
    ),
    q(
      'Que montrent 400 réponses 404 en une minute, depuis une adresse ?',
      'Une recherche automatique de pages',
      [
        'Un lien cassé dans le menu du site',
        'Une panne du serveur web',
        'Un visiteur qui se trompe souvent en tapant les adresses',
      ],
      'Un lien cassé donnerait la même adresse à chaque fois, depuis beaucoup de visiteurs.',
    ),
    q(
      'Peut-on se fier au `User-Agent` ?',
      'Non, le client écrit ce qu’il veut',
      [
        'Oui, le navigateur le signe',
        'Oui, sauf en HTTP sans chiffrement',
        'Non, il ne figure pas dans les journaux',
      ],
      'Il reste un indice : beaucoup d’outils annoncent leur vrai nom, par oubli.',
    ),
    q(
      "Que fait `awk '{print $1}' access.log | sort | uniq -c | sort -rn` ?",
      'Compte les requêtes par adresse',
      [
        'Affiche les pages les plus demandées',
        'Supprime les lignes en double du fichier',
        'Trie le journal du plus ancien au plus récent',
      ],
      '`$1` est la première colonne, l’adresse. `uniq -c` compte, et `sort -rn` met les plus gros en haut.',
    ),
    q(
      'Pourquoi faut-il `sort` avant `uniq -c` ?',
      '`uniq` ne compare que les lignes voisines',
      [
        '`uniq` refuse un fichier trop long',
        "`sort` retire les adresses qui n'ont fait qu'une requête",
        '`uniq` ne lit que les nombres triés',
      ],
      'Sans tri, la même adresse serait comptée en plusieurs petits groupes.',
    ),
    q(
      'Le journal web montre un essai de connexion. Sur quel compte ?',
      'On ne sait pas, le corps n’y est pas',
      [
        'Le compte écrit dans la deuxième colonne',
        'Le compte lié à cette adresse IP',
        'Le dernier compte connecté avec succès au site',
      ],
      "Un formulaire envoie le nom dans le corps de la requête. C'est à l'application de journaliser le compte visé.",
    ),
    q(
      'Quelle phrase est un fait, et non une interprétation ?',
      '« 20 factures lues entre 14:07:40 et 14:07:59 »',
      [
        '« Le pirate a volé les données des clients »',
        '« Un concurrent cherche à nous nuire »',
        '« L’attaquant est très expérimenté et connaît bien notre système »',
      ],
      'Les faits se vérifient dans le journal. Les conclusions viennent après, annoncées comme telles.',
    ),
    q(
      'Pourquoi envoyer les journaux vers une autre machine ?',
      'Un intrus ne pourra pas les effacer',
      [
        'Pour que le site réponde plus vite',
        'Pour ne plus avoir à les lire',
        'Pour pouvoir y noter les mots de passe en sécurité',
      ],
      'Avec des droits élevés, il peut modifier tout ce qui est sur le serveur. La copie déjà partie reste intacte.',
    ),
    q(
      'Deux serveurs ont trois minutes d’écart. Quelle conséquence ?',
      "L'ordre des événements devient faux",
      [
        'Les journaux ne s’enregistrent plus',
        'Les adresses IP sont échangées entre les deux serveurs',
        'Aucune, seule la date compte',
      ],
      "On croirait que l'effet précède la cause. Une synchronisation NTP et un fuseau écrit évitent le piège.",
    ),
    q(
      'Tu trouves des mots de passe en clair dans un journal. Que faire ?',
      'Le signaler comme une faille',
      [
        'Rien, seuls les administrateurs le lisent',
        'Les copier dans le rapport pour preuve',
        'Changer le nom du fichier de journal',
      ],
      'Un journal est copié, sauvegardé et lu par beaucoup de monde. Dans le rapport, on les masque.',
    ),
    q(
      'Parmi mille lignes d’échec, que chercher en priorité ?',
      'Un succès de la même adresse',
      [
        'La toute première ligne d’échec',
        'Le nombre exact d’échecs par seconde',
        "Le pays d'origine de l'adresse",
      ],
      'Les échecs sont du bruit, permanent sur Internet. Un succès change tout : il faut agir.',
    ),
  ],
}

export const DEF_2: Module = {
  code: 'DEF-2',
  promesse: 'Nommer une technique avec ATT&CK, pour être compris de toutes les équipes.',
  lecon: [
    "Tu dis « j'ai testé des mots de passe », un autre dit « bruteforce », un troisième « credential attack ». **MITRE ATT&CK** met tout le monde d'accord : une liste publique de ce que font les vrais attaquants, avec un numéro pour chaque geste.",
    { titre: 'Trois niveaux' },
    {
      tableau: {
        entete: ['Niveau', 'Répond à', 'Exemple'],
        lignes: [
          ['**Tactique**', 'Pourquoi ?', 'Credential Access, `TA0006`'],
          ['**Technique**', 'Comment ?', 'Brute Force, `T1110`'],
          ['**Sous-technique**', 'Comment, plus précisément ?', 'Password Spraying, `T1110.003`'],
          ['**Procédure**', 'Qu’as-tu fait exactement ?', 'Ta commande, dans tes notes'],
        ],
      },
    },
    "La matrice se lit en colonnes : chaque colonne est une tactique, donc un **but**. Une attaque réelle passe de l'une à l'autre, sans suivre l'ordre à la lettre.",
    { titre: 'Les tactiques' },
    {
      liste: [
        '**Avant** : Reconnaissance, Resource Development.',
        '**Entrer et tenir** : Initial Access, Execution, Persistence, Privilege Escalation.',
        '**Ne pas se faire voir** : Stealth, Defense Impairment.',
        '**Avancer** : Credential Access, Discovery, Lateral Movement.',
        '**Finir** : Collection, Command and Control, Exfiltration, Impact.',
      ],
    },
    "Cela fait **15 tactiques** dans la version 20, celle d'octobre 2026. Beaucoup d'articles parlent encore de « Defense Evasion » : cette tactique n'est plus dans la liste. Vérifie toujours sur le site officiel, et cite la version.",
    { titre: 'Situer ce que tu fais en labo' },
    {
      tableau: {
        entete: ['Ton geste', 'Technique', 'Tactique'],
        lignes: [
          ['Scanner une cible de l’extérieur', '`T1595`, Active Scanning', 'Reconnaissance'],
          [
            'Exploiter un site exposé',
            '`T1190`, Exploit Public-Facing Application',
            'Initial Access',
          ],
          ['Scanner le réseau une fois entré', '`T1046`, Network Service Discovery', 'Discovery'],
          ['Essayer des mots de passe', '`T1110`, Brute Force', 'Credential Access'],
          [
            'Se connecter avec un compte trouvé',
            '`T1078`, Valid Accounts',
            'Plusieurs, selon le but',
          ],
          ['Kerberoasting (phase 4)', '`T1558.003`', 'Credential Access'],
        ],
      },
    },
    "Regarde les lignes 1 et 3 : **le même outil**, Nmap, mais deux techniques. Ce qui compte n'est pas l'outil, c'est le but et le moment.",
    { titre: 'La méthode' },
    {
      liste: [
        'Écris ton geste en une phrase, sans nom d’outil.',
        'Demande-toi **pourquoi** : tu as la tactique.',
        'Cherche dans cette colonne ce qui ressemble à ton **comment**.',
        'Lis la fiche en entier. Si elle ne décrit pas ce que tu as fait, cherche encore.',
      ],
    },
    { titre: 'Le vrai intérêt : la défense' },
    "Chaque fiche propose des **mesures** pour empêcher la technique, et des pistes pour la **détecter**. C'est là que ton rapport prend de la valeur :",
    {
      code: `Technique    T1110.003, Password Spraying (ATT&CK v20)
Ce que j'ai fait   Un seul mot de passe essayé sur 30 comptes du labo
Trace        30 échecs, 30 comptes, une adresse, en 2 minutes
Détecter     Alerte sur le nombre de comptes différents par adresse
Empêcher     Second facteur, refus des mots de passe courants`,
      legende: 'Une alerte « 5 échecs sur un compte » n’aurait rien vu : un seul échec par compte',
    },
    { titre: 'Ne pas tout confondre' },
    {
      liste: [
        '**CWE** décrit un défaut du logiciel. **CVE**, une faille précise. **ATT&CK**, un comportement.',
        'Un IDOR est une faille : `CWE-639`. ATT&CK ne décrit pas chaque faille web, donc ne force pas une correspondance.',
        "Une matrice toute verte ne veut pas dire « protégé ». Une technique a cent variantes, et une alerte n'en voit souvent qu'une.",
      ],
    },
  ],
  astuces: [
    'Ajoute le numéro ATT&CK dans tes fiches dès maintenant. À la fin de l’année, ta propre matrice se remplira toute seule.',
    "ATT&CK Navigator colorie la matrice dans le navigateur. Fais-en une avec ce que tu as pratiqué : c'est une belle page de portfolio.",
    'Les noms officiels sont en anglais. Garde-les tels quels, et explique en français à côté.',
    "En entretien, dire « T1110.003 » impressionne moins que d'expliquer pourquoi l'alerte habituelle ne la voit pas.",
  ],
  liens: [
    { lien: 'attack', quoi: 'La matrice officielle', competences: ['DEF-2'] },
    { lien: 'navigateurAttack', quoi: 'Colorier ta propre matrice', competences: ['DEF-2'] },
    { lien: 'thmMitre', quoi: 'MITRE', competences: ['DEF-2'] },
  ],
  quiz: [
    q(
      'Dans ATT&CK, que décrit une tactique ?',
      'Le but de l’attaquant',
      [
        "L'outil qu'il utilise",
        'La faille précise du logiciel visé',
        'Le groupe auquel il appartient',
      ],
      'Le pourquoi. La technique dit comment, et la procédure ce qui a été fait exactement.',
    ),
    q(
      'Que veut dire le `.003` dans `T1110.003` ?',
      "C'est une sous-technique",
      [
        'C’est la troisième version de la fiche',
        'C’est un niveau de gravité de 3 sur 10',
        'C’est la troisième étape d’une attaque type',
      ],
      '`T1110` est Brute Force, et `.003` précise Password Spraying.',
    ),
    q(
      'Tu lances Nmap depuis une machine déjà compromise, vers le réseau interne. Quelle tactique ?',
      'Discovery',
      ['Reconnaissance', 'Initial Access', 'Exfiltration'],
      'Tu es déjà dedans, tu explores : `T1046`. De l’extérieur, avant d’entrer, ce serait Reconnaissance.',
    ),
    q(
      'Un article parle de la tactique « Defense Evasion ». Que faire ?',
      'Vérifier la version : elle n’y est plus',
      [
        "L'ajouter à ta matrice, il en manque une",
        'La traduire en français dans ton rapport',
        "Ignorer l'article, son auteur a inventé ce nom",
      ],
      'Elle a longtemps existé. La version 20 contient Stealth et Defense Impairment, et compte 15 tactiques.',
    ),
    q(
      'Une alerte se déclenche après 5 échecs sur un même compte. Voit-elle le Password Spraying ?',
      'Non, il y a un seul échec par compte',
      [
        'Oui, car le total dépasse 5',
        'Oui, si les mots de passe essayés sont courants',
        'Non, car cette technique ne produit aucun échec',
      ],
      "Il faut compter les comptes différents visés par une même adresse. C'est tout l'intérêt de connaître la technique.",
    ),
    q(
      'Quelle référence pour nommer une faille IDOR ?',
      '`CWE-639`',
      ['`T1110`', '`TA0006`', '`CVE-639`'],
      'CWE classe les défauts des logiciels. ATT&CK classe les comportements des attaquants.',
    ),
    q(
      'Ton équipe détecte une technique, donc la case est verte. Est-on protégé ?',
      'Pas forcément, il existe des variantes',
      [
        'Oui, la technique est couverte',
        'Oui, à condition que la case soit aussi verte chez MITRE',
        'Non, car ATT&CK ne sert qu’aux attaquants',
      ],
      "Une alerte reconnaît souvent une façon de faire parmi beaucoup. Il faut tester, et noter ce qu'elle ne voit pas.",
    ),
    q(
      'Par quoi commencer pour situer un geste dans la matrice ?',
      'Se demander dans quel but on le fait',
      [
        "Chercher le nom de l'outil utilisé",
        'Prendre la première technique de la liste',
        "Compter le nombre de commandes qu'il a fallu taper",
      ],
      'Le but donne la colonne. Le même outil peut servir à plusieurs techniques.',
    ),
    q(
      'Que trouve-t-on dans une fiche de technique, en plus de la description ?',
      'Des mesures et des pistes de détection',
      [
        'Un exploit prêt à lancer',
        'La note CVSS de la technique',
        'La liste des entreprises qui y sont vulnérables',
      ],
      "C'est ce qui rend ATT&CK utile à la défense, et à tes rapports.",
    ),
    q(
      'Se connecter avec un vrai mot de passe volé, c’est quelle technique ?',
      'Valid Accounts',
      ['Brute Force', 'Active Scanning', 'Exploit Public-Facing Application'],
      '`T1078`. Elle est difficile à voir, car la connexion est normale : seuls l’heure, le lieu ou les actions trahissent l’intrus.',
    ),
    q(
      'Pourquoi citer la version d’ATT&CK dans un rapport ?',
      'Les noms et numéros évoluent',
      [
        'Chaque version coûte un abonnement',
        'Les anciennes versions sont interdites',
        'Le client doit installer la même version sur ses serveurs',
      ],
      'Une tactique peut disparaître ou être coupée en deux, comme en 2026. La version évite les malentendus.',
    ),
  ],
}
