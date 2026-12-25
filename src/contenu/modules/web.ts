import { q, type Module } from './modele'

export const WEB_1: Module = {
  code: 'WEB-1',
  promesse: 'Lire une requête et sa réponse ligne par ligne, et savoir qui est connecté.',
  lecon: [
    "Presque toutes les failles web reviennent à une chose : envoyer une requête que le développeur n'avait pas prévue. Il faut donc savoir en lire une sans hésiter. Le trajet jusqu'au serveur (DNS, TCP, TLS) est dans NET-1. Ici, on regarde ce qui voyage dedans.",
    { titre: 'La requête' },
    {
      code: `POST /connexion?retour=/panier HTTP/1.1
Host: boutique.test
Content-Type: application/x-www-form-urlencoded
Cookie: langue=fr
Content-Length: 33

nom=alice&motdepasse=%3Cmasque%3E`,
      legende: 'Une méthode, un chemin, des en-têtes, une ligne vide, puis le corps',
    },
    "**Tout** ce qui est là vient du client : le chemin, les paramètres, les cookies, le `User-Agent`, le corps. Donc tout peut être modifié. Un champ caché ou un bouton grisé n'y change rien.",
    {
      tableau: {
        entete: ['Méthode', 'Prévue pour'],
        lignes: [
          ['`GET`', 'Lire, sans rien changer'],
          ['`POST`', 'Créer, ou envoyer un formulaire'],
          ['`PUT`, `PATCH`', 'Remplacer, modifier en partie'],
          ['`DELETE`', 'Supprimer'],
          ['`OPTIONS`', 'Demander ce qui est permis'],
        ],
      },
    },
    "C'est une convention, pas une protection. Un `GET` qui supprime un compte est possible, et c'est une faille en puissance.",
    { titre: 'La réponse' },
    {
      tableau: {
        entete: ['Code', 'Ce que cela t’apprend'],
        lignes: [
          ['`200`', 'La réponse est là. Lis-la : une page d’erreur peut aussi arriver en 200'],
          ['`301`, `302`', 'Redirection, vers l’adresse de l’en-tête `Location`'],
          ['`401`', 'Tu n’es pas identifié'],
          ['`403`', 'Compris, mais refusé'],
          ['`404`', 'Introuvable, ou caché exprès'],
          ['`500`', 'Ta requête a cassé quelque chose : à creuser'],
        ],
      },
    },
    { titre: 'Cookies et sessions' },
    "HTTP n'a pas de mémoire : chaque requête est indépendante. Après ta connexion, le serveur crée une **session** et t'en donne le numéro dans un cookie. Ton navigateur le renvoie ensuite tout seul.",
    {
      code: `Set-Cookie: session=8f3c…; Path=/; HttpOnly; Secure; SameSite=Lax`,
      legende: 'Ce numéro vaut un mot de passe : qui le vole est connecté à ta place',
    },
    {
      liste: [
        "`HttpOnly` : JavaScript ne peut pas le lire. Un XSS ne peut plus l'emporter.",
        '`Secure` : il ne part qu’en HTTPS.',
        "`SameSite` : `Strict` le réserve aux requêtes nées sur le site. `Lax` l'envoie aussi quand on suit un lien. `None` l'envoie partout, et exige `Secure`.",
      ],
    },
    "Un bon numéro de session est long et aléatoire, il **change à la connexion**, et il est détruit **côté serveur** à la déconnexion. Effacer seulement le cookie laisse la session ouverte à qui l'a copié.",
    { titre: 'Même origine, et CORS' },
    "Une **origine**, c'est le trio protocole, nom et port. `https://a.test` et `https://a.test:8443` sont deux origines. Par défaut, le JavaScript d'une origine peut envoyer certaines requêtes à une autre, mais **pas lire la réponse**. Sans cette règle, n'importe quelle page ouverte pourrait lire ta messagerie.",
    "**CORS** sert à assouplir cette règle. Le navigateur annonce d'où vient la demande avec `Origin`, et le serveur dit s'il accepte. Pour une requête inhabituelle, comme un `PUT` ou un envoi de JSON, le navigateur demande d'abord la permission avec `OPTIONS`.",
    {
      code: `curl -si -H 'Origin: https://pirate.example' \\
  http://192.168.56.10:3000/rest/products/1/reviews | grep -i '^access-control'`,
      legende: 'Une origine inventée, envoyée à ton Juice Shop',
    },
    {
      tableau: {
        entete: ['Réponse du serveur', 'Verdict'],
        lignes: [
          ['Aucun en-tête `Access-Control-…`', 'Fermé, le cas normal'],
          ['`Allow-Origin: *`', 'Lisible par tous, mais sans tes cookies. Correct si c’est public'],
          [
            'Ton origine recopiée, avec `Allow-Credentials: true`',
            'Grave : tout site visité par la victime lit ses données',
          ],
        ],
      },
    },
    "La correction : une **liste d'origines autorisées**, comparées en entier. Vérifier que l'origine « finit par `boutique.test` » laisse passer `pirateboutique.test`.",
  ],
  astuces: [
    "CORS est appliqué par le **navigateur**. `curl` et Burp l'ignorent : ce n'est donc pas un pare-feu, et cela ne protège pas une API.",
    'Ouvre les outils du navigateur (F12), onglet Réseau, et raconte chaque ligne de la première requête à voix haute. C’est ta révision.',
    'Pour garder une session avec curl : `curl -c bocal.txt -b bocal.txt …`. Le premier enregistre les cookies, le second les renvoie.',
    'HTTP/2 et HTTP/3 transportent les mêmes méthodes, codes et en-têtes, dans un format binaire. Burp te les montre en texte.',
  ],
  liens: [
    { lien: 'thmHttp', quoi: 'HTTP in Detail', competences: ['WEB-1'] },
    { lien: 'mdnCookies', quoi: 'Les cookies, attribut par attribut', competences: ['WEB-1'] },
    { lien: 'psCors', quoi: 'Le cours et les labs CORS', competences: ['WEB-1'] },
    {
      lien: 'owaspSessions',
      quoi: 'Les règles d’une bonne session',
      competences: ['WEB-1', 'WEB-8'],
    },
  ],
  quiz: [
    q(
      'Dans une requête, que peut modifier un attaquant ?',
      'Tout, du chemin au corps',
      [
        'Seulement les paramètres de l’adresse',
        'Tout, sauf les cookies et les champs cachés',
        'Seulement ce que la page permet de saisir',
      ],
      "La requête est écrite par le client. L'interface guide l'utilisateur, elle n'empêche rien.",
    ),
    q(
      'Que veut dire un code 403, par rapport à un 401 ?',
      'La demande est comprise, mais refusée',
      [
        "Tu n'es pas encore identifié",
        'La page a changé d’adresse',
        'Le serveur a planté en traitant la demande',
      ],
      "401 demande de s'identifier. 403 dit non, même en sachant qui tu es.",
    ),
    q(
      'Quel attribut empêche JavaScript de lire un cookie ?',
      '`HttpOnly`',
      ['`Secure`', '`SameSite=Strict`', '`Path=/`'],
      '`Secure` impose HTTPS et `SameSite` limite les envois depuis d’autres sites.',
    ),
    q(
      'Pourquoi le numéro de session doit-il changer à la connexion ?',
      "Un numéro connu d'avance serait connecté aussi",
      [
        'Pour libérer de la mémoire sur le serveur',
        "Parce qu'un cookie expire à chaque nouvelle page visitée",
        'Pour respecter la politique de même origine',
      ],
      "C'est la fixation de session : l'attaquant impose un numéro à la victime, puis attend qu'elle se connecte avec.",
    ),
    q(
      'La déconnexion efface le cookie, rien de plus. Où est le problème ?',
      'La session reste valable côté serveur',
      [
        'Le cookie revient au prochain chargement',
        "Le mot de passe reste affiché dans l'adresse",
        "Il n'y en a pas, le numéro a disparu",
      ],
      "Qui a copié le numéro peut encore s'en servir. Pour le vérifier, rejoue une ancienne requête après la déconnexion.",
    ),
    q(
      'Laquelle a la même origine que `https://a.test/page` ?',
      '`https://a.test/autre/page`',
      ['`http://a.test/page`', '`https://www.a.test/page`', '`https://a.test:8443/page`'],
      'Protocole, nom et port doivent être identiques. Le chemin ne compte pas.',
    ),
    q(
      'Que bloque la politique de même origine ?',
      "La lecture d'une réponse venue d'une autre origine",
      [
        "L'envoi de toute requête vers un autre site",
        'Le chargement des images venues d’un autre site',
        "Les requêtes envoyées avec curl vers l'API du site",
      ],
      "La requête part souvent quand même, d'où les attaques CSRF. Et rien de tout cela ne concerne curl.",
    ),
    q(
      'Quelle réponse CORS est la plus dangereuse ?',
      "L'origine recopiée, avec les identifiants permis",
      [
        "L'absence de tout en-tête `Access-Control-Allow-Origin`",
        '`Access-Control-Allow-Origin: *`, sur des données publiques',
        'Une seule origine, écrite en entier dans la configuration',
      ],
      "N'importe quel site peut alors lire les données de la victime connectée.",
    ),
    q(
      'Une API refuse les autres origines avec CORS. Est-elle protégée de curl ?',
      'Non, seul un navigateur applique CORS',
      [
        'Oui, curl respecte aussi ces en-têtes',
        "Oui, si l'API est en HTTPS",
        'Non, sauf si elle répond en JSON',
      ],
      "CORS protège l'utilisateur d'un navigateur. L'API doit vérifier elle-même qui l'appelle et ce qu'il a le droit de faire.",
    ),
    q(
      'Un navigateur envoie `OPTIONS` avant un `PUT` vers une autre origine. Pourquoi ?',
      'Pour demander la permission au serveur',
      [
        'Pour mesurer la vitesse de la connexion',
        'Pour chiffrer le corps de la requête suivante',
        'Pour récupérer le cookie de session',
      ],
      "C'est la requête préliminaire de CORS. Sans accord du serveur, le `PUT` ne part pas.",
    ),
    q(
      'Comment vérifier une origine avant de l’autoriser ?',
      'La comparer en entier à une liste',
      [
        'Vérifier qu’elle finit par le nom du site',
        'Vérifier qu’elle contient le nom du site',
        "Recopier l'en-tête `Origin` reçu dans la réponse",
      ],
      '`pirateboutique.test` finit bien par `boutique.test`. Une comparaison partielle se contourne en achetant un nom.',
    ),
  ],
}

export const WEB_2: Module = {
  code: 'WEB-2',
  promesse: 'Voir, rejouer et modifier chaque requête avec Burp Suite.',
  lecon: [
    "Burp se place entre ton navigateur et le site. Tu vois tout ce qui passe, et tu peux tout changer avant l'envoi. La version **Community**, gratuite, suffit pour toute la phase Web.",
    { titre: 'Démarrer sans rien configurer' },
    {
      liste: [
        'Ouvre un projet temporaire, puis **Proxy > Intercept > Open Browser**.',
        'Ce navigateur passe déjà par Burp, HTTPS compris. Aucun certificat à installer.',
        'Laisse l’interception **éteinte** et navigue : tout s’inscrit dans **Proxy > HTTP history**.',
      ],
    },
    'Avec ton propre navigateur, il faudrait régler le proxy sur `127.0.0.1:8080` et installer le certificat de Burp. Garde alors un profil réservé aux tests : ce certificat permet à Burp de lire tout ton HTTPS.',
    { titre: 'Fixer le périmètre d’abord' },
    "Dans **Target > Site map**, clic droit sur ta cible, puis **Add to scope**. Accepte d'ignorer le reste, et règle le filtre de l'historique sur les éléments du périmètre. Tu y gagnes en lisibilité, et tu évites de tester par erreur un site tiers appelé par la page.",
    { titre: 'Les outils à connaître' },
    {
      tableau: {
        entete: ['Outil', 'Sert à'],
        lignes: [
          ['**Proxy**', 'Voir passer, et retenir une requête pour la modifier au vol'],
          ['**Repeater**', 'Rejouer une requête à la main, autant de fois que tu veux'],
          ['**Intruder**', 'Rejouer en série, avec une liste de valeurs'],
          ['**Decoder**', 'Encoder et décoder : URL, Base64, hexadécimal'],
          ['**Comparer**', 'Trouver la différence entre deux réponses'],
        ],
      },
    },
    { titre: 'La boucle de travail' },
    {
      liste: [
        '**Naviguer** comme un utilisateur normal, en essayant chaque fonction.',
        '**Repérer** dans l’historique une requête intéressante : un numéro, un prix, un rôle, un nom de fichier.',
        "**Envoyer** au Repeater, avec un clic droit ou `Ctrl+R`, et la rejouer telle quelle. C'est ta référence.",
        '**Changer une seule chose**, renvoyer, comparer le code, la taille et le contenu.',
        '**Noter** la requête, la réponse et ce que tu en déduis.',
      ],
    },
    'Une seule chose à la fois : si tu en changes trois et que la réponse bouge, tu ne sais pas pourquoi.',
    { titre: 'Un exemple' },
    {
      code: `POST /cart HTTP/2
Host: exemple.web-security-academy.net
Cookie: session=<masqué>
Content-Type: application/x-www-form-urlencoded

productId=1&quantity=1&price=133700`,
      legende: 'Un lab de PortSwigger : le prix, en centimes, est envoyé par le navigateur',
    },
    "Que se passe-t-il avec `price=1` ? Si le panier affiche un centime, le serveur a cru le client. La correction n'est pas de cacher le champ : le serveur doit lire le prix **dans sa base** et ignorer celui qu'il reçoit.",
    { titre: 'Retenir une requête' },
    "Allume l'interception juste avant l'action qui t'intéresse, modifie la requête, clique sur **Forward**, puis éteins. Si une page ne charge plus du tout, l'interception est presque toujours restée allumée.",
    { titre: 'Les limites de Community' },
    {
      liste: [
        'Le projet reste en mémoire : tout est perdu à la fermeture. Copie tes requêtes dans tes notes **avant**.',
        'Intruder est volontairement ralenti. Pour une longue liste, un petit script Python ira plus vite.',
        "Pas de scanner automatique. Pour apprendre, c'est plutôt une chance.",
      ],
    },
  ],
  astuces: [
    'Une réponse 304 est vide, car le navigateur a déjà la page. Retire les en-têtes `If-None-Match` et `If-Modified-Since` dans le Repeater pour la recevoir en entier.',
    'Clic droit, **Copy as curl command** : la preuve tient en une ligne, prête pour ton rapport. Masque le cookie avant.',
    '**Proxy > Match and replace** change un en-tête dans toutes les requêtes. Pratique pour naviguer avec un autre rôle.',
    'Renomme les onglets du Repeater (« panier d’un autre », « prix à 1 »). Au bout de vingt, tu te remercieras.',
    'Les raccourcis se voient et se changent dans **Settings > User interface > Hotkeys**.',
  ],
  liens: [
    { lien: 'burp', quoi: 'Le guide officiel, avec le lab du prix', competences: ['WEB-2'] },
    { lien: 'thmBurp', quoi: 'Burp Suite: The Basics', competences: ['WEB-2'] },
    { lien: 'thmRepeater', quoi: 'Burp Suite: Repeater', competences: ['WEB-2'] },
    { lien: 'juiceShop', quoi: 'Une cible à cartographier', competences: ['WEB-2', 'WEB-3'] },
  ],
  quiz: [
    q(
      'Quel outil pour rejouer une requête à la main, en la modifiant à chaque fois ?',
      'Repeater',
      ['Intruder', 'Decoder', 'Comparer'],
      'Intruder rejoue en série, avec une liste. Le Repeater est fait pour réfléchir entre deux envois.',
    ),
    q(
      'La page ne charge plus, sans aucune erreur. Que vérifier d’abord ?',
      "Si l'interception est restée allumée",
      [
        'Si le site a bloqué ton adresse IP',
        'Si la version Community a expiré',
        'Si le certificat du site est encore valable',
      ],
      'Burp retient la requête et attend que tu cliques sur Forward.',
    ),
    q(
      'Pourquoi définir un périmètre dans Burp ?',
      'Pour ne voir et ne tester que la cible',
      [
        'Pour accélérer le chargement des pages',
        'Pour que Burp puisse déchiffrer HTTPS',
        "Pour masquer ton adresse IP pendant toute la durée de l'audit",
      ],
      'Une page appelle souvent des services tiers. Tu n’as pas le droit de les tester.',
    ),
    q(
      'Pourquoi rejouer une requête sans la modifier avant tout essai ?',
      'Pour avoir une réponse de référence',
      [
        'Pour vider le cache du serveur',
        'Pour ouvrir une nouvelle session à chaque essai',
        'Pour contourner la limite de vitesse',
      ],
      'Sans référence, impossible de dire ce que ta modification a changé. La requête pouvait déjà échouer, avec un cookie périmé par exemple.',
    ),
    q(
      'Le corps contient `price=133700`. Tu mets 1, et le prix change. Quelle correction ?',
      'Lire le prix côté serveur, dans la base',
      [
        'Mettre le champ du prix en lecture seule',
        'Chiffrer la page avec HTTPS',
        'Vérifier le prix en JavaScript avant de valider le formulaire',
      ],
      'Tout ce qui est vérifié dans le navigateur se contourne avec Burp. HTTPS protège du voisin, pas du client.',
    ),
    q(
      'Que perds-tu en fermant Burp Community ?',
      'Tout le projet, historique compris',
      [
        'Seulement les onglets du Repeater',
        'Rien, il est enregistré tout seul',
        'Le certificat, à réinstaller chaque fois',
      ],
      'Le projet est temporaire, en mémoire. Les fichiers de projet sont réservés à la version Professional.',
    ),
    q(
      'Pourquoi le navigateur affiche-t-il une alerte si le certificat de Burp n’est pas installé ?',
      'Burp présente son propre certificat',
      [
        'Burp désactive HTTPS',
        'Burp bloque les sites sans HSTS',
        'Le proxy ralentit trop la négociation TLS du navigateur',
      ],
      "Pour lire le trafic, Burp ouvre deux connexions TLS, une de chaque côté. Son autorité est inconnue du navigateur : c'est exactement l'attaque que TLS doit révéler.",
    ),
    q(
      'Tu dois essayer 5 000 valeurs avec la version Community. Que choisir ?',
      'Un petit script Python',
      ['Intruder', 'Le Repeater, à la main', 'Comparer, avec deux listes'],
      'Intruder est ralenti dans Community. Garde aussi un rythme raisonnable, et reste dans le périmètre.',
    ),
    q(
      'Une réponse arrive en 304, sans contenu. Comment la voir en entier ?',
      "Retirer l'en-tête `If-None-Match`",
      [
        'Passer la requête en `POST`',
        "Ajouter l'en-tête `Origin`",
        'Attendre que le cache du serveur expire, puis recharger',
      ],
      "Cet en-tête dit « j'ai déjà cette version ». Sans lui, le serveur renvoie tout.",
    ),
    q(
      'Tu modifies le numéro, le cookie et la méthode, et la réponse change. Que conclure ?',
      'Rien encore, il faut les changer un par un',
      [
        'Le cookie était en cause',
        'La page est vulnérable à un IDOR',
        'Le serveur accepte toutes les méthodes, donc il est mal réglé',
      ],
      "Une seule modification à la fois, sinon tu ne sais pas laquelle a compté. Ton rapport devra l'expliquer.",
    ),
    q(
      'Avant de copier une requête dans un rapport, que faut-il faire ?',
      'Masquer le cookie de session',
      [
        'Retirer la méthode et le chemin',
        'Remplacer le code de réponse par un résumé écrit',
        "La convertir en capture d'écran",
      ],
      'Un cookie encore valable donne accès au compte. Le reste sert à rejouer la preuve, en texte de préférence.',
    ),
  ],
}

export const WEB_3: Module = {
  code: 'WEB-3',
  promesse: "Prouver qu'un compte voit ou fait ce qu'il ne devrait pas, et le corriger.",
  lecon: [
    "C'est la première catégorie du Top 10:2025 de l'OWASP, et aucune autre n'a autant de cas relevés. Un scanner la trouve mal : pour lui, une page qui s'affiche est une page qui marche. Il faut un humain pour dire « cette facture n'est pas la tienne ».",
    { titre: 'Trois questions différentes' },
    {
      liste: [
        '**Authentification** : qui es-tu ?',
        '**Session** : est-ce toujours toi ?',
        "**Contrôle d'accès** : as-tu le droit de faire **ceci**, sur **cet** objet ?",
      ],
    },
    'La faille classique : le site vérifie la première, puis oublie la troisième.',
    { titre: 'Les trois formes' },
    {
      tableau: {
        entete: ['Forme', 'Exemple'],
        lignes: [
          ['**Horizontale**', 'Alice lit la facture de Bob, un client comme elle'],
          ['**Verticale**', "Alice, simple cliente, ouvre une page d'administration"],
          ['**De contexte**', 'Alice modifie sa commande après avoir payé'],
        ],
      },
    },
    "Un **IDOR** est le cas le plus courant : la requête contient la référence d'un objet, et le serveur ne vérifie pas à qui il appartient.",
    { titre: 'Le prouver' },
    "Sur ton Juice Shop, crée un compte, connecte-toi, ouvre ton panier et regarde l'historique de Burp : `GET /rest/basket/6`. Et si tu demandais le 1 ?",
    {
      code: `JETON='<le tien, copié depuis Burp>'
for i in 1 2 3; do
  curl -s -H "Authorization: Bearer $JETON" \\
    "http://192.168.56.10:3000/rest/basket/$i" | head -c 60; echo
done`,
      legende: 'Chaque réponse porte le `UserId` d’un autre client : la preuve est là',
    },
    'Sans jeton, la même adresse répond 401. Le serveur vérifie donc que tu es connecté, mais pas que ce panier est à toi.',
    { titre: 'La méthode : une matrice' },
    'Il te faut **deux comptes** de même niveau, et un compte administrateur si le client en fournit un. Tu notes chaque action, puis tu la rejoues avec le cookie de chacun.',
    {
      tableau: {
        entete: ['Action', 'Sans compte', 'Alice', 'Bob', 'Admin'],
        lignes: [
          ['Lire la facture d’Alice', 'non', 'oui', '**non ?**', 'oui'],
          ['Modifier la facture d’Alice', 'non', 'oui', '**non ?**', 'oui'],
          ['Lister les utilisateurs', 'non', '**non ?**', '**non ?**', 'oui'],
        ],
      },
    },
    "Chaque case en gras est un test. Où chercher des références : l'adresse, le corps, les cookies, les en-têtes, les noms de fichiers à télécharger.",
    { titre: 'Quand la porte semble fermée' },
    {
      liste: [
        "Essaie une autre méthode : `GET` est protégé, mais `PUT` ou `DELETE` l'est-il ?",
        'Change ce qui décide du rôle : `admin=false`, `role=1`, un cookie `profil`.',
        'Cherche les adresses cachées dans `robots.txt` et dans le JavaScript.',
        'Dans un parcours en plusieurs étapes, va directement à la dernière : elle est souvent la moins protégée.',
      ],
    },
    "Reste mesuré : **deux ou trois** objets suffisent comme preuve. Et pour une suppression, sers-toi d'un objet créé avec ton second compte, jamais de celui d'un vrai client.",
    { titre: 'Corriger' },
    {
      code: `def lire_facture(numero, session):
    return base.execute(
        "SELECT id, total FROM factures WHERE id = ? AND client_id = ?",
        (numero, session["client_id"]),
    ).fetchone()          # None : on répond 404`,
      legende: 'Le propriétaire vient de la session, jamais de la requête',
    },
    {
      liste: [
        '**Refuser par défaut**, et ouvrir au cas par cas.',
        'Vérifier **côté serveur**, à **chaque** requête, à un seul endroit du code.',
        "Écrire un test automatique : « Bob demande la facture d'Alice, il reçoit 404 ».",
        'Journaliser les refus : cent refus en une minute, c’est quelqu’un qui énumère.',
      ],
    },
  ],
  astuces: [
    "Un identifiant long et aléatoire (UUID) ralentit l'attaquant, mais ne corrige rien : il finit dans un lien partagé, un courriel ou une autre réponse de l'API.",
    'Une référence encodée reste une référence : `Mg==`, c’est « 2 » en Base64.',
    'Regarde le **contenu**, pas seulement le code : un 200 peut dire « accès refusé », et une redirection peut transporter la page interdite dans son corps.',
    'Dans le rapport, écris ce que cela permet : « un client lit les factures de tous les autres » parle plus que « IDOR sur le paramètre id ».',
  ],
  liens: [
    { lien: 'psAcces', quoi: 'Le cours et ses labs', competences: ['WEB-3'] },
    { lien: 'thmAcces', quoi: 'Broken Access Control', competences: ['WEB-3'] },
    { lien: 'juiceShop', quoi: 'Le panier d’un autre client', competences: ['WEB-2', 'WEB-3'] },
    { lien: 'owaspAcces', quoi: 'Les règles de correction de l’OWASP', competences: ['WEB-3'] },
  ],
  quiz: [
    q(
      'Alice, cliente, lit la facture de Bob, client aussi. Quelle forme est-ce ?',
      'Horizontale',
      ['Verticale', 'De contexte', "Ce n'est pas une élévation"],
      'Même niveau de droits, mais les données d’un autre. Verticale serait obtenir les droits d’un administrateur.',
    ),
    q(
      'Que manque-t-il dans un IDOR ?',
      "La vérification que l'objet appartient au demandeur",
      [
        "La vérification que l'utilisateur est bien connecté",
        "Un identifiant d'objet assez long pour ne pas être deviné",
        "Le chiffrement de l'identifiant dans l'adresse de la page",
      ],
      'Être connecté ne suffit pas. Un identifiant long ou chiffré cache le problème sans le résoudre.',
    ),
    q(
      'Il te faut quoi pour bien tester le contrôle d’accès ?',
      'Au moins deux comptes de même niveau',
      [
        'Le code source complet du site',
        'Un compte administrateur seulement',
        'Une longue liste de mots de passe courants',
      ],
      "Tu rejoues les requêtes de l'un avec la session de l'autre. Tu peux ainsi prouver la faille sans toucher à un vrai client.",
    ),
    q(
      'Le lien « Administration » est caché aux clients. Est-ce une protection ?',
      'Non, il suffit de demander l’adresse',
      [
        'Oui, si l’adresse est difficile à deviner',
        'Oui, si le lien est retiré du HTML par le serveur',
        'Non, sauf si la page est en HTTPS',
      ],
      "L'adresse peut fuir par le JavaScript, l'historique ou `robots.txt`. La page doit vérifier le rôle elle-même.",
    ),
    q(
      'Dans la correction, d’où doit venir l’identité du propriétaire ?',
      'De la session, côté serveur',
      [
        'Du paramètre `client_id` de la requête',
        "D'un champ caché du formulaire",
        "D'un cookie `client_id` que le navigateur renvoie",
      ],
      'Tout ce qui vient de la requête se modifie. La session, elle, est gardée par le serveur.',
    ),
    q(
      'Remplacer les numéros 1, 2, 3 par des UUID suffit-il ?',
      'Non, la vérification manque toujours',
      [
        'Oui, ils sont impossibles à deviner',
        'Oui, à condition de les renouveler souvent',
        'Non, il faut aussi les encoder en Base64',
      ],
      "Un UUID circule dans des liens, des courriels, des réponses d'API. C'est une couche en plus, pas une correction.",
    ),
    q(
      '`GET /admin/users/7` répond 403. Quel essai est le plus utile ensuite ?',
      'La même adresse avec `PUT` ou `DELETE`',
      [
        'La même requête, cent fois de suite',
        'La même adresse avec un autre navigateur',
        'Un scan de tous les ports du serveur',
      ],
      'Le contrôle est parfois posé sur une seule méthode. Vise un objet de test : `DELETE` pourrait marcher.',
    ),
    q(
      'Tu peux lire toutes les factures en changeant le numéro. Combien en lire ?',
      'Deux ou trois, pour prouver',
      [
        'Toutes, pour mesurer l’impact exact',
        'Aucune, il faut arrêter le test',
        'Une centaine, pour convaincre le client',
      ],
      'Le nombre total se déduit des numéros. Tout télécharger créerait une fuite de plus.',
    ),
    q(
      'Un scanner automatique ne signale aucun problème d’accès. Que conclure ?',
      'Presque rien, il ignore qui a droit à quoi',
      [
        "Le contrôle d'accès est correct",
        'Le site n’a pas de zone réservée',
        'Les droits sont vérifiés, mais côté client seulement',
      ],
      'Pour lui, une facture qui s’affiche est une réponse normale. Seul le métier dit à qui elle appartient.',
    ),
    q(
      'Un paiement se fait en trois étapes. Laquelle tester en priorité ?',
      'La dernière, appelée directement',
      [
        'La première, car tout le monde la voit',
        'La deuxième, avec un prix plus élevé',
        'Aucune, les étapes se protègent entre elles',
      ],
      "Les développeurs supposent souvent que les étapes précédentes ont été franchies. C'est au serveur de le vérifier.",
    ),
    q(
      'Quel principe évite d’oublier une page ?',
      'Tout refuser, sauf ce qui est permis',
      [
        'Tout permettre, sauf ce qui est interdit',
        'Cacher les pages les plus sensibles',
        "Confier la vérification à l'interface du site",
      ],
      'Avec le refus par défaut, une page oubliée est fermée. Dans le cas inverse, elle est ouverte à tous.',
    ),
  ],
}

export const WEB_4: Module = {
  code: 'WEB-4',
  promesse: 'Repérer les réglages dangereux d’un serveur web, et les fermer.',
  lecon: [
    'Un bon logiciel mal réglé est vulnérable. La mauvaise configuration est passée de la 5e à la **2e place** du Top 10 en 2025. Bonne nouvelle : elle se cherche avec méthode, et se corrige souvent en une ligne.',
    { titre: 'Ce qu’on cherche' },
    {
      tableau: {
        entete: ['Constat', 'Ce que l’attaquant y gagne'],
        lignes: [
          ['Compte par défaut (`admin` / `admin`)', 'Un accès, tout simplement'],
          ['Liste des fichiers d’un dossier', 'Les sauvegardes et fichiers oubliés'],
          ['`.git`, `.env`, `.bak` accessibles', 'Le code source, parfois des mots de passe'],
          ['Erreur détaillée', 'Chemins, versions, requêtes SQL'],
          ['Console ou page d’exemple en ligne', 'Une porte que personne ne surveille'],
          ['En-têtes de sécurité absents', 'Une défense de moins contre le XSS et le cadrage'],
          ['Stockage cloud public', 'Tous les fichiers, sans rien casser'],
        ],
      },
    },
    { titre: 'Regarder' },
    {
      code: `CIBLE=http://192.168.56.10:3000
curl -sI $CIBLE/                         # en-têtes
curl -s  $CIBLE/robots.txt               # ce qu'on voudrait cacher
curl -s  $CIBLE/ftp/x.bak | grep '<h1>'  # une erreur bavarde ?`,
      legende: 'Sur Juice Shop, la dernière donne le nom et la version du framework',
    },
    "Le fichier `robots.txt` de Juice Shop interdit `/ftp` aux moteurs de recherche. C'est une consigne de politesse, pas une protection : ouvre ce dossier et lis ce qui s'y trouve.",
    { titre: 'Le piège du code 200' },
    {
      code: `for u in .git/HEAD .env nexistepas ftp/; do
  curl -s -o /dev/null -w "%{http_code} %{size_download} $u\\n" $CIBLE/$u
done`,
      legende: 'Toujours ajouter une adresse qui n’existe pas : c’est ta référence',
    },
    "Juice Shop répond **200 partout**, même pour `nexistepas` : il renvoie sa page d'accueil. Les trois premières réponses ont la même taille, donc rien n'est exposé là. Seul `ftp/` diffère. Un outil pressé aurait signalé deux fausses failles. Un vrai `.git/HEAD` contient `ref: refs/heads/…`.",
    { titre: 'Corriger, avec nginx' },
    {
      code: `server {
    listen 80;
    root /var/www/site;
    server_tokens off;      # cache la version
    autoindex off;          # pas de liste de fichiers

    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;

    location ~ /\\.(?!well-known) { return 404; }   # .git, .env
}`,
      legende: 'Vérifie avec `nginx -t`, recharge, puis refais tes tests',
    },
    {
      liste: [
        '`nosniff` : le navigateur ne devine plus le type d’un fichier.',
        '`Content-Security-Policy` : d’où peuvent venir les scripts, et qui peut afficher le site dans un cadre.',
        '`Strict-Transport-Security` : impose HTTPS. À ajouter seulement quand HTTPS marche, car il est ignoré en HTTP.',
      ],
    },
    "Le mot `always` compte : sans lui, nginx n'ajoute pas l'en-tête aux pages d'erreur.",
    { titre: 'Un réglage qui s’annule en silence' },
    "Dans nginx, un seul `add_header` dans un bloc `location` fait **disparaître tous ceux du dessus**. On ajoute un en-tête de cache pour les images, et les protections s'envolent à cet endroit. Teste donc plusieurs adresses, pas seulement l'accueil.",
    { titre: 'Que cela dure' },
    'Corriger à la main ne tient pas : le prochain serveur aura les mêmes défauts. La vraie correction est une **configuration écrite dans un dépôt**, la même partout, avec des secrets différents, et un contrôle automatique.',
  ],
  astuces: [
    "Un en-tête `Server` peut mentir. Celui de portswigger.net contient une fausse injection SQL, pour rire. Recoupe avant d'écrire une version dans un rapport.",
    "Un en-tête absent n'est pas grave en soi. Dis ce qu'il aurait empêché, et garde une gravité basse si rien d'autre ne l'accompagne.",
    'Supprimer un `.git` exposé ne suffit pas : change aussi tous les secrets que son historique contenait.',
    "Avant d'essayer un compte par défaut, relis tes règles d'engagement. Quelques essais peuvent verrouiller un vrai compte.",
    'Une CSP trop stricte casse le site. Commence avec `Content-Security-Policy-Report-Only`, qui signale sans bloquer.',
  ],
  liens: [
    { lien: 'psFuites', quoi: 'Le cours et les labs sur les fuites', competences: ['WEB-4'] },
    { lien: 'top10Reglages', quoi: 'La page A02 du Top 10:2025', competences: ['WEB-4'] },
    { lien: 'owaspEntetes', quoi: 'Les en-têtes, un par un', competences: ['WEB-4', 'WEB-7'] },
    { lien: 'reglagesTls', quoi: 'Générer un bon réglage TLS', competences: ['CRY-2', 'WEB-4'] },
  ],
  quiz: [
    q(
      '`/.git/HEAD` répond 200. Que faire avant de l’écrire dans le rapport ?',
      'Lire le contenu et comparer à une adresse inventée',
      [
        "Rien, un code 200 suffit toujours à prouver qu'un fichier existe",
        'Relancer la requête avec un autre navigateur, puis noter les deux codes',
        'Vérifier que le site est en HTTPS et que son certificat est valable',
      ],
      "Beaucoup d'applications renvoient leur page d'accueil en 200 pour tout. Un vrai fichier contient `ref: refs/heads/…`.",
    ),
    q(
      'Que protège une ligne `Disallow: /admin` dans `robots.txt` ?',
      'Rien, elle indique même où regarder',
      [
        'La page, contre tous les visiteurs',
        'La page, contre les scanners de vulnérabilités',
        "Le dossier, tant qu'il n'est lié nulle part ailleurs",
      ],
      "Seuls les robots polis la respectent. C'est l'un des premiers fichiers que lit un attaquant.",
    ),
    q(
      'Une page d’erreur affiche la pile d’appels. Quel est le risque ?',
      'Elle révèle chemins et versions',
      [
        'Elle ralentit le serveur',
        'Elle déconnecte les utilisateurs',
        "Elle permet d'exécuter du code directement",
      ],
      "Ce n'est pas un accès, mais cela oriente l'attaque suivante. L'utilisateur doit voir un message simple, et le détail aller dans les journaux.",
    ),
    q(
      'Dans nginx, un `location` contient son propre `add_header`. Que deviennent ceux du `server` ?',
      'Ils disparaissent à cet endroit',
      [
        "Ils s'ajoutent au nouvel en-tête",
        'Ils passent avant le nouvel en-tête',
        'nginx refuse de démarrer et signale un doublon',
      ],
      "C'est le comportement par défaut, sans aucun avertissement. D'où l'intérêt de tester plusieurs adresses.",
    ),
    q(
      'À quoi sert `always` dans une ligne `add_header` ?',
      "À couvrir aussi les pages d'erreur",
      [
        'À forcer HTTPS sur tout le site',
        "À empêcher le client de retirer l'en-tête",
        "À garder l'en-tête dans le cache du navigateur",
      ],
      'Sans lui, nginx ne l’ajoute qu’à certains codes, comme 200, 204 ou 301. Une page 404 ou 500 en serait privée.',
    ),
    q(
      'Que contrôle `Content-Security-Policy` ?',
      'D’où peuvent venir les scripts de la page',
      [
        'Qui peut se connecter au serveur',
        'La durée de vie des cookies',
        'Le chiffrement de la page entre le serveur et le navigateur',
      ],
      "C'est un filet de sécurité contre le XSS. Elle ne remplace pas la correction de la faille elle-même.",
    ),
    q(
      'Quand activer `Strict-Transport-Security` ?',
      'Quand HTTPS marche partout sur le site',
      [
        'Dès le premier jour, même en HTTP',
        'Seulement pendant un audit',
        "Quand le certificat approche de sa date d'expiration",
      ],
      'Le navigateur refusera ensuite HTTP pendant toute la durée annoncée. Un HTTPS en panne rendrait le site injoignable.',
    ),
    q(
      'Un dossier `.git` était exposé, et vient d’être bloqué. Que reste-t-il à faire ?',
      "Changer les secrets de l'historique",
      [
        'Rien, il n’est plus accessible',
        'Renommer la branche principale',
        'Supprimer le dernier commit du dépôt et redéployer',
      ],
      "Quelqu'un a pu tout copier avant. L'historique garde les mots de passe effacés depuis.",
    ),
    q(
      'Un seul constat : l’en-tête `X-Content-Type-Options` manque. Quelle gravité ?',
      'Faible',
      ['Critique', 'Élevée', 'Aucune, à ne pas signaler'],
      "Il manque une défense, pas une porte. On le signale sans l'exagérer, sinon les vraies failles se noient dans la liste.",
    ),
    q(
      'Quelle correction évite que les mêmes défauts reviennent ?',
      'Une configuration commune, dans un dépôt',
      [
        'Un pare-feu devant chaque serveur du réseau',
        'Une note envoyée à toute l’équipe technique',
        'Une correction à la main, serveur par serveur',
      ],
      "On relit, on teste et on déploie la même partout. Seuls les secrets changent d'un environnement à l'autre.",
    ),
    q(
      'Un en-tête annonce `Server: Apache/2.4.49`. Que peux-tu affirmer ?',
      'Que le serveur le prétend, à recouper',
      [
        'Que la version est exacte',
        'Que le serveur est vulnérable',
        'Que le serveur tourne forcément sous Linux',
      ],
      "L'en-tête se modifie, et un correctif peut être appliqué sans changer de numéro. Vérifie avant de conclure.",
    ),
  ],
}
