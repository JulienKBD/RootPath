import { q, type Module } from './modele'

export const LIN_1: Module = {
  code: 'LIN-1',
  promesse: "Retrouver n'importe quelle information dans un système, sans souris.",
  lecon: [
    "En pentest, tu arrives souvent sur une machine avec un simple shell. Tout ce que tu cherches est dans un fichier : un mot de passe oublié, une configuration, une trace. Savoir chercher vite, c'est la moitié du travail.",
    { titre: 'Se repérer' },
    'Un chemin **absolu** part de la racine `/`. Un chemin **relatif** part du dossier courant. `.` est le dossier courant, `..` son parent, `~` ton dossier personnel.',
    {
      tableau: {
        entete: ['Dossier', "Ce qu'on y trouve"],
        lignes: [
          ['`/etc`', 'La configuration du système et des services'],
          ['`/var/log`', 'Les journaux'],
          ['`/home`, `/root`', 'Les dossiers personnels, celui de root à part'],
          ['`/tmp`', 'Un espace où tout le monde peut écrire'],
          ['`/proc`', "L'état du noyau et des processus, présenté comme des fichiers"],
        ],
      },
    },
    { titre: 'Brancher les commandes entre elles' },
    "Chaque programme a trois flux : l'entrée (0), la sortie (1) et les erreurs (2). Le **pipe** `|` donne la sortie d'une commande à la suivante. Les **redirections** envoient un flux dans un fichier.",
    {
      code: `ls /etc > liste.txt        # remplace le fichier
ls /etc >> liste.txt       # ajoute à la fin
find / -name '*.bak' 2>/dev/null     # jette les erreurs
commande > tout.txt 2>&1   # sortie et erreurs ensemble`,
      legende: 'Les redirections à connaître par cœur',
    },
    { titre: 'find cherche des fichiers, grep cherche dans les fichiers' },
    {
      code: `find /var -name '*.conf' -type f 2>/dev/null
find /home -mtime -2              # modifiés depuis moins de 2 jours
find / -size +50M -type f 2>/dev/null
grep -rni 'password' /etc 2>/dev/null
grep -v '^#' /etc/ssh/sshd_config  # tout sauf les commentaires`,
      legende: 'À essayer dans ton labo',
    },
    'Pour `grep` : `-r` descend dans les dossiers, `-n` donne le numéro de ligne, `-i` ignore la casse, `-v` inverse, `-l` ne donne que le nom des fichiers.',
    { titre: 'Trier et compter' },
    {
      code: `cut -d: -f1,7 /etc/passwd | sort
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head`,
      legende: 'Comptes et shells, puis les adresses les plus bavardes',
    },
    "`uniq` ne regroupe que les lignes **voisines** qui se ressemblent. C'est pour ça qu'on trie toujours avant.",
  ],
  astuces: [
    'Mets les motifs de `find` et `grep` entre guillemets simples. Sinon le shell remplace `*` lui-même, avant de lancer la commande.',
    'Ajoute `2>/dev/null` quand tu cherches sans être root : les « Permission denied » noient les vrais résultats.',
    'Un nom de fichier qui commence par un tiret passe pour une option. Écris `cat ./-notes`.',
    "`man find`, puis `/mot` pour chercher dans la page : plus rapide que le web une fois l'habitude prise.",
  ],
  liens: [
    { lien: 'thmLinux1', quoi: 'Linux Fundamentals Part 1', competences: ['LIN-1'] },
    { lien: 'bandit', quoi: 'Bandit, niveaux 0 à 10', competences: ['LIN-1'] },
    {
      lien: 'linuxJourney',
      quoi: 'Le cours complet, à lire au besoin',
      competences: ['LIN-1', 'LIN-3'],
    },
  ],
  quiz: [
    q(
      'Que fait `commande > sortie.txt` si le fichier existe déjà ?',
      'Il est vidé, puis réécrit',
      [
        'La sortie est ajoutée à la fin',
        'Le shell refuse et affiche une erreur',
        'Une copie `.bak` est créée avant',
      ],
      'Un seul chevron remplace le contenu. Pour ajouter à la fin, il faut `>>`.',
    ),
    q(
      "Pourquoi écrire `2>/dev/null` à la fin d'un `find /` ?",
      "Pour jeter les messages d'erreur",
      [
        'Pour lancer la recherche en tâche de fond',
        'Pour chercher aussi dans les fichiers cachés',
        'Pour limiter la recherche à deux niveaux',
      ],
      "2 est le flux des erreurs, et `/dev/null` fait disparaître ce qu'on y envoie. Les « Permission denied » ne polluent plus le résultat.",
    ),
    q(
      'Quelle commande cherche le mot « token » dans le contenu de tous les fichiers de `/opt` ?',
      '`grep -r token /opt`',
      ['`find /opt -name token`', '`ls -R /opt | grep token`', '`cat /opt | grep token`'],
      '`grep -r` lit le contenu, dossier par dossier. `find -name` et `ls -R` ne regardent que les noms, et `cat` ne lit pas un dossier.',
    ),
    q(
      'Pourquoi écrit-on `sort | uniq -c` et pas `uniq -c` tout seul ?',
      'uniq ne compare que des lignes voisines',
      [
        "uniq refuse une entrée qui n'est pas triée",
        'uniq a besoin que les lignes soient des nombres',
        'sort retire déjà les doublons à sa place',
      ],
      'Deux lignes identiques mais éloignées ne seraient pas regroupées. Le tri les rapproche.',
    ),
    q(
      'Tu es dans `/home/julien/notes`. Où mène `../../`?',
      '`/home`',
      ['`/home/julien`', '`/`', '`/home/julien/notes`'],
      "Chaque `..` remonte d'un niveau : de `notes` à `julien`, puis de `julien` à `home`.",
    ),
    q(
      'Que fait `grep -v erreur journal.log` ?',
      'Affiche les lignes sans « erreur »',
      [
        'Affiche les lignes avec « erreur », numérotées',
        'Compte les lignes contenant « erreur »',
        'Vérifie que le fichier est lisible, sans rien afficher',
      ],
      "`-v` inverse la recherche. Pour compter c'est `-c`, pour numéroter `-n`.",
    ),
    q(
      'Où regarder en premier pour lire la configuration du serveur SSH ?',
      '`/etc/ssh`',
      ['`/var/ssh`', '`/usr/bin/ssh`', '`/home/ssh`'],
      '`/etc` contient la configuration. Celle du serveur est dans `/etc/ssh/sshd_config`.',
    ),
    q(
      'Quelle commande trouve les fichiers modifiés depuis moins de 24 heures dans `/var` ?',
      '`find /var -type f -mtime -1`',
      [
        '`find /var -type f -mtime 1`',
        '`find /var -type f -mtime +1`',
        '`find /var -type f -size -1`',
      ],
      "`-1` veut dire « moins d'un jour ». `+1` désigne les fichiers plus vieux, et `1` tout seul une tranche précise, entre 24 et 48 h.",
    ),
    q(
      'Comment lire un fichier nommé exactement `-secret` dans le dossier courant ?',
      '`cat ./-secret`',
      ['`cat -secret`', '`cat "-secret"`', '`cat \\-secret`'],
      'Pour `cat`, un argument qui commence par un tiret est une option, même entre guillemets. Un chemin comme `./-secret` lève le doute.',
    ),
    q(
      'À quoi sert le pipe dans `ps aux | grep ssh` ?',
      'À donner la sortie de `ps` en entrée à `grep`',
      [
        'À lancer `grep` seulement si `ps` réussit',
        'À écrire le résultat de `ps` dans le fichier `grep`',
        "À lancer les deux commandes l'une après l'autre",
      ],
      "Le pipe relie la sortie standard de l'une à l'entrée standard de l'autre. « Seulement si réussite » s'écrit `&&`.",
    ),
  ],
}

export const LIN_2: Module = {
  code: 'LIN-2',
  promesse: "Lire des droits d'un coup d'œil, et repérer ceux qui mènent à root.",
  lecon: [
    "La plupart des élévations de privilèges sous Linux viennent d'un droit trop large. Avant de les exploiter, il faut savoir les lire sans hésiter.",
    { titre: 'Lire une ligne de ls -l' },
    {
      code: `-rwxr-x--- 1 alice dev 4096 rapport.sh
│└┬┘└┬┘└┬┘   │     └ groupe
│ │  │  │    └ propriétaire
│ │  │  └ les autres : rien
│ │  └ le groupe : lire et exécuter
│ └ le propriétaire : tout
└ type : - fichier, d dossier, l lien`,
    },
    "Le noyau applique **un seul** bloc : celui du propriétaire si c'est toi, sinon celui du groupe si tu en fais partie, sinon celui des autres. Les blocs ne s'additionnent pas.",
    { titre: 'Les chiffres' },
    'Lire vaut 4, écrire 2, exécuter 1. On additionne par bloc : `rwx` fait 7, `r-x` fait 5, `rw-` fait 6. Le fichier ci-dessus est donc en `750`.',
    {
      code: `chmod 640 secret.conf        # rw-r-----
chmod u+x script.sh          # ajoute x au propriétaire
chown alice:dev rapport.sh   # propriétaire et groupe`,
    },
    { titre: 'Sur un dossier, le sens change' },
    {
      liste: [
        '**r** : voir la liste des noms.',
        '**w** : créer, renommer et supprimer des fichiers dedans (avec x).',
        "**x** : traverser le dossier, donc atteindre ce qu'il contient.",
      ],
    },
    'Conséquence souvent oubliée : supprimer un fichier dépend des droits du **dossier**, pas de ceux du fichier.',
    { titre: 'Les bits spéciaux' },
    "Un programme **SUID** (`s` à la place du `x` du propriétaire, chiffre 4 devant) s'exécute avec les droits de son propriétaire. `passwd` en a besoin pour modifier `/etc/shadow`. Mais un éditeur ou un interpréteur SUID root donne root à tout le monde.",
    'Le **sticky bit** (`t`, chiffre 1), présent sur `/tmp`, empêche de supprimer les fichiers des autres.',
    {
      code: `find / -perm -4000 -type f 2>/dev/null   # tous les SUID
sudo -l                                  # ce que je peux lancer avec sudo
stat -c '%a %U:%G %n' /etc/shadow`,
      legende: "Les premières vérifications d'un pentesteur",
    },
    { titre: 'sudo, à donner au compte-gouttes' },
    "`sudo` lance une commande avec les droits d'un autre, selon `/etc/sudoers`. Autoriser `vim`, `less` ou `find` revient à donner un shell root : ces programmes savent en lancer un. **La correction** : une commande précise, avec son chemin complet, et modifiée avec `visudo`, qui vérifie la syntaxe.",
  ],
  astuces: [
    'Face à un SUID inhabituel ou à une règle sudo, cherche le nom du programme sur GTFOBins.',
    "`chmod 777` n'est jamais une réparation. Demande-toi qui doit vraiment écrire, puis change le propriétaire ou le groupe.",
    "`umask 022` retire l'écriture au groupe et aux autres : les nouveaux fichiers naissent en 644, les dossiers en 755.",
    'Après avoir ajouté un compte à un groupe, il faut rouvrir la session. `id` montre les groupes réellement actifs.',
  ],
  liens: [
    { lien: 'thmLinux2', quoi: 'Linux Fundamentals Part 2', competences: ['LIN-2'] },
    {
      lien: 'gtfobins',
      quoi: 'Les programmes dangereux en SUID ou avec sudo',
      competences: ['LIN-2', 'PEN-8'],
    },
    { lien: 'manChmod', quoi: 'La page de manuel de chmod', competences: ['LIN-2'] },
  ],
  quiz: [
    q(
      'Que vaut `rw-r-----` en chiffres ?',
      '640',
      ['620', '460', '644'],
      'rw- = 4+2 = 6, r-- = 4, --- = 0.',
    ),
    q(
      'Un fichier est en `----rwx---`. Tu en es propriétaire et membre de son groupe. Peux-tu le lire ?',
      "Non, seul le bloc du propriétaire s'applique",
      [
        'Oui, grâce aux droits du groupe',
        'Oui, un propriétaire peut toujours lire',
        'Non, car il manque le droit x aux autres',
      ],
      "Le noyau s'arrête au premier bloc qui te correspond. Propriétaire, tu n'as rien. Tu peux en revanche changer les droits avec `chmod`.",
    ),
    q(
      'De quoi dépend le droit de supprimer un fichier ?',
      'Des droits w et x sur le dossier',
      [
        'Du droit w sur le fichier',
        'Du droit x sur le fichier',
        'Du propriétaire du fichier uniquement',
      ],
      "Supprimer, c'est modifier la liste contenue dans le dossier. Le sticky bit ajoute une limite, comme sur `/tmp`.",
    ),
    q(
      'Que fait un programme SUID appartenant à root ?',
      "Il s'exécute avec les droits de root",
      [
        'Il ne peut être lancé que par root',
        'Il demande le mot de passe de root',
        'Il ne peut être modifié que par root',
      ],
      "C'est voulu pour `passwd`, mais dangereux pour tout programme capable de lire, d'écrire ou de lancer un shell.",
    ),
    q(
      'Quelle commande liste les fichiers SUID du système ?',
      '`find / -perm -4000 2>/dev/null`',
      ['`find / -perm -1000 2>/dev/null`', '`ls -R / | grep suid`', '`grep -r SUID /etc`'],
      '4000 est le bit SUID, 2000 le SGID et 1000 le sticky bit. Le tiret veut dire « au moins ces bits ».',
    ),
    q(
      'Tu peux lancer `sudo less /var/log/syslog`. Où est le risque ?',
      'less peut lancer un shell, donc un shell root',
      [
        'Aucun, less ne fait que lire',
        'less peut effacer le fichier en quittant',
        'Le journal pourrait remplir le disque',
      ],
      'Dans `less`, taper `!sh` ouvre un shell avec les droits du programme. GTFOBins recense ces échappatoires.',
    ),
    q(
      'À quoi sert le droit x sur un dossier ?',
      'À le traverser pour atteindre son contenu',
      [
        "À lister les noms qu'il contient",
        'À exécuter tous ses fichiers',
        'À y créer de nouveaux fichiers',
      ],
      'Avec x sans r, on peut ouvrir un fichier dont on connaît le nom, mais pas voir la liste.',
    ),
    q(
      'À quoi sert le `t` dans `drwxrwxrwt` sur `/tmp` ?',
      "À n'effacer que ses propres fichiers",
      [
        'À vider le dossier au démarrage',
        'À chiffrer les fichiers temporaires',
        "À interdire l'exécution de programmes",
      ],
      "C'est le sticky bit : tout le monde écrit, mais chacun ne supprime que ce qui lui appartient.",
    ),
    q(
      'Avec `umask 027`, quels droits aura un nouveau dossier ?',
      '750',
      ['727', '640', '757'],
      'Un dossier part de 777. On retire 0, 2 et 7 : il reste 7, 5 et 0. Un fichier, lui, part de 666 et donnerait 640.',
    ),
    q(
      'Un script de sauvegarde lancé par root est en `rwxrwxrwx`. Que peut faire un simple utilisateur ?',
      'Le modifier pour que root exécute son code',
      [
        'Rien, il faut être root pour le lancer',
        'Le lire, sans pouvoir le changer',
        'Le lancer directement avec les droits de root',
      ],
      "Tout le monde peut l'écrire. Au prochain passage, root exécutera ce qu'on y a ajouté. Il faut réserver l'écriture à root.",
    ),
    q(
      'Pourquoi modifier les règles de sudo avec `visudo` ?',
      "Il vérifie la syntaxe avant d'enregistrer",
      [
        'Il chiffre le fichier',
        'Il est le seul éditeur installé partout',
        'Il applique la règle à tous les groupes',
      ],
      "Un fichier sudoers invalide peut te priver de sudo sur la machine. `visudo` refuse d'enregistrer une erreur sans te prévenir.",
    ),
  ],
}

export const LIN_3: Module = {
  code: 'LIN-3',
  promesse: "Partir d'un service en panne et remonter à la cause, avec méthode.",
  lecon: [
    'Un service qui refuse de démarrer dit presque toujours pourquoi. Il suffit de poser les bonnes questions dans le bon ordre. Le même réflexe sert à comprendre ce qui tourne sur une cible, et à retrouver sa propre attaque.',
    { titre: 'Processus' },
    "Un processus est un programme en cours, avec un numéro (**PID**), un parent et un utilisateur. Les services s'exécutent en arrière-plan, sous des comptes à eux : `www-data` pour un serveur web, par exemple.",
    {
      code: `ps aux                 # tous les processus
ps -ef --forest        # avec les liens de parenté
kill 1234              # demande l'arrêt (SIGTERM)
kill -9 1234           # force l'arrêt (SIGKILL)`,
    },
    '`SIGTERM` laisse au programme le temps de fermer ses fichiers. `SIGKILL` ne lui laisse rien faire : garde-le pour la fin.',
    { titre: 'Services avec systemd' },
    {
      code: `systemctl status ssh       # état et dernières lignes du journal
systemctl start ssh        # démarre maintenant
systemctl enable ssh       # démarrera avec la machine
systemctl cat ssh          # le fichier qui décrit le service
systemctl --failed         # tout ce qui est en échec`,
    },
    "`start` et `enable` sont indépendants : un service peut tourner sans être activé au démarrage, et l'inverse. Après avoir modifié un fichier de service, lance `systemctl daemon-reload`.",
    { titre: 'Journaux' },
    {
      code: `journalctl -u ssh -b            # ce service, depuis le démarrage
journalctl -u ssh -f            # en direct
journalctl -p err --since today # les erreurs du jour
sudo grep 'Failed password' /var/log/auth.log`,
      legende: '`auth.log` existe sur Debian et Ubuntu, si rsyslog est installé',
    },
    { titre: 'La méthode, dans cet ordre' },
    {
      liste: [
        '**État** : `systemctl status`. Actif, en échec, ou jamais lancé ?',
        '**Journal** : `journalctl -u`. Lis la première erreur, les suivantes en découlent souvent.',
        '**Configuration** : beaucoup de services savent se relire, comme `sshd -t`, `nginx -t` ou `apachectl configtest`.',
        '**Port** : `ss -ltnp`. Est-il déjà pris par un autre programme ?',
        '**Droits** : le compte du service peut-il lire ses fichiers et écrire où il doit ?',
        '**Ressources** : `df -h` pour le disque, `free -h` pour la mémoire.',
      ],
    },
    'Change **une seule chose à la fois**, puis réessaie. Sinon, tu ne sauras pas ce qui a réparé la panne.',
  ],
  astuces: [
    "Une adresse d'écoute `127.0.0.1` n'est joignable que depuis la machine elle-même. `0.0.0.0` écoute sur toutes les interfaces.",
    'Un disque plein provoque des pannes très bizarres. `df -h` coûte une seconde, fais-le tôt.',
    'Sous 1024, un port demande un privilège particulier. Un service sans droits ne peut pas ouvrir le 80.',
    "Note l'heure de ton test avant de lire les journaux : tu retrouveras ta ligne bien plus vite.",
  ],
  liens: [
    { lien: 'thmLinux3', quoi: 'Linux Fundamentals Part 3', competences: ['LIN-3'] },
    {
      lien: 'journalctl',
      quoi: 'Toutes les options de journalctl',
      competences: ['LIN-3', 'DEF-1'],
    },
  ],
  quiz: [
    q(
      'Un service vient de passer en échec. Quelle commande donne le plus vite un premier indice ?',
      '`systemctl status nom`',
      ['`systemctl enable nom`', '`ps aux | grep nom`', '`reboot`'],
      "Elle donne l'état, le code de sortie et les dernières lignes du journal. `journalctl -u nom` donne ensuite le détail.",
    ),
    q(
      'Quelle différence entre `systemctl start` et `systemctl enable` ?',
      'start agit maintenant, enable au prochain démarrage',
      [
        'start est temporaire, enable redémarre après un échec',
        "Aucune, enable est l'ancien nom de start",
        'start demande root, enable non',
      ],
      "Les deux sont indépendants. `systemctl enable --now` fait les deux d'un coup.",
    ),
    q(
      'Pourquoi essayer `kill` avant `kill -9` ?',
      'Le programme peut se fermer proprement',
      [
        '`kill -9` ne marche que pour root',
        '`kill` arrête aussi les processus enfants',
        '`kill -9` redémarre le service',
      ],
      "SIGTERM (15) peut être traité par le programme. SIGKILL (9) ne le peut pas : fichiers et verrous restent en l'état.",
    ),
    q(
      'nginx ne démarre pas : « Address already in use ». Que lancer ?',
      '`ss -ltnp`',
      ['`df -h`', '`chmod 777 /etc/nginx`', '`ip addr`'],
      'Le port est déjà pris. `ss -ltnp` montre les ports TCP en écoute et, avec les droits de root, le programme derrière chacun.',
    ),
    q(
      'Que montre `journalctl -u ssh -b` ?',
      'Le journal de ssh depuis le démarrage',
      [
        'Le journal de ssh en direct',
        'Les connexions ssh bloquées',
        'Une sauvegarde de la configuration ssh',
      ],
      "`-u` choisit le service, `-b` limite au démarrage en cours. Pour suivre en direct, c'est `-f`.",
    ),
    q(
      "Un service écoute sur `127.0.0.1:3306`. Qui peut s'y connecter directement ?",
      'Seulement la machine elle-même',
      ['Tout le réseau local', 'Tout Internet', 'Seulement root'],
      "127.0.0.1 est l'interface locale. C'est un bon réglage pour une base de données utilisée par le serveur web de la même machine.",
    ),
    q(
      'Tu as modifié le fichier `.service` et rien ne change. Que manque-t-il ?',
      '`systemctl daemon-reload`, puis un redémarrage du service',
      [
        '`systemctl enable`, puis une nouvelle session',
        'Un `chmod +x` sur le fichier',
        'Un redémarrage complet de la machine',
      ],
      'systemd garde les fichiers en mémoire. `daemon-reload` les relit, puis `restart` relance le service avec.',
    ),
    q(
      "Dans un journal avec vingt erreurs à la suite, laquelle lire d'abord ?",
      'La première',
      ['La dernière', 'La plus longue', 'Celle qui revient le plus'],
      'Les suivantes sont souvent des conséquences de la première.',
    ),
    q(
      'Où chercher les échecs de connexion SSH sur Debian ou Ubuntu ?',
      '`/var/log/auth.log` ou `journalctl -u ssh`',
      ['`/etc/passwd` ou `/etc/shadow`', '`/var/log/dmesg` ou `/proc/net`', '`~/.ssh/known_hosts`'],
      "Les événements d'authentification vont dans auth.log si rsyslog est installé, et dans tous les cas dans le journal de systemd.",
    ),
    q(
      'Un service web tourne sous `www-data` et répond « Permission denied » sur un fichier. Quelle est la bonne correction ?',
      'Donner à www-data la lecture de ce fichier',
      ['Lancer le service en root', 'Passer tout le dossier en 777', 'Désactiver les journaux'],
      'Le droit le plus étroit qui suffit. Lancer en root ou ouvrir à tous transformerait une petite panne en faille.',
    ),
  ],
}

export const WIN_1: Module = {
  code: 'WIN-1',
  promesse: 'Savoir où regarder sur un Windows : comptes, services, registre et journaux.',
  lecon: [
    "La plupart des entreprises tournent sous Windows. Tu n'as pas besoin d'en être expert pour commencer, mais tu dois savoir où se cachent les réponses, et les obtenir en PowerShell.",
    { titre: 'PowerShell renvoie des objets' },
    'Sous Linux, un pipe transporte du texte. En PowerShell, il transporte des **objets** avec des propriétés. On filtre et on choisit des colonnes sans découper de texte.',
    {
      code: `Get-Command *service*          # trouver une commande
Get-Help Get-Service -Examples
Get-Service | Get-Member       # les propriétés disponibles
Get-Service | Where-Object Status -eq 'Running' |
  Select-Object Name, StartType`,
      legende: 'Les commandes se nomment toujours Verbe-Nom',
    },
    { titre: 'Comptes et droits' },
    "Windows identifie chaque compte par un **SID**, pas par son nom. Celui de l'administrateur intégré finit toujours par `-500`, même renommé. Au-dessus des administrateurs, le compte **SYSTEM** (`S-1-5-18`) fait tourner le cœur du système : c'est la cible d'une élévation de privilèges.",
    {
      code: `whoami /all                    # mon SID, mes groupes, mes privilèges
Get-LocalUser
Get-LocalGroupMember -SID S-1-5-32-544   # les administrateurs`,
      legende: 'Le SID évite le problème du nom traduit : « Administrateurs » en français',
    },
    "L'**UAC** fait travailler un administrateur avec des droits réduits tant qu'il n'a pas confirmé. « Exécuter en tant qu'administrateur » donne les droits complets.",
    { titre: 'Services' },
    "Un service tourne en arrière-plan, sous un compte. S'il tourne en SYSTEM et qu'un utilisateur ordinaire peut remplacer son programme, cet utilisateur devient SYSTEM.",
    {
      code: `Get-CimInstance Win32_Service |
  Select-Object Name, StartName, PathName
icacls 'C:\\Program Files\\App\\service.exe'   # qui peut l'écrire ?`,
    },
    { titre: 'Registre' },
    "Le registre est la base de configuration de Windows. `HKLM` concerne la machine, `HKCU` l'utilisateur connecté. Les clés `Run` lancent des programmes à l'ouverture de session : un endroit classique pour s'installer durablement.",
    {
      code: `Get-ItemProperty 'HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'`,
    },
    { titre: 'Journaux' },
    {
      tableau: {
        entete: ['ID', 'Signification'],
        lignes: [
          ['4624', 'Connexion réussie'],
          ['4625', 'Connexion échouée'],
          ['4688', 'Nouveau processus (si cet audit est activé)'],
          ['7045', 'Nouveau service installé (journal System)'],
        ],
      },
    },
    {
      code: `Get-WinEvent -FilterHashtable @{ LogName='Security'; Id=4625 } -MaxEvents 20`,
      legende: 'Le journal Security demande une console administrateur',
    },
  ],
  astuces: [
    "La politique d'exécution de PowerShell évite les erreurs, pas les attaques : `-ExecutionPolicy Bypass` suffit à la contourner. Ce n'est pas une barrière de sécurité.",
    '`Get-Member` est ton meilleur ami : quand tu ne sais pas quoi filtrer, regarde les propriétés.',
    "Une rafale de 4625 suivie d'un 4624 sur le même compte ressemble à un mot de passe deviné.",
    'Les empreintes des comptes locaux sont dans la ruche SAM, verrouillée tant que Windows tourne.',
  ],
  liens: [
    {
      lien: 'thmWindows2',
      quoi: 'Windows Fundamentals 2 : services, registre, observateur',
      competences: ['WIN-1'],
    },
    { lien: 'thmPowershell', quoi: 'Windows PowerShell', competences: ['WIN-1'] },
    { lien: 'powershell', quoi: 'Le cours officiel, en français', competences: ['WIN-1'] },
  ],
  quiz: [
    q(
      "Qu'est-ce qui circule dans un pipe PowerShell ?",
      'Des objets avec des propriétés',
      ['Du texte, ligne par ligne', 'Des fichiers temporaires', 'Des clés de registre'],
      "C'est pour cela que `Where-Object` et `Select-Object` marchent sans découper de texte.",
    ),
    q(
      "L'administrateur intégré a été renommé « bob ». Comment le reconnaître ?",
      'Son SID finit par -500',
      [
        'Son SID finit par -1000',
        'Il est le seul sans SID',
        'Son dossier contient un fichier admin.ini',
      ],
      'Le dernier nombre du SID ne change pas avec le nom. Les comptes ordinaires commencent à 1000.',
    ),
    q(
      'Quel compte vise une élévation de privilèges locale ?',
      'SYSTEM',
      ['Invité', 'LocalService', 'HKLM'],
      'SYSTEM a la main sur toute la machine. LocalService est au contraire un compte de service limité, et HKLM une partie du registre.',
    ),
    q(
      "Quel identifiant d'événement signale une connexion échouée ?",
      '4625',
      ['4624', '4688', '7045'],
      '4624 est une réussite, 4688 un nouveau processus, 7045 un nouveau service.',
    ),
    q(
      "Un service SYSTEM lance un programme qu'un utilisateur ordinaire peut remplacer. Que risque-t-on ?",
      'Cet utilisateur fait exécuter son code en SYSTEM',
      [
        "Le service s'arrête, sans autre conséquence",
        "L'utilisateur perd l'accès à sa session",
        'Rien, car Windows vérifie la signature de tout programme',
      ],
      "Au redémarrage du service, c'est le programme remplacé qui tourne en SYSTEM. On corrige les droits du fichier et du dossier.",
    ),
    q(
      "Où trouver des programmes lancés à l'ouverture de session ?",
      'Dans les clés `Run` du registre',
      ['Dans la ruche SAM', 'Dans le journal Security', 'Dans `C:\\Windows\\Temp`'],
      "`HKLM` et `HKCU` ont chacune leur clé `Run`. C'est un endroit classique pour la persistance.",
    ),
    q(
      "Que protège vraiment la politique d'exécution de PowerShell ?",
      'Des lancements par erreur',
      ['De tout script malveillant', 'Des connexions à distance', 'De la modification du registre'],
      'Un attaquant la contourne avec une simple option. Il ne faut pas compter dessus comme sur une barrière.',
    ),
    q(
      'Tu ne connais pas les propriétés renvoyées par `Get-Service`. Que faire ?',
      '`Get-Service | Get-Member`',
      ['`Get-Service | Get-Help`', '`Get-Service --help`', '`Get-Property Get-Service`'],
      '`Get-Member` décrit les objets qui passent dans le pipe : leurs propriétés et leurs méthodes.',
    ),
    q(
      'Différence entre `HKLM` et `HKCU` ?',
      "HKLM vaut pour la machine, HKCU pour l'utilisateur connecté",
      [
        'HKLM vaut pour les services, HKCU pour les fichiers',
        'HKLM est en lecture seule, HKCU en écriture',
        "HKLM est l'ancien nom de HKCU",
      ],
      "Écrire dans HKLM demande en général des droits d'administrateur, alors que chacun modifie son HKCU.",
    ),
    q(
      "À quoi sert l'UAC ?",
      "À n'utiliser les droits d'administrateur qu'après confirmation",
      [
        'À chiffrer la session des administrateurs',
        'À bloquer un compte après cinq essais',
        'À supprimer les comptes inutilisés',
      ],
      'Un administrateur travaille avec un jeton réduit, et obtient le jeton complet quand il accepte la demande.',
    ),
    q(
      'Quinze événements 4625 puis un 4624 sur le même compte, en une minute. Quelle hypothèse vérifier ?',
      'Un mot de passe deviné',
      ['Une mise à jour de Windows', "L'installation d'un service", 'Un disque plein'],
      "Des échecs en rafale puis une réussite : c'est la forme d'une attaque sur les mots de passe. L'adresse source confirme ou non.",
    ),
  ],
}
