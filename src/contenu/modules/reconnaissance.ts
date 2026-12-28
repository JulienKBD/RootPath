import { q, type Module } from './modele'

export const PEN_2: Module = {
  code: 'PEN-2',
  promesse: "Dresser la carte publique d'une cible autorisée, sans la toucher.",
  lecon: [
    "Avant le premier scan, une organisation a déjà beaucoup parlé d'elle : noms de serveurs, technologies, partenaires. L'**OSINT**, c'est la recherche en sources ouvertes. Bien faite, elle t'évite de passer à côté de la moitié du périmètre.",
    { titre: 'Passif ou actif' },
    {
      tableau: {
        entete: ['Type', 'Tu interroges', 'La cible le voit ?'],
        lignes: [
          ['**Passif**', 'Un tiers : registre, moteur, archive', 'Non'],
          ['**Actif**', 'Ses propres serveurs', 'Oui, dans ses journaux'],
        ],
      },
    },
    "La limite est parfois fine. Une requête DNS peut arriver jusqu'au serveur de noms de la cible. Et « public » ne veut pas dire « permis » : trouver une page ouverte ne t'autorise pas à la tester. La règle de PEN-1 reste la même, une **autorisation écrite**.",
    { titre: 'Les noms' },
    {
      code: `dig +short NS exemple.test     # qui gère ses noms
dig +short MX exemple.test     # qui reçoit son courrier
dig +short TXT exemple.test    # services déclarés, règles d'envoi
whois exemple.test             # dates, bureau d'enregistrement`,
      legende: 'À essayer avec ton propre domaine, ou celui de ton école',
    },
    "Les enregistrements `TXT` sont bavards : la ligne `v=spf1` liste les services qui ont le droit d'envoyer des courriels, et d'autres lignes prouvent l'usage de tel ou tel outil en ligne.",
    { titre: 'Les certificats' },
    'Chaque certificat public est inscrit dans des journaux ouverts (CRY-2). On y lit des noms que personne ne voulait annoncer : `admin.`, `test.`, `ancien.`',
    {
      code: `import json
from urllib.request import urlopen

with urlopen("https://crt.sh/?q=exemple.com&output=json", timeout=60) as r:
    entrees = json.load(r)

noms = {nom for e in entrees for nom in e["name_value"].split()}
print(*sorted(noms), sep="\\n")`,
      legende: 'crt.sh est lent et parfois indisponible : réessaie plus tard',
    },
    { titre: 'Le reste' },
    {
      tableau: {
        entete: ['Source', 'Ce qu’elle révèle'],
        lignes: [
          ['Offres d’emploi', 'Les technologies utilisées en interne'],
          ['Dépôts de code publics', 'Des noms de serveurs, parfois des secrets'],
          ['Archives du web', 'Des pages retirées depuis'],
          ['Moteurs comme Shodan', 'Les services déjà vus sur ses adresses'],
          ['Propriétés d’un PDF', 'Un nom d’auteur, une version de logiciel'],
        ],
      },
    },
    { titre: 'Des personnes, pas des cibles' },
    "Tu croiseras des noms et des adresses de courriel. Ce sont des **données personnelles** : le RGPD s'applique. Garde le strict nécessaire, laisse de côté la vie privée, et ne contacte personne. L'hameçonnage demande un accord à part.",
    { titre: 'Un secret trouvé' },
    "Un mot de passe traîne dans un dépôt public ? **Ne l'essaie pas**, sauf si tes règles d'engagement le prévoient. Préviens le client tout de suite : il doit le changer, pas seulement effacer la page.",
    { titre: 'Trier, puis faire valider' },
    {
      code: `Nom                 Source      Adresse        À qui ?          Périmètre
www.exemple.test    DNS         203.0.113.10   le client        oui
test.exemple.test   certificat  203.0.113.11   le client        à demander
aide.exemple.test   certificat  198.51.100.7   un prestataire   non`,
      legende: 'Une ligne par découverte, avec sa source et sa date',
    },
    "La dernière colonne est la plus importante. Un nom du client peut pointer vers un **prestataire**, qui n'a rien signé. Envoie la liste à ton contact, et attends sa réponse avant tout scan.",
    { titre: 'Côté défense' },
    'Une organisation ne peut pas disparaître, mais elle peut faire le ménage : retirer les noms inutilisés, fermer les serveurs de test, nettoyer les propriétés des documents, surveiller les nouveaux certificats à son nom. Ta carte est déjà un livrable utile.',
  ],
  astuces: [
    "Commence par toi : cherche ton nom, tes pseudos et tes vieux comptes. C'est légal, instructif, et parfois gênant.",
    "Note la source et l'heure de chaque information. Une donnée OSINT vieillit vite et peut être fausse.",
    'Un nom trouvé dans un certificat peut ne plus exister. Vérifie avec `dig` avant de le mettre dans la carte.',
    "Fixe une durée, deux heures par exemple. L'OSINT n'a pas de fin naturelle.",
    '`whois` laisse peu à peu la place à RDAP, qui donne les mêmes réponses en JSON.',
  ],
  liens: [
    { lien: 'thmPassif', quoi: 'Passive Reconnaissance', competences: ['PEN-2'] },
    {
      lien: 'crtsh',
      quoi: 'Chercher dans les certificats publics',
      competences: ['PEN-2', 'CRY-2'],
    },
    { lien: 'wstgStable', quoi: 'La famille INFO du WSTG', competences: ['PEN-2', 'WEB-12'] },
  ],
  quiz: [
    q(
      'Quelle action est passive ?',
      'Lire les certificats publiés pour un domaine',
      [
        'Scanner les ports de son serveur web',
        'Parcourir son site avec un outil automatique',
        'Demander `robots.txt` à son serveur',
      ],
      'Tu interroges un tiers. Les trois autres laissent une trace dans les journaux de la cible.',
    ),
    q(
      'Un serveur de test apparaît dans un certificat du client. Peux-tu le scanner ?',
      'Pas avant l’accord écrit du client',
      [
        'Oui, l’information est publique',
        'Oui, puisque son nom contient celui du client',
        'Jamais, les serveurs de test sont intouchables',
      ],
      'Il est peut-être hébergé ailleurs, ou hors du périmètre. Tu le signales et tu demandes.',
    ),
    q(
      'Que t’apprend l’enregistrement `MX` ?',
      'Quel service reçoit le courrier',
      [
        'Quel serveur héberge le site web',
        'Quelle autorité a signé le certificat',
        'Quels employés ont une adresse de courriel',
      ],
      'Il révèle souvent le fournisseur de messagerie, donc un prestataire hors de ton périmètre.',
    ),
    q(
      'Tu trouves un mot de passe du client dans un dépôt public. Que faire ?',
      'Prévenir le client sans l’essayer',
      [
        'L’essayer pour confirmer qu’il marche',
        'Attendre le rapport pour en parler',
        'Demander à l’hébergeur du dépôt de le supprimer',
      ],
      "Il faut le changer au plus vite. L'essayer n'est permis que si tes règles d'engagement le disent.",
    ),
    q(
      'Pourquoi les journaux de certificats sont-ils utiles ?',
      'Ils citent des noms jamais annoncés',
      [
        'Ils contiennent les clés privées des sites',
        'Ils indiquent les ports ouverts de chaque serveur',
        'Ils listent les visiteurs récents d’un site',
      ],
      'Un certificat pour `test.exemple.com` y figure, même si aucun lien ne mène à ce serveur.',
    ),
    q(
      'Un sous-domaine du client pointe vers un prestataire. Quel est son statut ?',
      'Hors périmètre, sauf accord du prestataire',
      [
        'Dans le périmètre, car le nom est au client',
        'Dans le périmètre, si le site est en HTTPS',
        'Sans importance, personne ne vérifiera',
      ],
      'La machine n’appartient pas au client. Il ne peut pas toujours autoriser son test seul.',
    ),
    q(
      'Que faire des noms d’employés trouvés en ligne ?',
      'Garder le strict nécessaire à la mission',
      [
        'Constituer une fiche complète sur chacun',
        'Leur écrire pour tester leur vigilance',
        'Les publier en annexe pour alerter la direction',
      ],
      'Ce sont des données personnelles. Un test d’hameçonnage demande un accord explicite.',
    ),
    q(
      'Que montre une ligne `v=spf1 include:…` ?',
      'Les services autorisés à envoyer ses courriels',
      [
        'Les mots de passe de la messagerie',
        'La version du serveur de noms utilisé par le domaine',
        'La date d’expiration du nom de domaine',
      ],
      'SPF aide les destinataires à repérer les faux expéditeurs. En passant, il nomme des prestataires.',
    ),
    q(
      'Quelle colonne manque le plus souvent dans une carte de reconnaissance ?',
      'À qui appartient la machine',
      ['Le nom du serveur', 'L’adresse IP', 'La couleur de priorité'],
      "Sans elle, on finit par scanner un tiers. C'est la question à poser pour chaque ligne.",
    ),
    q(
      'Une information OSINT date de trois ans. Comment la traiter ?',
      'Comme une piste à vérifier',
      [
        'Comme un fait établi, elle est publiée',
        'Comme une erreur, à supprimer de la carte',
        'Comme une preuve, si deux sites la répètent',
      ],
      'Deux sites peuvent se recopier. On note la date et la source, puis on recoupe.',
    ),
  ],
}

export const PEN_3: Module = {
  code: 'PEN-3',
  promesse: 'Choisir la bonne option de Nmap, et ne pas faire dire trop au résultat.',
  lecon: [
    "Nmap répond à trois questions, dans l'ordre : **qui est là ? quelles portes sont ouvertes ? qu'y a-t-il derrière ?** Connaître cent options ne sert à rien si tu ne sais pas laquelle des trois tu poses. Vise uniquement ton labo ou un périmètre signé.",
    { titre: 'Une option par question' },
    {
      tableau: {
        entete: ['Question', 'Option', 'À savoir'],
        lignes: [
          ['Qui est là ?', '`-sn`', 'Découverte seule, aucun port'],
          ['Quels ports TCP ?', 'Aucune', 'Les 1 000 plus courants'],
          ['Vraiment tous ?', '`-p-`', 'Les 65 535, plus long'],
          ['Quel logiciel ?', '`-sV`', 'Interroge chaque service'],
          ['Et en UDP ?', '`-sU`', 'Lent : vise quelques ports'],
          ['D’autres détails ?', '`-sC`', 'Scripts par défaut'],
          ['Pourquoi cet état ?', '`--reason`', 'Montre la réponse reçue'],
        ],
      },
    },
    { titre: 'Lire un état' },
    {
      code: `$ nmap --reason -p 22,8080,8081 192.168.56.10
PORT     STATE    SERVICE         REASON
22/tcp   open     ssh             syn-ack ttl 64
8080/tcp closed   http-proxy      reset ttl 64
8081/tcp filtered blackice-icecap no-response`,
      legende: 'Trois ports, trois histoires différentes',
    },
    {
      liste: [
        '**open** : la machine accepte la connexion (`syn-ack`). Un programme écoute.',
        "**closed** : elle répond « non » (`reset`). Aucun programme n'écoute, mais la machine est bien là.",
        '**filtered** : silence. Un pare-feu a sans doute jeté la demande. **On ne sait pas** si le port est ouvert.',
        '**open|filtered** : fréquent en UDP. Pas de réponse, ce qui peut vouloir dire les deux.',
      ],
    },
    "L'état décrit ce que Nmap voit **depuis ta place**. Le même port peut être ouvert depuis le réseau interne et filtré depuis Internet. Note toujours d'où tu scannes.",
    { titre: 'Le nom n’est pas une preuve' },
    "Dans l'exemple, `blackice-icecap` n'existe pas sur la machine : sans `-sV`, Nmap affiche le nom **habituel** du port, lu dans une liste. Un site web peut très bien tourner sur le port 22. Avec `-sV`, il pose vraiment la question, et peut encore se tromper.",
    { titre: 'Une méthode en trois passes' },
    {
      code: `mkdir -p scans
nmap -sn -iL cibles.txt -oA scans/01-presence
nmap -p- -iL cibles.txt -oA scans/02-ports
nmap -sV -sC -p 22,80,8080 192.168.56.10 -oA scans/03-detail`,
      legende: 'Large et rapide d’abord, précis ensuite. `-iL` lit le périmètre dans un fichier',
    },
    "`-oA` enregistre trois formats. Le XML est fait pour tes programmes, et c'est la base de ton projet 1 :",
    {
      code: `import xml.etree.ElementTree as ET

racine = ET.parse("scans/03-detail.xml").getroot()
for hote in racine.iter("host"):
    adresse = hote.find("address").get("addr")
    for port in hote.iter("port"):
        if port.find("state").get("state") == "open":
            service = port.find("service")
            nom = service.get("product", service.get("name")) if service is not None else "?"
            print(adresse, port.get("portid"), nom, sep="\\t")`,
      legende: 'Ne découpe jamais la sortie texte : elle change, le XML non',
    },
    { titre: 'Une machine absente ?' },
    'Si une machine ignore les demandes de présence, Nmap la croit éteinte et passe. `-Pn` lui dit de scanner quand même. À garder pour les cas douteux : sur un grand réseau, il fait perdre des heures sur des adresses vides.',
    { titre: 'Nmap se voit' },
    "Mille ports testés en une seconde laissent une trace très nette. C'est normal, et c'est même utile : le client peut vérifier que sa surveillance marche. Donne-lui l'heure et ton adresse.",
    "La vitesse se règle avec `-T`, de 0 à 5. Garde la valeur par défaut, 3. Plus vite, tu rates des ports et tu peux gêner un équipement fragile : une imprimante ou un automate industriel n'aime pas être bousculé.",
    { titre: 'Les scripts' },
    "`-sC` lance des scripts choisis pour être utiles et peu risqués. D'autres familles existent : `safe`, `intrusive`, `dos`. Lis la description avant, avec `nmap --script-help nom-du-script`. Ne lance jamais `dos` chez un client.",
  ],
  astuces: [
    'Pendant un long scan, appuie sur Espace : Nmap affiche sa progression.',
    'Lance Wireshark à côté pendant un scan de trois ports. Tu comprendras `open`, `closed` et `filtered` pour toujours.',
    'Un résultat surprenant se vérifie autrement : `curl -I` pour un site, `nc -v` pour le reste.',
    "« Aucun port ouvert » n'est pas une conclusion. Écris « aucun port TCP ouvert parmi les 1 000 plus courants, vu depuis telle adresse ».",
    'Compare deux scans avec `ndiff ancien.xml nouveau.xml` : parfait pour un contre-test.',
  ],
  liens: [
    { lien: 'nmap', quoi: 'Le guide de référence, en français', competences: ['PEN-3'] },
    { lien: 'nmapEtats', quoi: 'Les six états d’un port', competences: ['PEN-3'] },
    {
      lien: 'thmReseauSecurite',
      quoi: 'Le module Network Security',
      competences: ['PEN-3', 'PEN-4'],
    },
  ],
  quiz: [
    q(
      'Un port est `filtered`. Que sais-tu ?',
      'Rien de sûr, aucune réponse n’est venue',
      [
        'Qu’il est fermé par le système',
        'Qu’il est ouvert, mais protégé par mot de passe',
        'Que la machine est éteinte',
      ],
      'Un pare-feu a sans doute jeté la demande. Le port peut être ouvert pour quelqu’un d’autre.',
    ),
    q(
      'Que répond une machine sur un port `closed` ?',
      'Un refus immédiat, `reset`',
      ['Rien du tout', 'Un accord, `syn-ack`', 'Une demande de mot de passe'],
      'Elle est donc bien présente et joignable. Le silence donnerait `filtered`.',
    ),
    q(
      'Combien de ports TCP teste `nmap 192.168.56.10`, sans option ?',
      'Les 1 000 plus courants',
      ['Les 65 535', 'Les 100 premiers', 'Ceux de 1 à 1 024'],
      'Un service sur le port 47001 lui échappe. Pour tout voir, ajoute `-p-`.',
    ),
    q(
      'Sans `-sV`, Nmap affiche « http-proxy » pour le port 8080. D’où vient ce nom ?',
      "D'une liste de ports habituels",
      [
        'D’une question posée au service',
        'De l’en-tête `Server` de la réponse',
        'Du certificat présenté par la machine',
      ],
      "C'est une supposition d'après le numéro. Seul `-sV` interroge vraiment le programme.",
    ),
    q(
      'Pourquoi un scan UDP donne-t-il souvent `open|filtered` ?',
      'Le silence a deux explications possibles',
      [
        'UDP chiffre toutes ses réponses',
        'Nmap ne sait pas scanner UDP',
        'Les ports UDP changent d’état en permanence',
      ],
      'Un service UDP peut ignorer une demande qu’il ne comprend pas, et un pare-feu ne répond pas non plus.',
    ),
    q(
      'Quand utiliser `-Pn` ?',
      'Quand une machine présente semble éteinte',
      [
        'Quand on veut scanner plus discrètement',
        'Quand on veut connaître la version des services',
        'Quand on scanne un grand réseau presque vide',
      ],
      'Il saute la vérification de présence. Sur un grand réseau vide, il ferait perdre beaucoup de temps.',
    ),
    q(
      'Quel format lire dans un programme ?',
      'Le XML',
      ['La sortie texte', 'Une capture d’écran', 'Le fichier `.gnmap`, à la main'],
      'Il est prévu pour cela et reste stable. Le texte est fait pour les yeux.',
    ),
    q(
      'Quelle phrase est juste dans un rapport ?',
      '« Aucun port ouvert parmi les 1 000 testés »',
      [
        '« Ce serveur n’a aucun port ouvert »',
        '« Ce serveur est parfaitement sécurisé »',
        '« Ce serveur est éteint, car il ne répond pas »',
      ],
      'Elle dit ce qui a été fait, ni plus ni moins. Ajoute aussi depuis où, et quand.',
    ),
    q(
      'Pourquoi éviter `-T5` chez un client ?',
      'On rate des ports et on gêne le réseau',
      [
        'Cette option demande une licence',
        'Elle efface les journaux de la cible',
        'Elle désactive la détection de version',
      ],
      'Trop pressé, Nmap prend une réponse lente pour un silence. Un équipement fragile peut aussi se bloquer.',
    ),
    q(
      'À quoi sert `-iL cibles.txt` ?',
      'À ne scanner que le périmètre écrit',
      [
        'À enregistrer les résultats dans ce fichier',
        'À exclure ces adresses du scan',
        'À limiter la vitesse pour chaque cible',
      ],
      "Moins de frappe, donc moins d'erreurs. Pour exclure, il existe `--excludefile`.",
    ),
    q(
      'Le client a détecté ton scan. Est-ce un échec ?',
      'Non, sa surveillance fonctionne',
      [
        'Oui, un bon scan est invisible',
        'Oui, il faut recommencer avec une autre adresse',
        'Non, à condition de nier que c’était toi',
      ],
      "C'est un bon point à écrire dans le rapport, avec l'heure du scan et celle de l'alerte.",
    ),
  ],
}
