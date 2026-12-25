import { q, type Module } from './modele'

export const WEB_5: Module = {
  code: 'WEB-5',
  promesse: 'Savoir de quoi un projet dépend, et trier ce qui est vraiment dangereux.',
  lecon: [
    "Tu écris 500 lignes, et ton projet en embarque 500 000 écrites par d'autres. Une faille dans l'une d'elles devient la tienne. C'est la **3e catégorie** du Top 10:2025, et son nom a changé : on ne parle plus seulement de composants périmés, mais de toute la **chaîne d'approvisionnement**.",
    { titre: 'Directe ou transitive' },
    "Une dépendance **directe** est dans ton `package.json`. Une dépendance **transitive** est amenée par une autre, et tu ne l'as jamais choisie. Ce sont de loin les plus nombreuses.",
    {
      code: `npm ls qs
# demo@1.0.0
# └─┬ express@4.17.1
#   ├─┬ body-parser@1.19.0
#   │ └── qs@6.7.0 deduped
#   └── qs@6.7.0`,
      legende: 'Qui amène `qs` ? Express, deux fois. C’est donc Express qu’il faut mettre à jour',
    },
    "Le fichier de verrouillage (`package-lock.json`, `pnpm-lock.yaml`) note la version **exacte** de tout ce monde. C'est lui qu'on audite, et il doit être dans Git.",
    { titre: 'Auditer' },
    {
      code: `npm audit --omit=dev           # seulement ce qui part en production
osv-scanner scan source -r .   # tous les langages du dossier`,
      legende: 'OSV-Scanner lit les fichiers de verrouillage et interroge la base osv.dev',
    },
    { titre: 'Trier, le vrai travail' },
    "Un audit sort souvent des dizaines d'alertes. Recopier la liste dans un rapport n'aide personne. Pour chacune, pose quatre questions :",
    {
      liste: [
        '**Est-elle en production ?** Un outil de test vulnérable ne tourne pas chez le client.',
        '**La fonction touchée est-elle utilisée ?** Lis l’avis : il dit dans quelles conditions la faille existe.',
        "**Un inconnu peut-il l'atteindre ?** Une donnée venue d'Internet n'a pas le même poids qu'un fichier local.",
        '**Est-elle exploitée en ce moment ?** Le catalogue KEV de la CISA le dit.',
      ],
    },
    {
      tableau: {
        entete: ['Situation', 'Décision'],
        lignes: [
          ['En production, atteignable, corrigée', 'Mettre à jour tout de suite'],
          [
            'En production, fonction jamais appelée',
            'Mettre à jour au prochain passage, et le noter',
          ],
          ['Outil de développement seulement', 'Mettre à jour sans urgence'],
          ['Aucun correctif', 'Remplacer, retirer, ou bloquer l’accès à la fonction'],
        ],
      },
    },
    { titre: 'Corriger sans casser' },
    "Monte la dépendance **directe** qui amène la faille, lance les tests, puis relance l'audit. Méfie-toi de `npm audit fix --force` : il peut installer une version majeure et casser ton application.",
    { titre: 'Au-delà des failles connues' },
    "Un audit ne voit que ce qui est déjà publié. Il ne dira rien d'un paquet piégé ce matin. D'où quelques habitudes :",
    {
      liste: [
        '**Vérifier le nom** avant d’installer : une lettre de travers suffit pour tomber sur une imitation.',
        '**Installer en respectant le verrou** : `npm ci`, pas `npm install`, sur le serveur de construction.',
        '**Limiter les scripts** que les paquets lancent à l’installation, avec `--ignore-scripts` quand c’est possible.',
        '**Attendre quelques jours** avant de prendre une version toute neuve, sauf correctif de sécurité.',
        '**Protéger la chaîne** : second facteur sur les comptes, jetons aux droits réduits, relecture avant fusion.',
      ],
    },
    "L'inventaire complet des composants porte un nom : le **SBOM**. Le jour où une faille sort, il répond en une minute à la question « sommes-nous touchés ? ».",
  ],
  astuces: [
    'La meilleure dépendance est celle que tu n’as pas. Avant d’ajouter un paquet pour dix lignes, écris les dix lignes.',
    'Dans une intégration continue, `npm audit --omit=dev --audit-level=high` fait échouer la construction dès le niveau élevé.',
    "Un paquet sans mise à jour depuis des années n'est pas forcément dangereux, mais personne n'y corrigera la prochaine faille.",
    'Commence par ce site : son dépôt a un `pnpm-lock.yaml`, donc OSV-Scanner sait le lire.',
  ],
  liens: [
    { lien: 'osv', quoi: 'Installer et lancer OSV-Scanner', competences: ['WEB-5'] },
    { lien: 'npmAudit', quoi: 'La référence de npm audit', competences: ['WEB-5'] },
    { lien: 'top10Chaine', quoi: 'La page A03 du Top 10:2025', competences: ['WEB-5'] },
    { lien: 'kev', quoi: 'Les failles exploitées en ce moment', competences: ['WEB-5', 'PEN-5'] },
  ],
  quiz: [
    q(
      'Qu’est-ce qu’une dépendance transitive ?',
      'Un paquet amené par un autre paquet',
      [
        'Un paquet utilisé seulement pendant les tests',
        'Un paquet installé provisoirement, puis retiré',
        'Un paquet dont la licence interdit la revente',
      ],
      "Tu ne l'as pas choisi, mais son code tourne chez toi. `npm ls` montre qui l'amène.",
    ),
    q(
      'Quel fichier donne la version exacte de tout ce qui est installé ?',
      'Le fichier de verrouillage',
      ['Le fichier `package.json`', 'Le fichier `README.md`', 'Le fichier `.gitignore`'],
      'Le `package.json` donne souvent un intervalle de versions. Le verrou, lui, est précis.',
    ),
    q(
      "L'audit signale une faille dans un outil de test. Quelle urgence ?",
      'Faible, il ne part pas en production',
      [
        'Maximale, toute alerte se traite le jour même',
        "Nulle, on peut l'ignorer pour toujours",
        'Élevée, car les tests manipulent de vraies données',
      ],
      'On met à jour sans se presser. Attention quand même : un paquet **piégé** toucherait la machine du développeur.',
    ),
    q(
      'Que risque `npm audit fix --force` ?',
      'Installer une version majeure qui casse tout',
      [
        'Supprimer le fichier de verrouillage',
        'Publier ton projet sur le registre npm',
        'Désactiver les prochaines alertes de sécurité du projet',
      ],
      "L'option accepte de sortir de l'intervalle prévu. Lis ce qu'il propose, puis lance tes tests.",
    ),
    q(
      'Un audit ne signale rien. Que peut-on affirmer ?',
      'Aucune faille publiée n’a été reconnue',
      [
        'Le projet ne contient aucune faille',
        'Toutes les dépendances sont à jour',
        'Aucun paquet du projet n’a été piégé',
      ],
      "Il compare des versions à une base connue. Ni ton propre code, ni un paquet piégé ce matin n'y figurent.",
    ),
    q(
      'La faille est dans `qs`, amené par Express. Que mettre à jour en priorité ?',
      'Express, la dépendance directe',
      [
        'Le registre npm de ta machine',
        '`qs`, en modifiant le dossier `node_modules`',
        'Node, car il fournit les deux paquets',
      ],
      'Une version récente d’Express amène une version corrigée de `qs`. Ce qu’on change dans `node_modules` disparaît à la prochaine installation.',
    ),
    q(
      'Pourquoi utiliser `npm ci` sur un serveur de construction ?',
      'Il installe exactement les versions du verrou',
      [
        'Il ignore les paquets vulnérables',
        'Il met à jour toutes les dépendances',
        'Il vérifie la signature de chaque auteur avant de continuer',
      ],
      'Même résultat à chaque fois, et une erreur si le verrou ne correspond pas au `package.json`.',
    ),
    q(
      'À quoi sert un SBOM ?',
      'À savoir vite si on est concerné par une faille',
      [
        'À chiffrer les dépendances pendant leur transport',
        'À bloquer les paquets sans licence libre',
        'À mesurer la vitesse de chaque composant installé',
      ],
      "C'est l'inventaire des composants. Le jour d'une alerte mondiale, on cherche dedans au lieu de fouiller chaque serveur.",
    ),
    q(
      'Quelle question compte le plus pour trier une alerte ?',
      'La fonction touchée est-elle atteignable ?',
      [
        'Le paquet a-t-il beaucoup d’étoiles sur GitHub ?',
        'Le numéro CVE date-t-il de cette année ?',
        "L'auteur du paquet a-t-il répondu à l'alerte ?",
      ],
      'Une faille critique dans une fonction jamais appelée passe après une faille moyenne exposée à Internet.',
    ),
    q(
      'Tu installes un paquet dont le nom a une lettre de travers. Quel est le risque ?',
      'Exécuter le code d’un imitateur',
      [
        "Installer l'ancienne version du bon paquet",
        'Recevoir une erreur du registre, sans autre effet',
        'Perdre le fichier de verrouillage du projet',
      ],
      "Des paquets piégés comptent sur la faute de frappe. Leur script peut se lancer dès l'installation.",
    ),
    q(
      'Aucun correctif n’existe pour une faille atteignable. Que faire ?',
      'Remplacer le paquet, ou fermer la fonction',
      [
        'Attendre la prochaine version sans rien changer',
        "Retirer l'alerte du rapport d'audit",
        'Baisser la version pour sortir de la liste des alertes',
      ],
      'On peut aussi filtrer en amont, le temps de trouver mieux. Le risque restant est écrit et accepté par quelqu’un.',
    ),
  ],
}

export const WEB_10: Module = {
  code: 'WEB-10',
  promesse: "Partir de la documentation d'une API et vérifier chaque point d'entrée.",
  lecon: [
    "Une API n'a ni page ni bouton : seulement des adresses qui répondent, souvent en JSON. Rien ne guide l'œil, donc on oublie facilement une porte. La méthode tient en deux temps : **faire l'inventaire**, puis **poser les mêmes questions partout**.",
    { titre: 'Trouver la documentation' },
    "Beaucoup d'API sont décrites dans un fichier **OpenAPI**, en JSON ou en YAML. Il liste chaque adresse, ses méthodes, ses paramètres et l'authentification attendue. Demande-le au client : en boîte grise, c'est du temps gagné pour tout le monde.",
    {
      code: `import json

METHODES = {"get", "post", "put", "patch", "delete"}

with open("openapi.json") as fichier:
    doc = json.load(fichier)

for chemin, operations in doc["paths"].items():
    for methode, detail in operations.items():
        if methode in METHODES:
            protege = detail.get("security", doc.get("security"))
            print(methode.upper().ljust(7), chemin, "" if protege else "  <- public ?")`,
      legende: 'La documentation devient une liste de tests',
    },
    "Compare ensuite avec la réalité : navigue dans l'application avec Burp, et note les adresses appelées qui **ne sont pas** dans la documentation. Une ancienne version, comme `/v1/` à côté de `/v2/`, est un oubli classique.",
    { titre: 'Les risques propres aux API' },
    {
      tableau: {
        entete: ['OWASP API 2023', 'La question à poser'],
        lignes: [
          ['API1, accès aux objets', 'Cet objet est-il bien à moi ?'],
          ['API2, authentification', 'Que se passe-t-il sans jeton, ou avec un jeton expiré ?'],
          ['API3, accès aux propriétés', 'La réponse contient-elle des champs de trop ?'],
          ['API4, consommation', 'Y a-t-il une limite de taille et de fréquence ?'],
          [
            'API5, accès aux fonctions',
            'Un simple client peut-il appeler une fonction d’administration ?',
          ],
          ['API9, inventaire', 'Cette adresse est-elle connue, et encore utile ?'],
        ],
      },
    },
    'Trois des cinq premiers risques parlent de **droits**. Ta matrice de WEB-3 est donc ton outil principal : chaque adresse, chaque méthode, chaque rôle.',
    { titre: 'Trop en dire, trop en accepter' },
    "Une API renvoie souvent l'objet **entier** de la base, et laisse l'interface n'en afficher qu'une partie. Lis le JSON brut : un champ `role`, une note interne ou une empreinte de mot de passe n'ont rien à y faire.",
    "Le défaut inverse existe : l'API enregistre **tous** les champs reçus, même ceux que le formulaire ne propose pas. Dans les deux cas, la correction est une liste explicite.",
    {
      code: `CHAMPS_PUBLICS = ("id", "nom", "ville")
CHAMPS_MODIFIABLES = ("nom", "ville")

def presenter(client):
    return {c: client[c] for c in CHAMPS_PUBLICS}

def modifications(recu):
    inconnus = set(recu) - set(CHAMPS_MODIFIABLES)
    if inconnus:
        raise ValueError(f"Champs refusés : {sorted(inconnus)}")
    return recu`,
      legende: 'On écrit ce qui est permis. Un champ ajouté demain à la base restera fermé',
    },
    { titre: 'Ta liste de contrôle' },
    {
      liste: [
        'Sans jeton : la réponse est-elle bien 401 ?',
        'Avec le jeton d’un autre compte : 403 ou 404 ?',
        'Avec chaque méthode, même non documentée : 405 ?',
        'La réponse correspond-elle à la documentation, champ par champ ?',
        'Une erreur reste-t-elle discrète, sans pile d’appels ?',
        'Une limite existe-t-elle ? Elle se voit au code 429, ou se demande au client.',
      ],
    },
    'Pour la limite de fréquence, reste léger : quelques dizaines de requêtes suffisent. Chercher le point de rupture est un déni de service, donc hors de ton mandat.',
  ],
  astuces: [
    'Importe le fichier OpenAPI dans Burp ou Postman : toutes les requêtes sont prêtes, il ne reste qu’à changer le jeton.',
    "Regarde aussi l'application mobile du client, si elle est dans le périmètre : elle appelle parfois une API que le site n'utilise pas.",
    'Crée tes propres objets de test. Modifier ou supprimer ceux des autres ne prouve rien de plus.',
    "Une documentation publique n'est pas une faille. Une adresse d'administration documentée **et** ouverte en est une.",
  ],
  liens: [
    { lien: 'top10Api', quoi: 'Les dix risques, avec des exemples', competences: ['WEB-10'] },
    { lien: 'psApi', quoi: 'Le cours et les labs sur les API', competences: ['WEB-10'] },
    { lien: 'openapi', quoi: 'Lire un fichier OpenAPI', competences: ['WEB-10'] },
    { lien: 'owaspRest', quoi: 'Les règles d’une API REST sûre', competences: ['WEB-10'] },
  ],
  quiz: [
    q(
      'Par quoi commencer le test d’une API ?',
      "L'inventaire de ses points d'entrée",
      [
        'La recherche de sa limite de fréquence',
        'Un scan de tous les ports du serveur',
        "La lecture de l'adresse la plus longue",
      ],
      "On ne teste que ce qu'on connaît. La documentation et la navigation avec Burp se complètent.",
    ),
    q(
      'Que contient un fichier OpenAPI ?',
      'Les adresses, méthodes et paramètres',
      [
        'Les jetons des utilisateurs actifs',
        "Le code source des fonctions de l'API",
        'Le journal des dernières requêtes reçues par le serveur',
      ],
      "Il décrit l'interface, pas son contenu. Il indique aussi l'authentification attendue.",
    ),
    q(
      "L'interface n'affiche que le nom, mais le JSON contient aussi `role` et `notes_internes`. Verdict ?",
      "C'est une fuite, le client reçoit tout",
      [
        "Rien, l'utilisateur ne voit pas ces champs",
        'Rien, tant que la réponse est en HTTPS',
        "C'est un simple défaut d'affichage à signaler au graphiste",
      ],
      "Il suffit d'ouvrir l'onglet Réseau pour les lire. Le tri doit se faire sur le serveur.",
    ),
    q(
      'Quelle correction pour une API qui renvoie trop de champs ?',
      'Lister les champs autorisés à sortir',
      [
        'Lister les champs interdits, et les retirer',
        'Compresser la réponse avant de l’envoyer',
        "Demander à l'interface de ne pas les afficher",
      ],
      'Avec une liste de refus, tout nouveau champ de la base sort par défaut. La liste des permis reste fermée.',
    ),
    q(
      '`/v2/` est bien protégée, mais `/v1/` répond toujours. Quel risque est-ce ?',
      "Un mauvais inventaire de l'API",
      [
        'Une consommation de ressources sans limite',
        "Un défaut de l'authentification de `/v2/`",
        'Aucun, les clients utilisent la nouvelle version',
      ],
      "C'est API9. Les vieilles versions ne reçoivent plus de corrections, et tout le monde les a oubliées.",
    ),
    q(
      'Quelle réponse attendre d’une adresse protégée, sans jeton ?',
      '401',
      ['200, avec une liste vide', '302, vers la page d’accueil', '500'],
      "Le code 401 dit « identifie-toi ». Un 200 avec une liste vide mérite qu'on regarde de plus près.",
    ),
    q(
      'Que signifie un code 429 ?',
      'Trop de requêtes en peu de temps',
      [
        'Une méthode interdite sur cette adresse',
        'Un jeton arrivé à expiration',
        'Un corps de requête mal écrit',
      ],
      "C'est bon signe : une limite existe. Une méthode refusée donne 405.",
    ),
    q(
      "Jusqu'où tester la limite de fréquence ?",
      'Quelques dizaines de requêtes, pas plus',
      [
        "Jusqu'à ce que le serveur ne réponde plus",
        'Une nuit entière, quand personne ne travaille',
        'Un million de requêtes, réparties entre plusieurs machines',
      ],
      "Faire tomber le service est un déni de service. Si tu n'as pas vu de limite, écris-le et demande au client.",
    ),
    q(
      'Pourquoi refuser les champs inconnus dans une requête ?',
      "Pour que le client ne modifie pas l'imprévu",
      [
        'Pour réduire la taille de la base de données',
        'Pour accélérer la lecture du JSON reçu',
        "Pour obliger le client à lire la documentation jusqu'au bout",
      ],
      'Sinon, un champ comme `role`, absent du formulaire, pourrait être enregistré quand même.',
    ),
    q(
      'Une adresse appelée par le site ne figure pas dans la documentation. Que faire ?',
      "L'ajouter à l'inventaire et la tester",
      [
        "L'ignorer, elle est hors périmètre",
        'Attendre que la documentation soit mise à jour',
        'La signaler comme une faille critique',
      ],
      "Vérifie d'abord que l'hôte est bien dans le périmètre. Une porte oubliée est rarement bien gardée.",
    ),
    q(
      'Quel outil de WEB-3 sert le plus pour tester une API ?',
      'La matrice des droits par rôle',
      [
        'La liste des en-têtes de sécurité',
        'Le générateur de configuration TLS',
        'Le décodeur Base64 de Burp',
      ],
      "Trois des cinq premiers risques de l'OWASP API concernent les droits : sur l'objet, la propriété et la fonction.",
    ),
  ],
}

export const WEB_11: Module = {
  code: 'WEB-11',
  promesse: "Trouver les failles d'une application avant même qu'elle soit écrite.",
  lecon: [
    "Un défaut de **code** se corrige en changeant une ligne. Un défaut de **conception** ne se corrige pas ainsi : la protection n'a jamais été prévue. Si un bon de réduction peut servir mille fois, le code peut être parfait, la règle manque.",
    { titre: 'Quatre questions' },
    'La modélisation des menaces tient en quatre questions. Une heure à trois devant un tableau suffit pour commencer.',
    {
      liste: [
        '**Sur quoi travaille-t-on ?** Un schéma simple.',
        '**Que peut-il mal se passer ?** Une liste de menaces.',
        "**Qu'allons-nous y faire ?** Une décision par menace.",
        '**Avons-nous bien travaillé ?** Une vérification, plus tard.',
      ],
    },
    { titre: '1. Dessiner' },
    {
      code: `[Navigateur] --HTTPS--> | [API] ---> [Base de données]
                        |   |
                        |   +-----> | [Service de paiement]
                        |           |
                  frontière       frontière`,
      legende: 'Des boîtes, des flèches, et les frontières de confiance',
    },
    "Une **frontière de confiance** sépare ce que tu contrôles de ce que tu ne contrôles pas. Chaque flèche qui la traverse mérite une vérification : c'est là que se cachent la plupart des menaces.",
    { titre: '2. Chercher, avec STRIDE' },
    {
      tableau: {
        entete: ['Lettre', 'Menace', 'Ce qui protège'],
        lignes: [
          ['**S**poofing', 'Se faire passer pour un autre', 'Authentification'],
          ['**T**ampering', 'Modifier une donnée', 'Intégrité, droits'],
          ['**R**epudiation', 'Nier avoir agi', 'Journaux fiables'],
          ['**I**nformation disclosure', 'Lire ce qu’on ne doit pas', 'Chiffrement, droits'],
          ['**D**enial of service', 'Rendre indisponible', 'Limites, quotas'],
          ['**E**levation of privilege', 'Obtenir plus de droits', 'Contrôle d’accès'],
        ],
      },
    },
    "Prends chaque flèche et chaque boîte, et déroule les six lettres. Ajoute la question du métier : **que ferait un client malhonnête ?** Commander moins un article, sauter l'étape du paiement, créer cent comptes.",
    { titre: '3. Décider' },
    {
      tableau: {
        entete: ['Menace', 'Décision', 'Vérifié par'],
        lignes: [
          [
            'Un client lit la commande d’un autre',
            'Corriger : filtre par propriétaire',
            'Test automatique',
          ],
          ['Le prix est modifié en chemin', 'Corriger : prix lu en base', 'Test automatique'],
          [
            'Panne du service de paiement',
            'Réduire : commande mise en attente',
            'Essai de coupure',
          ],
          ['Vol du serveur chez l’hébergeur', 'Transférer : contrat', 'Relecture annuelle'],
        ],
      },
    },
    'Quatre décisions existent : **corriger**, **réduire**, **transférer**, **accepter**. Accepter est permis, à condition que ce soit écrit et signé par quelqu’un qui en a le pouvoir.',
    { titre: 'Quand tout va mal' },
    'Le Top 10:2025 a une nouvelle catégorie, A10, sur les **situations exceptionnelles** : que fait ton programme quand un service ne répond pas ?',
    {
      code: `try:
    autorise = droits.verifier(utilisateur, commande)
except ServiceIndisponible:
    journal.exception("droits injoignables, accès refusé")
    autorise = False      # en cas de doute, on ferme`,
      legende: '« Échouer fermé ». Avec `True` à la place, une panne ouvrirait toutes les portes',
    },
    {
      liste: [
        "À l'utilisateur : une phrase simple et un **numéro d'incident**.",
        'Dans les journaux : le détail complet, avec le même numéro.',
        "Une opération en plusieurs étapes va **jusqu'au bout ou pas du tout**. Un paiement encaissé sans commande est un défaut de sécurité autant qu'un bug.",
      ],
    },
  ],
  astuces: [
    'Un schéma faux mais discuté vaut mieux qu’un schéma parfait que personne ne lit. Commence sur papier.',
    "Écris les menaces comme des phrases : « un ancien employé télécharge les factures ». On peut alors en discuter avec quelqu'un qui n'est pas technicien.",
    'Refais le modèle quand le schéma change : nouveau service, nouveau type d’utilisateur, nouvelle donnée.',
    'Pour ton projet 3, ce modèle est le premier livrable. Il te dira aussi quoi tester en premier.',
  ],
  liens: [
    { lien: 'owaspMenaces', quoi: 'La méthode, étape par étape', competences: ['WEB-11'] },
    { lien: 'menaces', quoi: 'Le guide de la communauté OWASP', competences: ['WEB-11'] },
    { lien: 'psLogique', quoi: 'Les failles de logique métier', competences: ['WEB-11'] },
    { lien: 'owaspErreurs', quoi: 'Bien gérer les erreurs', competences: ['WEB-4', 'WEB-11'] },
  ],
  quiz: [
    q(
      'Qu’est-ce qui distingue un défaut de conception d’un défaut de code ?',
      "La protection n'a jamais été prévue",
      [
        'Il est toujours moins grave',
        'Il ne touche que les applications anciennes',
        'Il se corrige en changeant une seule ligne bien choisie',
      ],
      'Un code parfait ne sauve pas une règle absente. Il faut revenir au fonctionnement voulu.',
    ),
    q(
      'Qu’est-ce qu’une frontière de confiance ?',
      "La limite de ce que l'on contrôle",
      [
        'La limite du réseau local',
        "Le contrat signé avec l'hébergeur du site",
        'Le pare-feu placé devant la base de données',
      ],
      'Entre le navigateur et le serveur, par exemple. Tout ce qui la traverse doit être vérifié.',
    ),
    q(
      'Dans STRIDE, que désigne le R de Repudiation ?',
      'Nier une action qu’on a faite',
      [
        'Rejouer une requête',
        'Retirer les droits d’un utilisateur',
        'Refuser une connexion pourtant légitime',
      ],
      "« Ce n'est pas moi qui ai validé ce virement. » Des journaux fiables permettent de répondre.",
    ),
    q(
      'Le service qui vérifie les droits est en panne. Que doit faire l’application ?',
      "Refuser l'accès, et le journaliser",
      [
        "Autoriser l'accès",
        'Afficher la pile d’appels pour aider au diagnostic',
        'Autoriser seulement les utilisateurs déjà connus du système',
      ],
      "C'est « échouer fermé ». Sinon, il suffirait de provoquer la panne pour entrer.",
    ),
    q(
      'Que montrer à l’utilisateur en cas d’erreur interne ?',
      "Une phrase simple et un numéro d'incident",
      [
        'Le message exact de la base de données, pour information',
        'Une page blanche',
        'Le nom du fichier et la ligne en cause',
      ],
      'Le numéro permet au support de retrouver le détail dans les journaux, sans rien révéler.',
    ),
    q(
      'Un bon de réduction peut servir à l’infini. Quel type de problème est-ce ?',
      'Une règle métier oubliée',
      ['Une injection dans la base', 'Un défaut de chiffrement', 'Une dépendance périmée'],
      'Aucun scanner ne le verra : chaque requête est normale. Il faut penser comme un client malhonnête.',
    ),
    q(
      'Peut-on décider d’accepter une menace ?',
      'Oui, si un responsable le signe',
      [
        'Non, chacune doit être corrigée avant la mise en ligne',
        'Oui, sans le noter',
        'Non, sauf si elle concerne un service externe',
      ],
      "Accepter un petit risque est une décision normale. L'oublier n'en est pas une.",
    ),
    q(
      'Quand refaire le modèle de menaces ?',
      'Quand le schéma change',
      [
        'Après chaque ligne de code modifiée',
        'Jamais, il est fait à la conception',
        "Seulement après une attaque réussie contre l'application",
      ],
      'Un nouveau service ou un nouveau type d’utilisateur crée de nouvelles flèches, donc de nouvelles menaces.',
    ),
    q(
      'Le paiement passe, puis la création de la commande échoue. Quelle règle manque ?',
      'Tout faire, ou ne rien faire',
      [
        'Chiffrer les échanges avec la banque',
        'Limiter le nombre de commandes par jour',
        "Demander un second mot de passe à l'utilisateur",
      ],
      'Il faut annuler le paiement, ou reprendre la commande plus tard. Un état à moitié fait finit toujours par être exploité.',
    ),
    q(
      'Quelle est la bonne façon d’écrire une menace ?',
      '« Un ancien employé télécharge les factures »',
      [
        '« Sécurité insuffisante »',
        '« Risque de piratage de la plateforme par des hackers »',
        '« Problème possible dans l’API »',
      ],
      'Qui, quoi, sur quoi. Avec les autres, impossible de décider quoi faire ni de vérifier ensuite.',
    ),
  ],
}

export const WEB_12: Module = {
  code: 'WEB-12',
  promesse: 'Dérouler un audit web du début à la fin sans rien oublier.',
  lecon: [
    "Chercher au hasard trouve des failles. Suivre une méthode permet aussi de dire **ce que tu as vérifié et qui va bien**. C'est ce que le client achète. La référence est le **WSTG**, le guide de test de l'OWASP.",
    { titre: 'Lire le guide' },
    "La version stable est la **4.2**, et la 5.0 est en préparation. Chaque test a un identifiant : `WSTG-ATHZ-04` est le 4e test de la famille « autorisation ». Cite toujours la version, car les numéros changent de l'une à l'autre.",
    {
      tableau: {
        entete: ['Famille', 'Sujet', 'Ta leçon'],
        lignes: [
          ['INFO', 'Collecte d’informations', 'WEB-2'],
          ['CONF', 'Configuration et déploiement', 'WEB-4'],
          ['IDNT, ATHN', 'Identités, authentification', 'WEB-8'],
          ['ATHZ', 'Autorisation', 'WEB-3'],
          ['SESS', 'Sessions', 'WEB-1'],
          ['INPV', 'Validation des entrées', 'WEB-6, WEB-7'],
          ['ERRH', 'Gestion des erreurs', 'WEB-11'],
          ['CRYP', 'Cryptographie', 'CRY-1, CRY-2'],
          ['BUSL', 'Logique métier', 'WEB-11'],
          ['CLNT, APIT', 'Côté client, API', 'WEB-7, WEB-10'],
        ],
      },
    },
    { titre: 'Choisir ses tests' },
    "Le guide compte une centaine de tests, et tu n'as jamais le temps de tous les faire. Pars des **fonctions sensibles** de la cible : connexion, paiement, données personnelles, administration. Ton modèle de menaces (WEB-11) donne l'ordre.",
    { titre: 'Répartir le temps' },
    {
      tableau: {
        entete: ['Étape', 'Part', 'Tu en sors avec'],
        lignes: [
          ['Cadrage', '5 %', 'Périmètre signé, comptes de test'],
          ['Cartographie', '20 %', 'Pages, rôles, paramètres'],
          ['Tests', '45 %', 'La grille remplie, les preuves'],
          ['Rapport', '25 %', 'Un document relu'],
          ['Restitution', '5 %', 'Les questions du client'],
        ],
      },
    },
    "Ces parts sont un point de départ, à ajuster. Retiens surtout que le rapport prend **un quart** du temps : celui qui l'oublie le rédige la nuit.",
    { titre: 'La grille de suivi' },
    {
      code: `Test           Où             État           Preuve
WSTG-ATHZ-04   /factures/:id  faille         F-01, req-014.txt
WSTG-SESS-06   /deconnexion   conforme       req-022.txt
WSTG-ERRH-01   tout le site   faille         F-03, req-031.txt
WSTG-CRYP-01   port 443       non testé      hors du temps prévu`,
      legende: 'Quatre états : faille, conforme, sans objet, non testé',
    },
    "L'état **non testé** est le plus important à écrire. Sans lui, le client croit que tout a été vérifié. Avec lui, il sait quoi demander la prochaine fois.",
    { titre: 'Pendant les tests' },
    {
      liste: [
        '**Limite chaque piste** : 30 minutes sans avancer, tu notes où tu en es et tu passes à la suite.',
        "**Prouve, puis arrête-toi** : la preuve minimale suffit, l'exploit complet n'apporte rien au client.",
        '**Une faille en cache une autre** : si un paramètre est mal vérifié, regarde ses voisins.',
        '**Préviens tout de suite** pour une faille critique ou une trace d’intrusion réelle.',
        '**Nettoie** : comptes de test, fichiers envoyés, objets créés. Garde la liste au fur et à mesure.',
      ],
    },
    { titre: 'Après la correction' },
    "Le **contre-test** rejoue exactement la même preuve, puis une variante proche. Trois issues : corrigé, partiellement corrigé, non corrigé. C'est pour ce jour-là que tes notes doivent être reproductibles.",
  ],
  astuces: [
    'Fais ta grille dans un tableur ou un fichier Markdown versionné. Un outil compliqué ne sera pas rempli.',
    "Un scanner est un bon éclaireur, jamais un auditeur : vérifie à la main tout ce qu'il annonce avant de l'écrire.",
    "Ajoute l'heure de début et de fin de chaque journée de test. En cas d'incident, tu sais aussitôt si c'était toi.",
    'Pour ton projet 2, vise 25 tests bien faits plutôt que 90 survolés.',
  ],
  liens: [
    { lien: 'wstgStable', quoi: 'Le WSTG 4.2, à lire en ligne', competences: ['WEB-12'] },
    { lien: 'juiceShop', quoi: 'Une cible pour ton audit', competences: ['WEB-12'] },
    { lien: 'psMystere', quoi: 'Un lab dont on te cache le thème', competences: ['WEB-12'] },
  ],
  quiz: [
    q(
      'Que veut dire `WSTG-ATHZ-04` ?',
      'Le 4e test de la famille autorisation',
      [
        'La version 4 du guide de test',
        'Une faille de gravité 4 sur 10',
        "Le 4e chapitre du guide, sur l'authentification et les mots de passe",
      ],
      'ATHZ pour autorisation, ATHN pour authentification. On cite aussi la version du guide.',
    ),
    q(
      'Tu n’as pas eu le temps de vérifier la cryptographie. Que mets-tu dans la grille ?',
      '« Non testé », avec la raison',
      [
        '« Conforme », car rien ne semblait anormal',
        '« Sans objet », pour simplifier la lecture',
        'Rien, une ligne vide se comprend toute seule',
      ],
      "Le client doit savoir ce qui n'a pas été vérifié. « Conforme » serait un mensonge.",
    ),
    q(
      'Quelle part du temps prévoir pour le rapport ?',
      'Environ un quart',
      ['Moins de 5 %', 'Environ les trois quarts', 'Aucune, il se rédige après la mission'],
      "C'est le seul livrable que le client garde. Prendre ses notes au fil de l'eau aide beaucoup.",
    ),
    q(
      'Par quels tests commencer ?',
      'Ceux des fonctions les plus sensibles',
      [
        "Ceux du guide, dans l'ordre des numéros",
        'Ceux que le scanner sait faire seul',
        "Ceux de la page d'accueil, car tout le monde la voit",
      ],
      'Connexion, paiement, données personnelles, administration. Le modèle de menaces donne la priorité.',
    ),
    q(
      'Tu cherches depuis 30 minutes sans avancer. Que faire ?',
      'Noter où tu en es, puis changer de piste',
      [
        "Continuer jusqu'à trouver, quitte à dépasser",
        'Marquer le test comme conforme',
        'Lancer tous les scanners disponibles en même temps sur la cible',
      ],
      'La couverture compte autant que la profondeur. Tu reviendras avec une idée neuve s’il reste du temps.',
    ),
    q(
      'Un scanner annonce une faille critique. Quelle est la suite ?',
      'La vérifier à la main',
      [
        'La recopier dans le rapport',
        'La supprimer, les scanners se trompent',
        'Relancer le même scanner pour confirmer',
      ],
      'Un faux positif dans un rapport fait douter de tout le reste.',
    ),
    q(
      'En quoi consiste un contre-test ?',
      'Rejouer la preuve après la correction',
      [
        'Faire refaire tout l’audit par un concurrent',
        'Attaquer les systèmes de celui qui a testé',
        "Tester une seconde fois avant d'envoyer le rapport",
      ],
      "On essaie aussi une variante proche : une correction trop étroite bloque l'exemple, pas la faille.",
    ),
    q(
      "Jusqu'où aller une fois la faille prouvée ?",
      "S'arrêter à la preuve minimale",
      [
        'Extraire toutes les données accessibles',
        'Installer un accès pour y revenir',
        "Continuer jusqu'à la prise de contrôle complète du serveur",
      ],
      "Aller plus loin augmente le risque sans rien apprendre au client. Sauf s'il l'a demandé par écrit.",
    ),
    q(
      'Que faire des comptes et fichiers créés pendant l’audit ?',
      'Les supprimer, ou en donner la liste',
      [
        'Les laisser, ils serviront au contre-test',
        'Les cacher dans un dossier discret',
        'Changer leur nom pour ne pas inquiéter les utilisateurs',
      ],
      "Un compte de test oublié devient une vraie porte d'entrée. Tenir la liste au fur et à mesure évite d'en perdre un.",
    ),
    q(
      'Tu découvres les traces d’un vrai pirate. Que fais-tu ?',
      'Tu préviens le contact immédiatement',
      [
        'Tu effaces ses fichiers pour protéger le client',
        'Tu le notes pour le rapport final',
        "Tu essaies d'identifier et de contacter l'auteur de l'intrusion",
      ],
      'Et tu ne touches à rien : ces traces sont des preuves. Le client décide de la suite.',
    ),
    q(
      "Qu'apporte une méthode, par rapport à une recherche au hasard ?",
      'On sait aussi ce qui a été vérifié',
      [
        'On trouve toujours toutes les failles',
        "On n'a plus besoin d'autorisation écrite",
        'On peut se passer de notes et de captures pendant les tests',
      ],
      'Aucune méthode ne garantit de tout trouver, mais elle rend la couverture visible et défendable.',
    ),
  ],
}
