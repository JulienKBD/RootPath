import { q, type Module } from './modele'

export const PEN_1: Module = {
  code: 'PEN-1',
  promesse: "Savoir exactement ce que tu as le droit de tester, et l'écrire.",
  lecon: [
    "Ce qui sépare un pentesteur d'un délinquant, c'est un document signé. Les gestes techniques sont les mêmes. Cette leçon vient en premier parce qu'elle conditionne toutes les autres.",
    { titre: 'Ce que dit la loi' },
    "En France, l'article 323-1 du Code pénal punit l'accès frauduleux à un système, **même sans dégât ni vol** : jusqu'à 3 ans de prison et 100 000 € d'amende, davantage dans les cas aggravés. Taïwan le sanctionne aussi. « Je voulais juste voir » ou « c'était mal protégé » n'excusent rien.",
    'Tu peux tester :',
    {
      liste: [
        'tes propres machines ;',
        'les plateformes prévues pour (TryHackMe, HTB, Root-Me, PortSwigger), dans leurs règles ;',
        "un périmètre pour lequel tu as une **autorisation écrite** de quelqu'un qui a le droit de la donner.",
      ],
    },
    "Attention à ce dernier point : un serveur loué chez un hébergeur ou un service tiers n'appartient pas à ton client. Il ne peut pas toujours t'y autoriser seul.",
    { titre: "Les règles d'engagement" },
    {
      tableau: {
        entete: ['Rubrique', 'Exemple'],
        lignes: [
          ['Dans le périmètre', '`10.10.8.0/22`, `app.exemple.test`'],
          ['Hors périmètre', "La messagerie, le site d'un partenaire"],
          ['Dates et horaires', 'Du 10 au 14 mai, de 20 h à 6 h'],
          ['Interdit', 'Déni de service, hameçonnage, destruction de données'],
          ['Contacts', 'Un nom et un numéro joignables pendant le test'],
          ['Données', 'Ce qu’on garde, comment, et quand on efface'],
          ['Accord', 'Nom, fonction, date, signature'],
        ],
      },
    },
    { titre: 'Trois façons de tester' },
    'En **boîte noire**, tu ne sais rien, comme un attaquant extérieur. En **boîte grise**, tu as un compte ou un peu de documentation : souvent le meilleur rapport entre temps et résultats. En **boîte blanche**, tu as tout, code compris.',
    { titre: 'Pendant le test' },
    {
      liste: [
        "Un doute sur une cible ? Tu t'arrêtes et tu demandes, **par écrit**.",
        'Une faille critique ? Tu préviens tout de suite, sans attendre le rapport.',
        'Une vraie donnée personnelle ? Tu prends le strict minimum pour prouver, et tu la masques.',
        "Tu notes l'heure de chaque action : le client doit pouvoir distinguer ton test d'une vraie attaque.",
      ],
    },
    { titre: 'Et ton labo ?' },
    "Les machines vulnérables sont faites pour être attaquées. Sur le Wi-Fi du campus, elles le seraient par d'autres. En réseau **host-only**, elles ne voient que ton ordinateur. Vérifie-le depuis la cible :",
    {
      code: `ip route                      # pas de ligne « default »
ping -c 2 1.1.1.1             # doit échouer
curl -m 5 http://example.com  # doit échouer aussi`,
    },
  ],
  astuces: [
    "Écris tes propres règles d'engagement pour ton labo. C'est un bon entraînement, et une pièce pour ton portfolio.",
    "Copie le périmètre dans un fichier et donne ce fichier à tes outils (`nmap -iL cibles.txt`). Moins de frappe, moins d'erreurs.",
    'Un programme de bug bounty publie ses règles. Elles valent autorisation, mais seulement dans leurs limites.',
    "« Le responsable est d'accord », dit à l'oral, ne te protège pas.",
  ],
  liens: [
    { lien: 'thmPentest', quoi: 'Pentesting Fundamentals', competences: ['PEN-1'] },
    { lien: 'kali', quoi: 'Installer Kali en machine virtuelle', competences: ['PEN-1'] },
  ],
  quiz: [
    q(
      'Tu entres dans un système mal protégé, sans rien toucher. Est-ce un délit en France ?',
      "Oui, l'accès frauduleux suffit",
      [
        'Non, il faut un dégât',
        "Non, s'il n'y avait pas de mot de passe",
        'Oui, mais seulement pour une entreprise',
      ],
      "L'article 323-1 punit l'accès lui-même. Modifier ou supprimer des données aggrave la peine.",
    ),
    q(
      'Pendant un test, tu découvres un serveur intéressant hors du périmètre. Que fais-tu ?',
      'Tu le signales et tu attends un accord écrit',
      [
        'Tu le scannes sans exploiter',
        "Tu l'inclus et tu l'expliques dans le rapport",
        'Tu demandes son avis à un collègue, puis tu continues',
      ],
      'Même un scan sort du cadre autorisé. Le client peut étendre le périmètre, par écrit.',
    ),
    q(
      'Le client te demande de tester un service hébergé chez un tiers. Que vérifier ?',
      "Que le tiers l'autorise aussi",
      ['Que le service est en HTTPS', 'Rien, le client a signé', 'Que le test a lieu la nuit'],
      "On ne peut autoriser que ce qu'on contrôle. Certains hébergeurs publient leurs conditions de test.",
    ),
    q(
      'Que veut dire « boîte grise » ?',
      'Tu as un accès ou des informations partielles',
      [
        'Tu ne sais rien de la cible',
        'Tu as tout, code source compris',
        'Le client ignore que le test a lieu',
      ],
      'Un simple compte utilisateur, par exemple. On gagne du temps sur la reconnaissance.',
    ),
    q(
      'Tu trouves une faille critique le premier jour. Quand prévenir ?',
      'Tout de suite',
      ['À la remise du rapport', 'À la fin de la semaine', 'Quand tu auras fini de l’exploiter'],
      "Quelqu'un d'autre peut la trouver entre-temps. C'est à cela que sert le contact d'urgence.",
    ),
    q(
      'Où placer les machines vulnérables de ton labo ?',
      'En réseau host-only ou interne',
      [
        'En accès par pont sur le Wi-Fi',
        'Derrière une redirection de port',
        'Sur un serveur public, avec un mot de passe',
      ],
      'Le mode pont les ferait apparaître sur le réseau du campus, à portée de tout le monde.',
    ),
    q(
      'Quel élément rend une autorisation solide ?',
      "La signature d'une personne habilitée",
      [
        'Un accord donné par téléphone',
        'La présence du logo du client',
        'Un message sur un salon de discussion',
      ],
      "Avec un périmètre précis et des dates. Une personne sans pouvoir sur le système ne peut pas t'y autoriser.",
    ),
    q(
      'Tu tombes sur un fichier de données personnelles. Quelle preuve garder ?',
      'Le minimum, en masquant les données',
      [
        'Une copie complète du fichier',
        'Aucune, il ne faut pas en parler',
        'Le fichier, envoyé au client par courriel',
      ],
      "Une ligne masquée suffit à prouver l'accès. Copier le reste créerait une seconde fuite.",
    ),
    q(
      'Depuis une cible du labo, `ping 1.1.1.1` répond. Que faire ?',
      "L'arrêter et corriger son réseau",
      ['Rien, c’est normal', 'Changer son mot de passe', 'Bloquer ICMP sur la cible'],
      "Elle voit Internet : l'isolation ne tient pas. Bloquer ICMP cacherait le symptôme sans rien isoler.",
    ),
    q(
      'Pourquoi noter l’heure de chaque action pendant un test ?',
      "Pour distinguer ton test d'une vraie attaque",
      [
        'Pour facturer chaque commande',
        "Pour respecter l'article 323-1",
        'Pour aller plus vite la fois suivante',
      ],
      "Si un incident survient, l'équipe compare tes notes à ses journaux.",
    ),
    q(
      "Quelle action est en général interdite par les règles d'engagement ?",
      'Un déni de service',
      ['Un scan de ports', 'La lecture des en-têtes HTTP', "L'usage d'un compte fourni"],
      "Il coupe le service pour de vrai. Il faut un accord explicite, et c'est rarement utile.",
    ),
  ],
}

export const REP_1: Module = {
  code: 'REP-1',
  promesse: "Prendre des notes qu'un autre pourrait rejouer sans te poser de question.",
  lecon: [
    "Sans notes, un pentest n'existe pas : le client achète un rapport, pas un accès root. Et dans trois mois, c'est toi le lecteur qui a tout oublié.",
    { titre: 'Le test de la reproductibilité' },
    "Une note est bonne si quelqu'un qui ne connaît pas la machine obtient **le même résultat** en la suivant. Il lui faut quatre choses : le point de départ, la commande exacte, ce qu'on voit, et ce qu'on en déduit.",
    { titre: 'Avant, après' },
    {
      tableau: {
        entete: ['Note fragile', 'Note reproductible'],
        lignes: [
          [
            '« Scan OK, port web ouvert »',
            '« 14:02, `nmap -sV -p- 192.168.56.10` : 80/tcp, Apache 2.4.49 »',
          ],
          ['« Mot de passe trouvé »', '« Dans `/opt/app/config.php`, ligne 12. Compte `appdb` »'],
          [
            '« Marche pas »',
            '« Refusé (403), sans doute filtré par adresse. À réessayer depuis le serveur »',
          ],
        ],
      },
    },
    { titre: 'Un modèle de fiche' },
    {
      code: `# NET-3 : DNS, DHCP et NAT
Date : 2027-02-08   Niveau visé : 3

## En une phrase
## Ce que j'ai fait
- 14:02 commande exacte
  - résultat important (capture : 01-scan.png)
  - ce que j'en déduis
## Ce qui m'a bloqué, et la solution
## Côté défense : comment on le détecte, comment on corrige
## À revoir`,
      legende: 'Une fiche par compétence, un journal par machine',
    },
    "La partie « ce qui m'a bloqué » est la plus précieuse : c'est elle que tu reliras. Garde-la aussi dans ton Journal, avec « Blocage ? » sur la tâche : elle reviendra avec tes révisions.",
    { titre: 'Garder les preuves' },
    {
      code: `script -a session.log          # enregistre tout le terminal, « exit » pour finir
nmap -sV -oA scans/tcp 192.168.56.10
sha256sum preuve.png >> empreintes.txt`,
      legende: '`-oA` enregistre le scan dans trois formats à la fois',
    },
    "Une bonne capture montre la commande, le résultat et la cible, sans le reste de l'écran.",
    { titre: 'Un dépôt de notes, sans secret' },
    "Git garde **tout l'historique**. Un mot de passe effacé dans une version suivante reste lisible dans l'ancienne. Donc, avant chaque enregistrement :",
    {
      code: `git diff --staged              # relire ce qui part
git status --ignored           # vérifier ce qui est exclu`,
    },
    'Mets dans `.gitignore` les captures réseau, les fichiers `.env`, les clés et les bases. Remplace les identifiants par `<masqué>`. Si un secret est déjà parti, **change-le** : le retirer du dépôt ne suffit pas.',
  ],
  astuces: [
    "Note au fur et à mesure. « Je le ferai après » veut dire « je l'inventerai après ».",
    'Note aussi ce qui échoue : cela évite de réessayer, et prouve ce que tu as testé.',
    "Numérote tes captures dans l'ordre : `01-scan.png`, `02-connexion.png`.",
    'Relis une fiche une semaine plus tard et rejoue-la. Là où tu hésites, il manque une ligne.',
  ],
  liens: [{ lien: 'thmRapport', quoi: 'Writing Pentest Reports', competences: ['REP-1', 'REP-3'] }],
  quiz: [
    q(
      'À quoi reconnaît-on une bonne note ?',
      'Un autre obtient le même résultat en la suivant',
      [
        'Elle tient en une ligne',
        'Elle contient toute la sortie du terminal, sans coupe',
        'Elle est écrite une fois le test fini',
      ],
      'La longueur ne compte pas. Il faut le point de départ, la commande exacte, le résultat et la déduction.',
    ),
    q(
      'Tu as envoyé un mot de passe sur GitHub, puis tu l’as effacé. Est-ce réglé ?',
      'Non, il faut changer ce mot de passe',
      [
        "Oui, le fichier ne l'affiche plus",
        'Oui, si le dépôt est récent',
        'Non, il faut changer le nom du dépôt',
      ],
      "L'historique garde l'ancienne version, et des robots surveillent les dépôts publics. Seul le changement protège.",
    ),
    q(
      'Quelle note est reproductible ?',
      '« `curl -i http://192.168.56.10/admin` : 403 »',
      ['« Page admin bloquée »', '« Testé la page admin, rien »', '« Voir capture 12 »'],
      'La commande et le résultat y sont. Les autres ne disent ni quoi ni comment.',
    ),
    q(
      'Pourquoi noter ce qui a échoué ?',
      'Pour ne pas le refaire, et prouver ce qui a été testé',
      [
        'Pour allonger le rapport',
        'Pour justifier le temps passé auprès du client uniquement',
        "Ce n'est pas utile",
      ],
      'Un test négatif est une information : cette porte est fermée, avec cette méthode.',
    ),
    q(
      'Que fait `nmap -oA scans/tcp` ?',
      'Enregistre le résultat dans trois formats',
      [
        'Scanne tous les ports TCP',
        'Active la détection agressive',
        'Ajoute le résultat à un ancien scan',
      ],
      'Fichiers `.nmap`, `.gnmap` et `.xml`. La détection agressive est `-A`, et tous les ports `-p-`.',
    ),
    q(
      'Quand prendre ses notes pendant un test ?',
      'Au fur et à mesure',
      ['À la fin de la journée', 'Au moment du rapport', 'Seulement en cas de découverte'],
      "On oublie en quelques minutes l'ordre exact et les options utilisées.",
    ),
    q(
      'Que doit montrer une bonne capture d’écran ?',
      'La commande, le résultat et la cible',
      [
        'Tout le bureau, pour le contexte',
        'Seulement le mot de passe trouvé, bien lisible',
        "Le logo de l'outil utilisé",
      ],
      "Et rien d'autre : le reste distrait, ou révèle ce qu'il ne faut pas. Les secrets sont masqués.",
    ),
    q(
      'Quelle commande relire avant chaque enregistrement Git ?',
      '`git diff --staged`',
      ['`git log --oneline`', '`git pull`', '`git branch -a`'],
      "Elle montre exactement ce qui va partir. C'est le dernier moment pour voir un secret.",
    ),
    q(
      'Que mettre dans `.gitignore` d’un dépôt de notes ?',
      'Les clés, les `.env` et les captures réseau',
      ['Les fichiers Markdown', 'Le fichier README', 'Les fiches terminées'],
      'Tout ce qui peut contenir un secret ou une donnée réelle.',
    ),
    q(
      'À quoi sert la commande `script` ?',
      'À enregistrer toute la session du terminal',
      [
        'À lancer un script Bash avec les droits de root',
        'À transformer des notes en programme',
        "À vérifier la syntaxe d'un script",
      ],
      'Elle garde commandes et résultats dans un fichier. Attention : les secrets affichés y sont aussi.',
    ),
  ],
}

export const VEI_1: Module = {
  code: 'VEI-1',
  promesse: 'Résumer une vulnérabilité récente en 5 lignes, en 20 minutes.',
  lecon: [
    "Des dizaines de milliers de failles sont publiées chaque année. La veille ne consiste pas à tout lire, mais à repérer ce qui compte et à le dire simplement. C'est aussi une question d'entretien : « Parle-moi d'une faille récente. »",
    { titre: 'Quatre sigles à ne pas confondre' },
    {
      tableau: {
        entete: ['Sigle', 'Répond à', 'Exemple'],
        lignes: [
          ['**CVE**', 'De quelle faille parle-t-on ?', '`CVE-2021-44228` (Log4Shell)'],
          ['**CWE**', 'Quel type de défaut ?', '`CWE-89`, injection SQL'],
          ['**CVSS**', 'Quelle gravité technique ?', 'De 0 à 10'],
          ['**KEV**', 'Est-elle exploitée pour de vrai ?', 'Le catalogue de la CISA'],
        ],
      },
    },
    'Les paliers CVSS : faible de 0,1 à 3,9, moyenne de 4,0 à 6,9, élevée de 7,0 à 8,9, critique à partir de 9,0.',
    "Un score élevé ne veut pas dire urgent **pour toi**. Une faille à 7,5 exploitée en ce moment sur un serveur exposé passe avant une faille à 9,8 sur un logiciel que tu n'as pas. Un autre indice existe : **EPSS** estime la probabilité d'exploitation dans les 30 jours.",
    { titre: 'La méthode en 20 minutes' },
    {
      liste: [
        '**5 min, choisir** : ouvre la page Veille, qui rassemble le CERT-FR, la CISA et PortSwigger. Prends une faille que tu peux comprendre.',
        "**10 min, lire à la source** : l'avis de l'éditeur, puis la fiche CVE. Les articles de presse exagèrent ou se trompent.",
        '**5 min, écrire** : cinq lignes avec le bouton « Résumer », sans copier-coller.',
      ],
    },
    "Au CERT-FR, une **alerte** signale un danger immédiat. Un **avis** porte sur une faille à risque significatif : depuis le 17 décembre 2026, il n'en publie plus pour les autres. Les deux sont corrigés quand la situation change : regarde la date de mise à jour.",
    { titre: 'Les cinq lignes' },
    {
      code: `1. Quoi       CVE-2021-44228, « Log4Shell », dans la bibliothèque Java Log4j 2.
2. Comment    Un texte piégé, une fois journalisé, fait charger du code distant.
3. Impact     Exécution de code à distance, sans compte. CVSS 10,0.
4. Qui        Toute application Java qui journalise une saisie avec une version touchée.
5. Que faire  Mettre Log4j à jour, et chercher les traces « \${jndi: » dans les journaux.`,
      legende: 'Un exemple célèbre. À toi de choisir une faille récente',
    },
    "Si tu n'arrives pas à écrire la ligne 2 avec tes mots, tu n'as pas encore compris la faille. C'est là qu'il faut creuser.",
    { titre: 'Garder un esprit critique' },
    "Un « exploit » trouvé sur GitHub peut être un piège qui infecte celui qui le lance. Ne l'exécute jamais sans le lire en entier, et seulement dans une machine isolée de ton labo.",
  ],
  astuces: [
    'Deux ou trois bonnes sources suivies chaque semaine valent mieux que trente jamais ouvertes.',
    'Relie chaque faille à une de tes compétences : une injection te ramène à WEB-6, une élévation à PEN-8.',
    "Dis ton résumé à voix haute, puis en anglais. C'est exactement l'exercice de l'entretien.",
    'Date tes résumés : un score ou un statut KEV peut changer après coup.',
  ],
  liens: [
    { lien: 'alertesCertfr', quoi: 'Les alertes du CERT-FR', competences: ['VEI-1'] },
    { lien: 'kev', quoi: 'Les failles exploitées en ce moment', competences: ['VEI-1', 'PEN-5'] },
    { lien: 'guideCvss', quoi: 'Comprendre un score CVSS', competences: ['VEI-1', 'REP-2'] },
  ],
  quiz: [
    q(
      'Que signifie la présence d’une faille dans le catalogue KEV ?',
      'Elle est exploitée dans la réalité',
      [
        'Elle a un score CVSS supérieur à 9',
        "Elle n'a pas encore de correctif",
        'Elle vient d’être découverte',
      ],
      'KEV veut dire Known Exploited Vulnerabilities. Son score peut être moyen et son correctif ancien.',
    ),
    q(
      'Quelle différence entre CVE et CWE ?',
      'CVE désigne une faille précise, CWE un type de défaut',
      [
        'CVE est américain, CWE européen',
        'CVE mesure la gravité, CWE la probabilité',
        'CVE concerne le web, CWE le reste',
      ],
      "Log4Shell a son numéro CVE. L'injection SQL, en général, est CWE-89.",
    ),
    q(
      'À partir de quel score CVSS une faille est-elle critique ?',
      '9,0',
      ['7,0', '8,0', '10,0'],
      'Élevée de 7,0 à 8,9, critique de 9,0 à 10,0.',
    ),
    q(
      'Laquelle traiter en premier ?',
      'CVSS 7,5, exploitée, sur ton serveur exposé',
      [
        'CVSS 9,8, sur un logiciel que tu n’utilises pas',
        'CVSS 8,1, sur une machine éteinte',
        'CVSS 9,1, déjà corrigée chez toi',
      ],
      'La gravité ne suffit pas. Il faut être concerné, exposé, et savoir si la faille est exploitée.',
    ),
    q(
      'Quelle source lire en priorité pour comprendre une faille ?',
      "L'avis de l'éditeur et la fiche CVE",
      [
        'Le fil de discussion le plus partagé',
        'Un article de presse générale',
        "La vidéo d'un exploit",
      ],
      'Ils donnent les versions touchées et le correctif. Le reste vient compléter.',
    ),
    q(
      'Au CERT-FR, que signale une alerte, par rapport à un avis ?',
      'Un danger immédiat',
      [
        'Une faille sans numéro CVE',
        'Une faille réservée aux administrations',
        'Une mise à jour facultative',
      ],
      "L'avis porte sur une faille à risque significatif. L'alerte demande d'agir tout de suite, souvent parce que la faille est exploitée.",
    ),
    q(
      'Que mesure EPSS ?',
      "La probabilité d'exploitation dans les 30 jours",
      [
        'La gravité technique de la faille',
        'Le nombre de machines touchées',
        'Le temps nécessaire pour corriger',
      ],
      "Il complète CVSS, qui dit ce que la faille permet, mais pas si quelqu'un va s'en servir.",
    ),
    q(
      'Un dépôt GitHub propose un exploit tout prêt. Que faire ?',
      "Lire le code, puis l'essayer dans le labo isolé",
      [
        "Le lancer sur ton ordinateur, c'est open source",
        'Le lancer sur un site exposé pour vérifier',
        'Le partager pour avertir les autres',
      ],
      'De faux exploits visent justement les curieux. Et tester sur un site sans accord est un délit.',
    ),
    q(
      'Que doit absolument contenir ton résumé en 5 lignes ?',
      'Le mécanisme, avec tes mots',
      ['Le code de l’exploit', 'Le nom de tous les attaquants', "La traduction complète de l'avis"],
      "C'est la preuve que tu as compris. Le code n'aide personne à se protéger.",
    ),
    q(
      'Pourquoi dater un résumé de vulnérabilité ?',
      "Le score et l'exploitation peuvent changer",
      [
        'La loi française l’impose',
        'Le numéro CVE expire au bout d’un an',
        'Pour respecter le droit d’auteur',
      ],
      'Une faille discrète le lundi peut entrer dans le catalogue KEV le vendredi.',
    ),
  ],
}
