import { q, type Module } from './modele'

export const CRY_1: Module = {
  code: 'CRY-1',
  promesse: 'Choisir le bon outil cryptographique, et repérer le mauvais.',
  lecon: [
    "En pentest, on casse rarement l'algorithme. On casse la façon de s'en servir : un mot de passe chiffré au lieu d'être haché, une clé oubliée dans le code, un algorithme dépassé.",
    { titre: 'Quatre outils, quatre besoins' },
    {
      tableau: {
        entete: ['Besoin', 'Outil', 'Exemples'],
        lignes: [
          ['Vérifier que rien n’a changé', 'Hachage', 'SHA-256, SHA-3'],
          ['Stocker un mot de passe', 'Hachage lent et salé', 'Argon2id, bcrypt, scrypt'],
          ['Cacher des données', 'Chiffrement symétrique', 'AES-GCM, ChaCha20-Poly1305'],
          ['Échanger une clé, signer', 'Asymétrique', 'X25519, Ed25519, RSA'],
        ],
      },
    },
    { titre: 'Hacher' },
    "Une fonction de hachage transforme n'importe quelle donnée en une **empreinte** de taille fixe. On ne peut pas revenir en arrière, et changer un seul caractère change tout. Il n'y a **pas de clé** : ce n'est pas du chiffrement.",
    {
      code: `printf 'bonjour' | sha256sum
printf 'Bonjour' | sha256sum
sha256sum image.iso      # à comparer à la valeur publiée`,
    },
    'MD5 et SHA-1 sont à bannir pour la sécurité : on sait fabriquer deux fichiers différents avec la même empreinte.',
    { titre: 'Les mots de passe, un cas à part' },
    "SHA-256 est rapide, donc mauvais pour les mots de passe : une carte graphique en essaie des milliards par seconde. On prend une fonction **lente** exprès, avec un **sel** aléatoire différent pour chaque compte. Le sel n'est pas secret : il empêche de préparer les réponses à l'avance, et deux comptes au même mot de passe n'ont pas la même empreinte.",
    { titre: 'Chiffrer avec une clé partagée' },
    "En **symétrique**, la même clé chiffre et déchiffre. C'est très rapide. Prends un mode **authentifié** comme AES-GCM : il détecte toute modification. Le mode ECB est à fuir, car deux blocs identiques donnent le même résultat et laissent voir les motifs.",
    { titre: 'Chiffrer avec deux clés' },
    'En **asymétrique**, chacun a une clé publique et une clé privée.',
    {
      liste: [
        '**Confidentialité** : on chiffre avec la clé **publique** du destinataire. Lui seul peut lire.',
        '**Signature** : on signe avec sa clé **privée**. Tout le monde peut vérifier avec la clé publique.',
      ],
    },
    "C'est lent : on s'en sert pour convenir d'une clé symétrique, qui fait ensuite le gros du travail. TLS et SSH marchent ainsi.",
    { titre: 'Encoder n’est pas chiffrer' },
    {
      code: `echo 'YWRtaW46YWRtaW4=' | base64 -d`,
      legende:
        'Base64 se lit sans aucune clé. On en trouve partout, et souvent là où il ne faudrait pas',
    },
  ],
  astuces: [
    "Dans un rapport, « mot de passe chiffré » et « mot de passe haché » n'ont pas le même sens. S'il est chiffré, celui qui a la clé les lit tous.",
    'La longueur aide à deviner : 32 caractères hexadécimaux pour MD5, 40 pour SHA-1, 64 pour SHA-256.',
    '`$2b$` annonce bcrypt, `$argon2id$` Argon2id, `$6$` SHA-512 crypt, dans `/etc/shadow` par exemple.',
    "N'invente jamais ton propre algorithme. Même les spécialistes se trompent.",
  ],
  liens: [
    { lien: 'thmCrypto', quoi: 'Cryptography Basics', competences: ['CRY-1'] },
    { lien: 'thmHachage', quoi: 'Hashing Basics', competences: ['CRY-1', 'PEN-7'] },
    {
      lien: 'owaspMotsDePasse',
      quoi: 'Les réglages conseillés par l’OWASP',
      competences: ['CRY-1', 'WEB-8'],
    },
  ],
  quiz: [
    q(
      'Comment stocker les mots de passe d’un site ?',
      'Avec Argon2id et un sel par compte',
      ['Avec AES-256 et une clé bien cachée', 'Avec SHA-256, sans sel', 'Avec Base64, puis SHA-1'],
      'Il faut une fonction lente et salée. Chiffrés avec AES, ils seraient tous lisibles par qui vole la clé.',
    ),
    q(
      'Pourquoi SHA-256 est-il un mauvais choix pour des mots de passe ?',
      'Il est trop rapide à calculer',
      [
        'Il est réversible',
        'Son empreinte est trop courte',
        'Il est cassé depuis une attaque de 2017',
      ],
      "Sa vitesse aide l'attaquant à tester des milliards d'essais. Pour vérifier un fichier, il est excellent. C'est SHA-1 qui a été cassé en 2017.",
    ),
    q(
      'À quoi sert le sel ?',
      "À rendre inutiles les tables calculées d'avance",
      [
        "À rendre l'empreinte réversible",
        'À raccourcir le calcul',
        'À remplacer un mot de passe choisi trop court ou faible',
      ],
      "Chaque compte oblige à recommencer le travail. Le sel n'est pas secret et ne sauve pas un mot de passe faible.",
    ),
    q(
      'Tu veux que seule Alice lise ton message. Avec quelle clé chiffrer ?',
      'La clé publique d’Alice',
      ['La clé privée d’Alice', 'Ta clé publique', 'Ta clé privée'],
      "Seule la clé privée d'Alice, qu'elle garde pour elle, permettra de lire.",
    ),
    q(
      'Avec quelle clé signe-t-on un document ?',
      'Sa propre clé privée',
      ['Sa propre clé publique', 'La clé publique du destinataire', 'Une clé symétrique partagée'],
      'Tout le monde peut vérifier avec la clé publique, mais seul le propriétaire a pu signer.',
    ),
    q(
      'Que vaut `YWRtaW4=` du point de vue de la sécurité ?',
      "Rien, c'est du Base64, lisible par tous",
      [
        "C'est une empreinte MD5",
        "C'est un chiffrement faible, mais difficile à lire",
        "C'est une clé publique courte",
      ],
      'Base64 est un encodage : `echo YWRtaW4= | base64 -d` affiche « admin ».',
    ),
    q(
      'Que reproche-t-on au mode ECB ?',
      'Il laisse voir les motifs répétés',
      ['Il demande deux clés', 'Il est trop lent', "Il n'existe que pour RSA"],
      "Deux blocs identiques donnent le même bloc chiffré. L'image du pingouin chiffré en ECB est restée célèbre.",
    ),
    q(
      'Pourquoi TLS combine-t-il asymétrique et symétrique ?',
      "L'un convient d'une clé, l'autre chiffre vite",
      [
        'Pour chiffrer deux fois par sécurité',
        'Pour marcher avec les vieux navigateurs',
        "Parce que l'asymétrique ne sait pas chiffrer un texte",
      ],
      "L'asymétrique résout le partage de la clé entre inconnus, le symétrique la vitesse.",
    ),
    q(
      'Une empreinte fait 64 caractères hexadécimaux. À quoi penser d’abord ?',
      'SHA-256',
      ['MD5', 'SHA-1', 'bcrypt'],
      '64 caractères × 4 bits = 256 bits. MD5 en fait 32, SHA-1 en fait 40, et bcrypt commence par `$2b$`.',
    ),
    q(
      "Qu'apporte AES-GCM par rapport à AES-CBC seul ?",
      'Il détecte les modifications',
      ['Il se passe de clé', 'Il compresse les données', "Il rend l'algorithme secret"],
      "C'est un mode authentifié : un message modifié est rejeté au déchiffrement.",
    ),
    q(
      'Tu télécharges une image ISO. Comment vérifier qu’elle est intacte ?',
      'Comparer son empreinte SHA-256 à celle publiée',
      [
        'Vérifier sa taille',
        "L'ouvrir dans une machine virtuelle et la démarrer",
        'La chiffrer, puis la déchiffrer',
      ],
      "Si l'empreinte publiée est signée, on vérifie aussi d'où elle vient.",
    ),
  ],
}

export const CRY_2: Module = {
  code: 'CRY-2',
  promesse: 'Lire un certificat, suivre sa chaîne et repérer un mauvais réglage TLS.',
  lecon: [
    "TLS protège presque tout ce qui passe sur le web. Un audit commence souvent par là : c'est rapide à vérifier, et une erreur se prouve en une commande.",
    { titre: 'Ce que TLS garantit' },
    {
      liste: [
        '**Confidentialité** : personne ne lit en chemin.',
        '**Intégrité** : personne ne modifie en chemin.',
        '**Authenticité** : tu parles bien au serveur qui porte ce nom.',
      ],
    },
    "Il ne garantit **pas** que le site est honnête. Un site d'hameçonnage peut avoir un cadenas parfaitement valide.",
    { titre: 'Ce que contient un certificat' },
    "Un certificat relie un **nom** à une **clé publique**, avec la signature d'une autorité. La clé privée n'y est jamais : elle reste sur le serveur.",
    {
      code: `openssl s_client -connect portswigger.net:443 \\
  -servername portswigger.net </dev/null 2>/dev/null |
  openssl x509 -noout -subject -issuer -dates -ext subjectAltName`,
      legende: 'Le certificat d’un site public, tel que ton navigateur le reçoit',
    },
    {
      liste: [
        '**subjectAltName** : les noms couverts. C’est lui que lit le navigateur, pas le champ CN.',
        '**issuer** : qui a signé.',
        '**notBefore, notAfter** : la période de validité.',
      ],
    },
    { titre: 'La chaîne de confiance' },
    "Ton système fait confiance à une liste d'autorités **racines**. Elles signent des autorités **intermédiaires**, qui signent les certificats des sites. Le serveur doit envoyer le sien **et** les intermédiaires. S'il en oublie un, certains clients passent et d'autres échouent : une panne déroutante et très courante.",
    "Un certificat **auto-signé** ne prouve rien à un inconnu, car personne d'autre ne s'en porte garant.",
    { titre: 'Les mauvais réglages à chercher' },
    {
      tableau: {
        entete: ['Constat', 'Pourquoi'],
        lignes: [
          ['SSL 3.0, TLS 1.0 ou 1.1 accepté', 'Versions abandonnées'],
          ['Certificat expiré ou au mauvais nom', "Habitue les gens à ignorer l'alerte"],
          ['HTTP sans redirection vers HTTPS', 'La première visite est en clair'],
          ['Pas de HSTS', 'Un attaquant peut maintenir la victime en HTTP'],
          ['Clé privée lisible ou dans un dépôt', "L'identité du serveur est volée"],
        ],
      },
    },
    {
      code: `openssl s_client -connect 192.168.56.10:443 -tls1_1 </dev/null
curl -sI https://portswigger.net/ | grep -i strict-transport
nmap --script ssl-enum-ciphers -p 443 192.168.56.10`,
      legende: 'La première et la dernière commande, sur ton labo seulement',
    },
    'TLS 1.2 bien réglé et TLS 1.3 sont les seules versions à garder. TLS 1.3 a supprimé les vieux algorithmes : il est difficile de mal le régler.',
  ],
  astuces: [
    'Ton OpenSSL récent peut refuser lui-même TLS 1.1. Un échec vient alors de ton poste, pas forcément du serveur : croise avec Nmap.',
    'Les certificats publics sont inscrits dans des journaux ouverts (Certificate Transparency). On y découvre des sous-domaines sans toucher la cible.',
    "Si une clé privée fuit, changer le certificat ne suffit pas : il faut une **nouvelle clé** et révoquer l'ancien.",
    "Désactiver la vérification dans le code (`verify=False`, `curl -k`) annule l'authenticité. En production, c'est une faille.",
  ],
  liens: [
    {
      lien: 'thmClePublique',
      quoi: 'Public Key Cryptography Basics',
      competences: ['CRY-1', 'CRY-2'],
    },
    { lien: 'owaspTls', quoi: 'La fiche TLS de l’OWASP', competences: ['CRY-2', 'WEB-4'] },
    { lien: 'reglagesTls', quoi: 'Générer une bonne configuration', competences: ['CRY-2'] },
  ],
  quiz: [
    q(
      'Que relie un certificat ?',
      'Un nom et une clé publique',
      ['Un nom et une clé privée', 'Une adresse IP et un mot de passe', 'Un site et sa réputation'],
      'Une autorité signe ce lien. La clé privée ne quitte jamais le serveur.',
    ),
    q(
      'Le cadenas est valide. Que sait-on ?',
      'On parle bien au serveur de ce nom, en privé',
      [
        'Le site est honnête',
        "Le site n'a pas de faille",
        'Le site appartient à une entreprise vérifiée et déclarée',
      ],
      "Un site d'hameçonnage peut obtenir un certificat valide pour son propre nom.",
    ),
    q(
      'Quel champ le navigateur compare-t-il au nom du site ?',
      '`subjectAltName`',
      ['`issuer`', '`serialNumber`', '`notAfter`'],
      "Le champ CN n'est plus pris en compte par les navigateurs depuis des années.",
    ),
    q(
      'Un site marche sur ton navigateur mais `curl` refuse sa chaîne. Cause probable ?',
      'Il manque un certificat intermédiaire',
      ['La clé privée est trop longue', 'Le site utilise TLS 1.3', 'Le DNS est en panne'],
      "Le navigateur sait parfois retrouver l'intermédiaire tout seul. Le serveur doit l'envoyer.",
    ),
    q(
      'Quelles versions de TLS garder aujourd’hui ?',
      '1.2 et 1.3',
      ['1.0 et 1.1', '1.1 et 1.2', 'Toutes, pour la compatibilité'],
      'TLS 1.0 et 1.1 sont officiellement abandonnés depuis 2021 (RFC 8996).',
    ),
    q(
      'À quoi sert HSTS ?',
      'À imposer HTTPS aux prochaines visites',
      ['À chiffrer les cookies', 'À renouveler le certificat', 'À accélérer la négociation TLS'],
      "Le navigateur retient la consigne et n'essaie plus en HTTP, même si un lien le demande.",
    ),
    q(
      'La clé privée d’un site a été publiée par erreur. Que faire ?',
      'Nouvelle clé, nouveau certificat, révoquer l’ancien',
      [
        'Renouveler le certificat avec la même clé',
        'Supprimer le fichier du dépôt et de son historique Git',
        'Changer le mot de passe administrateur',
      ],
      "Supprimer le fichier ne suffit pas : l'historique et les copies existent. Garder la clé laisserait l'attaquant se faire passer pour le site.",
    ),
    q(
      'Un script de production appelle une API avec `verify=False`. Quel est le problème ?',
      "N'importe qui peut se faire passer pour l'API",
      [
        'Les données ne sont plus chiffrées du tout',
        "L'API refusera la connexion",
        'Le certificat du serveur sera effacé',
      ],
      "C'est chiffré, mais peut-être avec un attaquant. Sans vérification, plus d'authenticité.",
    ),
    q(
      'Pourquoi un navigateur refuse-t-il un certificat auto-signé ?',
      "Aucune autorité connue ne s'en porte garante",
      [
        'Il ne chiffre pas',
        'Il contient la clé privée',
        'Il ne peut pas avoir de date de fin de validité',
      ],
      "Le chiffrement marche, mais rien ne prouve l'identité. Dans ton labo, tu peux ajouter ta propre autorité.",
    ),
    q(
      'Que révèlent les journaux de Certificate Transparency ?',
      'Des sous-domaines, sans toucher la cible',
      [
        'Les clés privées des sites',
        'Les mots de passe divulgués lors de fuites',
        'Le code source des sites',
      ],
      "Chaque certificat public y est inscrit avec ses noms. C'est une source classique de reconnaissance passive.",
    ),
  ],
}
