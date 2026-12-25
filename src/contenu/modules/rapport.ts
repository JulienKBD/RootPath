import { q, type Module } from './modele'

export const REP_2: Module = {
  code: 'REP-2',
  promesse: 'Donner une gravité à une faille, et la défendre devant un client.',
  lecon: [
    "« C'est grave ? » est la première question du client. Il te faut deux réponses : une **note technique**, comparable d'une faille à l'autre, et une **phrase métier**, qui dit ce que cela change pour lui. L'une sans l'autre ne convainc personne.",
    { titre: 'Lire un vecteur CVSS 4.0' },
    {
      code: `CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N`,
      legende: 'Un client connecté lit les factures de tous les autres : 7,1, élevée',
    },
    {
      tableau: {
        entete: ['Sigle', 'Question', 'Ici'],
        lignes: [
          ['`AV`', "D'où attaque-t-on ?", '`N`, par le réseau'],
          ['`AC`', 'Faut-il contourner une protection ?', '`L`, non'],
          ['`AT`', 'Faut-il des circonstances particulières ?', '`N`, non'],
          ['`PR`', 'Faut-il déjà un compte ?', '`L`, un compte simple'],
          ['`UI`', 'Une victime doit-elle agir ?', '`N`, non'],
          ['`VC` `VI` `VA`', 'Confidentialité, intégrité, disponibilité', 'Lecture seule'],
          ['`SC` `SI` `SA`', "Et sur d'autres systèmes ?", 'Aucun effet'],
        ],
      },
    },
    { titre: 'Voir ce qui pèse' },
    'Change une seule réponse et la note bouge. Refais ces calculs toi-même avec le calculateur officiel :',
    {
      tableau: {
        entete: ['Même faille, mais…', 'Note'],
        lignes: [
          ['telle quelle', '7,1, élevée'],
          ['sans compte (`PR:N`)', '8,7, élevée'],
          ['on peut aussi modifier (`VI:H`)', '8,6, élevée'],
          ['seulement quelques champs sans valeur (`VC:L`)', '5,3, moyenne'],
        ],
      },
    },
    "Note la situation **telle que tu l'as prouvée**, pas la pire que tu imagines. Si tu penses que cela va plus loin, écris-le à part, comme une hypothèse.",
    { titre: 'Gravité n’est pas risque' },
    "La note de base décrit la faille, sans rien savoir du client. Deux autres groupes l'ajustent : la **menace** (est-elle exploitée ?) et l'**environnement** (que vaut ce système ici ?). On écrit alors `CVSS-B` pour la base seule, `CVSS-BT` avec la menace, `CVSS-BTE` avec les trois. En général, tu fournis la base et le client complète.",
    { titre: 'La phrase métier' },
    'Elle tient en une ligne : **qui** peut faire **quoi**, et **ce que cela coûte**.',
    {
      tableau: {
        entete: ['Technique', 'Métier'],
        lignes: [
          [
            'IDOR sur `/factures/:id`',
            'Tout client peut télécharger les factures des autres : noms, adresses, montants',
          ],
          [
            'Session non détruite',
            "Sur un poste partagé, le suivant reprend le compte de l'utilisateur précédent",
          ],
          [
            'Version du serveur affichée',
            "Un attaquant gagne quelques minutes. Pas d'impact direct",
          ],
        ],
      },
    },
    "Cherche les conséquences que le client connaît : fuite de données personnelles à déclarer à la CNIL, arrêt des ventes, fraude, perte de confiance. N'invente jamais un montant : demande-lui ce qu'une journée d'arrêt lui coûte.",
    { titre: 'Défendre sa note' },
    "Le client dira « c'est exagéré », ou l'inverse. Ne négocie pas le chiffre : reprends le vecteur, **question par question**. S'il t'apprend un fait nouveau, tu changes la réponse concernée et la note suit. S'il n'en a pas, elle reste.",
  ],
  astuces: [
    'Donne toujours le vecteur avec la note. Un « 7,1 » tout seul ne peut pas être vérifié.',
    'Ne mélange pas CVSS 3.1 et 4.0 dans un même rapport : les notes ne se comparent pas. Annonce la version dès le début.',
    "Trois failles moyennes peuvent former un chemin grave. Note chacune séparément, puis décris l'enchaînement.",
    'Méfie-toi si toutes tes failles sont « critiques » : le client ne saura plus par où commencer.',
  ],
  liens: [
    { lien: 'cvss', quoi: 'Le calculateur officiel', competences: ['REP-2'] },
    { lien: 'guideCvss', quoi: 'Le guide, avec des exemples', competences: ['REP-2', 'VEI-1'] },
    { lien: 'nvd', quoi: 'Comparer avec des failles réelles', competences: ['REP-2', 'PEN-5'] },
  ],
  quiz: [
    q(
      'Que veut dire `PR:N` dans un vecteur ?',
      'Aucun compte n’est nécessaire',
      [
        'Aucune protection n’est en place',
        'La faille passe par le réseau',
        "La victime n'a pas besoin d'agir",
      ],
      '`PR` pour privilèges requis. Le réseau est `AV:N`, et la victime `UI:N`.',
    ),
    q(
      'Que mesure la note de base CVSS ?',
      'La gravité technique de la faille',
      [
        'Le risque réel pour ce client précis',
        "La probabilité d'une attaque dans le mois",
        "Le coût de la correction pour l'équipe technique",
      ],
      'Elle ignore le client et son contexte. Le risque demande en plus la menace et l’environnement.',
    ),
    q(
      'Le client trouve ta note exagérée. Que fais-tu ?',
      'Tu reprends le vecteur, point par point',
      [
        'Tu baisses la note pour rester en bons termes',
        "Tu refuses d'en discuter, c'est ton rapport",
        'Tu retires la faille du rapport final en attendant son accord',
      ],
      'Un fait nouveau change une réponse, donc la note. Une opinion ne change rien.',
    ),
    q(
      'Quelle phrase décrit le mieux l’impact métier ?',
      '« Tout client peut lire les factures des autres »',
      [
        '« IDOR sur le paramètre `id` de `/factures` »',
        '« CVSS 7,1, vecteur en annexe du présent document »',
        '« Mauvaise vérification des autorisations côté serveur »',
      ],
      'Qui, quoi, conséquence. Un directeur la comprend sans traduction.',
    ),
    q(
      'Tu as lu des données, et tu penses pouvoir les modifier sans l’avoir essayé. Que noter ?',
      'La lecture, et l’hypothèse à part',
      [
        'La modification, par prudence',
        'La prise de contrôle totale du serveur',
        'Rien tant que tout n’est pas prouvé',
      ],
      "La note repose sur ce qui est démontré. L'hypothèse a sa place, clairement annoncée comme telle.",
    ),
    q(
      'Que signifie la mention `CVSS-BT` ?',
      'La note tient compte de la menace',
      [
        'La note a été calculée deux fois',
        'La note vient de la base NVD',
        "La note ne vaut que pour l'environnement du client",
      ],
      'B pour la base, T pour la menace, E pour l’environnement. L’exploitation connue de la faille y entre en compte.',
    ),
    q(
      'Même faille, mais sans besoin de compte. Que devient la note ?',
      'Elle monte',
      ['Elle baisse', 'Elle ne change pas', 'Elle passe à zéro'],
      "De 7,1 à 8,7 dans l'exemple. N'importe qui sur Internet peut alors l'exploiter.",
    ),
    q(
      'Pourquoi toujours écrire le vecteur à côté de la note ?',
      'Pour qu’on puisse la vérifier',
      [
        'Pour allonger la fiche de la faille',
        "Parce que la loi française l'exige",
        'Pour que le client ne pose aucune question',
      ],
      'Deux auditeurs peuvent diverger sur une réponse. Avec le vecteur, on voit laquelle.',
    ),
    q(
      'Trois failles moyennes s’enchaînent jusqu’au compte administrateur. Comment l’écrire ?',
      'Trois notes, plus le chemin complet',
      [
        'Une seule faille, notée 10',
        'Trois failles moyennes, sans autre commentaire',
        "La moyenne des trois notes, arrondie à l'entier supérieur",
      ],
      "Chaque faille se corrige séparément, donc se note séparément. L'enchaînement montre pourquoi c'est urgent.",
    ),
    q(
      'Comment parler du coût d’une panne au client ?',
      'Lui demander ce que coûte un jour d’arrêt',
      [
        'Donner un montant trouvé dans un article',
        'Multiplier la note CVSS par son chiffre d’affaires',
        'Ne jamais en parler, le sujet est trop sensible',
      ],
      'Lui seul le sait. Un chiffre inventé ferait douter de tout le rapport.',
    ),
  ],
}

export const REP_3: Module = {
  code: 'REP-3',
  promesse: 'Écrire un rapport lu par un directeur et rejoué par un développeur.',
  lecon: [
    "Le rapport est **le** produit d'un pentest. Personne ne verra tes heures de recherche, seulement ce document. Il a deux lecteurs qui ne se ressemblent pas : celui qui décide, et celui qui répare.",
    { titre: 'La structure' },
    {
      tableau: {
        entete: ['Partie', 'Lecteur', 'Taille'],
        lignes: [
          ['Synthèse', 'Direction', 'Une page'],
          ['Périmètre, dates, méthode, limites', 'Tous', 'Une page'],
          ['Tableau des failles', 'Tous', 'Une page'],
          ['Une fiche par faille', 'Équipe technique', 'Une à deux pages chacune'],
          ['Annexes', 'Équipe technique', 'Ce qu’il faut'],
        ],
      },
    },
    { titre: 'La synthèse' },
    "Écris-la **en dernier**, pour quelqu'un qui n'est pas technicien et qui n'a que deux minutes. Aucun sigle, aucune commande.",
    {
      code: `Du 10 au 14 mai 2027, nous avons testé la boutique en ligne
avec un compte client.

Un client peut aujourd'hui lire les factures de tous les autres.
C'est le point le plus urgent : il expose des données personnelles.
Quatre autres défauts, moins graves, sont décrits plus loin.

Les paiements et la connexion ont bien résisté à nos essais.

Nous conseillons de corriger la lecture des factures cette semaine,
puis les autres points dans le mois.`,
      legende: 'Ce qui a été fait, le plus grave, ce qui va bien, quoi faire et quand',
    },
    "Dis aussi **ce qui va bien**. C'est vrai, c'est utile, et le reste sera mieux reçu.",
    { titre: 'La fiche d’une faille' },
    {
      code: `F-01  Un client lit les factures des autres
Gravité       7,1 élevée, CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/…
Où            GET /factures/:id
Impact        Noms, adresses et montants de tous les clients
Preuve        1. Se connecter avec le compte de test A
              2. Demander la facture 42, qui appartient au compte B
              3. La réponse 200 contient la facture de B (capture 1)
Cause         Le propriétaire de la facture n'est pas vérifié
Correction    Filtrer par le client de la session ; répondre 404 sinon
Vérifier      Rejouer l'étape 2 : la réponse doit être 404
Référence     WSTG-ATHZ-04, CWE-639`,
      legende: 'Le titre dit ce qui arrive, pas le nom de la technique',
    },
    { titre: 'Une correction utile' },
    {
      tableau: {
        entete: ['Inutile', 'Utile'],
        lignes: [
          ['« Sécuriser l’accès aux factures »', '« Ajouter `client_id` au filtre de la requête »'],
          ['« Mettre à jour le serveur »', '« Passer nginx à la version X, qui corrige la CVE Y »'],
          [
            '« Suivre les bonnes pratiques »',
            '« Ajouter ce test automatique, qui échoue aujourd’hui »',
          ],
        ],
      },
    },
    "Corrige la **cause**, pas l'exemple. Si une facture fuit, les devis et les commandes ont sans doute le même défaut : dis-le.",
    { titre: 'Les limites' },
    "Écris ce que tu n'as **pas** pu tester, et pourquoi. Un audit est une photo à une date donnée : il ne garantit pas l'absence de faille, et le rapport doit le dire.",
    { titre: 'Avant l’envoi' },
    {
      liste: [
        'Un jour de pause, puis une relecture à voix haute.',
        'Chaque preuve rejouée **depuis le rapport**, sans regarder tes notes.',
        'Cookies, mots de passe et données personnelles masqués, y compris **dans les images**. Un flou se devine parfois : pose un rectangle plein.',
        'Un envoi chiffré, avec le mot de passe par un autre canal. Ce document est un mode d’emploi pour attaquer ton client.',
      ],
    },
  ],
  astuces: [
    "Écris les fiches **pendant** l'audit, dès que la preuve est faite. À la fin, il ne reste que la synthèse.",
    'Reste neutre : « le propriétaire n’est pas vérifié », jamais « le développeur a oublié ». Ce sont des gens que tu vas revoir.',
    'Préfère le texte à la capture pour les requêtes : on peut le copier et le rejouer.',
    'Lis de vrais rapports publics. Note ce qui t’aide à comprendre, et ce qui t’ennuie.',
    'Pour ton portfolio, change les noms, les adresses, les dates et les images. Relis aussi les propriétés du fichier PDF.',
  ],
  liens: [
    { lien: 'rapportsPublics', quoi: 'Des rapports d’audit publiés', competences: ['REP-3'] },
    { lien: 'thmRapport', quoi: 'Writing Pentest Reports', competences: ['REP-1', 'REP-3'] },
    { lien: 'cvss', quoi: 'Calculer les notes des fiches', competences: ['REP-2', 'REP-3'] },
  ],
  quiz: [
    q(
      'À qui s’adresse la synthèse ?',
      'À quelqu’un qui décide, pas technicien',
      [
        'Au développeur qui corrigera les failles',
        'Au prochain pentesteur qui reprendra le dossier',
        "À l'administrateur du serveur testé",
      ],
      'Une page, sans sigle ni commande. Les détails sont dans les fiches.',
    ),
    q(
      'Quel est le meilleur titre pour une faille ?',
      '« Un client lit les factures des autres »',
      [
        '« IDOR »',
        '« Problème de sécurité important sur la page des factures du site »',
        '« CWE-639 sur `/factures/:id` »',
      ],
      'Le titre dit ce qui arrive. Le nom technique va dans les références.',
    ),
    q(
      'Quelle correction est la plus utile ?',
      '« Filtrer par le client de la session »',
      [
        '« Renforcer la sécurité des factures »',
        '« Suivre les recommandations de l’OWASP à ce sujet »',
        '« Former les développeurs »',
      ],
      'Elle dit quoi changer, et où. Les autres sont vraies, mais personne ne sait quoi en faire lundi matin.',
    ),
    q(
      'Quand écrire la synthèse ?',
      'En dernier',
      ['En premier', 'Avant les tests', 'Après la réunion avec le client'],
      'On ne résume bien que ce qui est terminé. Elle est lue en premier, mais écrite à la fin.',
    ),
    q(
      'Comment masquer un mot de passe dans une capture ?',
      'Avec un rectangle plein',
      [
        'Avec un léger flou',
        'En réduisant la taille de l’image',
        'En l’écrivant en gris clair sur fond blanc',
      ],
      'Un flou peut parfois être deviné. Vérifie aussi que l’image d’origine ne reste pas dans le document.',
    ),
    q(
      'Pourquoi écrire ce qui n’a pas été testé ?',
      'Pour ne pas donner une fausse assurance',
      [
        'Pour justifier une facture plus élevée',
        "Pour éviter d'avoir à faire un contre-test",
        "Pour montrer que le client a manqué d'organisation",
      ],
      'Sans cette partie, le lecteur croit que tout va bien ailleurs.',
    ),
    q(
      'Tu trouves la faille sur les factures. Que dire des devis et des commandes ?',
      'Qu’ils ont peut-être le même défaut',
      [
        'Rien, ils sont hors sujet',
        "Qu'ils sont vulnérables, c'est certain",
        'Qu’il faut les supprimer en attendant la correction',
      ],
      'La cause est souvent partagée. On le signale comme à vérifier, sans affirmer ce qui n’est pas prouvé.',
    ),
    q(
      'Quelle phrase a le bon ton ?',
      '« Le propriétaire n’est pas vérifié »',
      [
        '« Le développeur a bâclé son travail »',
        '« Cette erreur de débutant est inquiétante »',
        '« Heureusement que nous étions là pour le voir »',
      ],
      "On décrit le système, jamais les personnes. L'équipe acceptera mieux de corriger.",
    ),
    q(
      'Comment envoyer le rapport ?',
      'Chiffré, et le mot de passe à part',
      [
        'En pièce jointe, avec le mot de passe dans le courriel',
        'Par un lien public difficile à deviner',
        'Sur la messagerie personnelle du client, plus discrète',
      ],
      'Il explique comment attaquer le client. Deux canaux différents évitent qu’une seule fuite suffise.',
    ),
    q(
      'Pourquoi mentionner ce qui a bien résisté ?',
      'C’est vrai, et cela aide à prioriser',
      [
        'Pour cacher la gravité du reste',
        'Pour atteindre le nombre de pages prévu au contrat',
        'Parce que le client a payé pour l’entendre',
      ],
      'Le client sait ce qu’il doit garder. Il lit aussi la suite avec moins de méfiance.',
    ),
    q(
      'Comment vérifier qu’une preuve est complète ?',
      'La rejouer à partir du rapport seul',
      [
        'Compter les captures de la fiche',
        'Demander au client si elle lui semble claire',
        'La comparer à celle d’un ancien rapport',
      ],
      "S'il te faut tes notes, il manque une étape. Le développeur, lui, n'aura que le rapport.",
    ),
  ],
}

export const REP_4: Module = {
  code: 'REP-4',
  promesse: 'Présenter ton travail en 5 minutes, en français puis en anglais.',
  lecon: [
    "Un bon rapport mal présenté finit dans un tiroir. L'oral sert à une chose : que la personne en face **sache quoi faire** en sortant. C'est aussi la moitié d'un entretien de stage.",
    { titre: 'Le plan en 5 minutes' },
    {
      tableau: {
        entete: ['Temps', 'Contenu'],
        lignes: [
          ['0:00 à 0:30', 'La conclusion : le plus grave, en une phrase'],
          ['0:30 à 1:00', 'Le cadre : quoi, quand, avec quels droits'],
          ['1:00 à 3:30', 'Une seule faille, racontée du début à la fin'],
          ['3:30 à 4:15', 'Le reste, en trois lignes'],
          ['4:15 à 5:00', 'Quoi faire cette semaine, puis ce mois-ci'],
        ],
      },
    },
    "On commence par la **fin**. Si la réunion est coupée au bout d'une minute, l'essentiel est dit.",
    { titre: 'Raconter une faille' },
    "Une histoire se retient mieux qu'une liste. Quatre temps suffisent : ce que j'ai vu, ce que j'ai essayé, ce qui s'est passé, ce que cela veut dire pour vous.",
    {
      code: `« En ouvrant ma facture, j'ai vu son numéro dans l'adresse : 41.
J'ai demandé la 42. Le site me l'a donnée, alors qu'elle appartient
à un autre client. Donc n'importe quel client peut lire toutes
vos factures. La correction tient en une ligne, plus un test. »`,
      legende: 'Quinze secondes, aucun mot technique',
    },
    { titre: 'Les mêmes phrases en anglais' },
    {
      tableau: {
        entete: ['Pour dire', 'En anglais'],
        lignes: [
          ['Le plus grave', '« The most serious issue is… »'],
          ['Le cadre', '« We tested the online shop with a standard user account. »'],
          ["J'ai remarqué que", '« I noticed that the invoice number was in the URL. »'],
          ['Ce que cela permet', '« This means any customer can read every invoice. »'],
          ['La correction', '« To fix this, check who owns the invoice. »'],
          ['Je ne sais pas', "« I don't know yet. I'll check and get back to you today. »"],
        ],
      },
    },
    {
      liste: [
        '**Vulnerability** : la faille. **Finding** : un constat du rapport.',
        '**Severity** : la gravité. **Risk** : le risque, pour ce client.',
        '**Scope** : le périmètre. **Rules of engagement** : les règles de l’audit.',
        '**Remediation** : la correction. **Retest** : le contre-test.',
        '**Privilege escalation** : l’élévation de privilèges.',
      ],
    },
    "Des phrases courtes et justes valent mieux qu'un anglais compliqué. Un accent ne gêne personne, parler trop vite si.",
    { titre: 'Répondre aux questions' },
    {
      liste: [
        '**Écoute jusqu’au bout**, puis reformule si besoin : « Si je comprends bien… »',
        '**Réponds d’abord**, explique ensuite. Oui, non, ou je ne sais pas.',
        '**Tu ne sais pas ?** Dis-le, et donne un délai. Inventer devant un technicien se paie cher.',
        "**On conteste ?** Reviens aux faits : « Je peux vous remontrer l'étape 2. »",
      ],
    },
    { titre: 'S’entraîner' },
    "Enregistre-toi avec ton téléphone, réécoute **une fois**, et choisis **un seul** défaut à corriger. Puis recommence. Trois prises de cinq minutes font plus de progrès qu'une heure de diapositives.",
  ],
  astuces: [
    'Une démonstration en direct échoue toujours le jour J. Prépare des captures ou une vidéo, et masque les données.',
    'Apprends par cœur ta première et ta dernière phrase, rien d’autre.',
    'Remplace les « euh » par un silence. Il te paraît long, mais personne d’autre ne le remarque.',
    'Pour un entretien, prépare trois histoires : une faille trouvée, un blocage résolu, une erreur dont tu as appris. Ton Journal en est plein.',
    'N’en dis jamais trop : pas de nom de client, même en entretien. « Une boutique en ligne » suffit.',
  ],
  liens: [
    {
      lien: 'psRecherche',
      quoi: 'Lire un article en anglais, puis le résumer à voix haute',
      competences: ['REP-4', 'VEI-1'],
    },
    {
      lien: 'rapportsPublics',
      quoi: 'Un rapport à présenter pour t’exercer',
      competences: ['REP-3', 'REP-4'],
    },
  ],
  quiz: [
    q(
      'Par quoi commencer une présentation de 5 minutes ?',
      'La conclusion, en une phrase',
      [
        "La liste des outils utilisés pendant l'audit",
        'Ton parcours et tes diplômes',
        'Le détail de la méthode, étape par étape',
      ],
      "Si la réunion est coupée, l'essentiel est passé. Et l'auditoire sait pourquoi écouter la suite.",
    ),
    q(
      'Combien de failles raconter en détail en 5 minutes ?',
      'Une seule',
      ['Trois ou quatre', 'Toutes, rapidement', 'Aucune, seulement les notes CVSS'],
      'Une histoire complète se retient. Le reste tient en quelques lignes, et dans le rapport.',
    ),
    q(
      'On te pose une question dont tu ignores la réponse. Que dire ?',
      '« Je ne sais pas, je vous réponds ce soir »',
      [
        '« Ce n’est pas dans le périmètre de notre mission »',
        'Une réponse probable, dite avec assurance pour garder leur confiance',
        '« C’est écrit quelque part dans le rapport »',
      ],
      "Puis tu tiens ce délai. Une réponse inventée fait douter de tout ce que tu as dit d'autre.",
    ),
    q(
      'Comment dit-on « correction » dans un rapport en anglais ?',
      '« Remediation »',
      ['« Correctional »', '« Retest »', '« Reparation »'],
      '« Retest » est le contre-test, et « reparation » veut dire un dédommagement.',
    ),
    q(
      'Que veut dire « scope » ?',
      'Le périmètre',
      ['La gravité', 'Le rapport', 'La preuve'],
      '« Out of scope » veut dire hors périmètre, donc interdit de test.',
    ),
    q(
      'Quelle phrase convient à un directeur ?',
      '« Tout client peut lire vos factures »',
      [
        '« Il manque un contrôle sur l’objet »',
        '« Le vecteur contient `PR:L` et `VC:H` »',
        '« Nous avons un IDOR sur un point d’entrée REST »',
      ],
      'Elle dit la conséquence, dans ses mots à lui. Garde les autres pour l’équipe technique.',
    ),
    q(
      'Tu prévois une démonstration. Quelle précaution prendre ?',
      'Avoir des captures ou une vidéo prêtes',
      [
        'La faire sur le vrai site du client, pour être crédible',
        'Prévenir que cela risque de ne pas marcher',
        'La garder pour la toute fin de la réunion',
      ],
      "Le réseau, l'écran ou la machine lâcheront un jour. Le plan B montre la même chose, sans stress.",
    ),
    q(
      'Un responsable conteste ta faille en réunion. Que fais-tu ?',
      'Tu reviens aux faits et à la preuve',
      [
        'Tu retires la faille pour calmer la réunion',
        'Tu réponds que tu es l’expert, pas lui',
        'Tu proposes de baisser un peu la note de gravité',
      ],
      "Refaire l'étape devant lui règle la question. S'il apporte un fait nouveau, tu en tiens compte.",
    ),
    q(
      'Quelle est la façon la plus efficace de s’entraîner ?',
      "S'enregistrer et corriger un défaut à la fois",
      [
        'Relire ses diapositives en silence',
        'Écrire tout le texte et le lire',
        'Attendre la vraie présentation, le stress aide à être bon',
      ],
      "On s'entend enfin comme les autres nous entendent. Tout corriger d'un coup décourage.",
    ),
    q(
      'En entretien, on te demande un exemple d’audit. Que faut-il taire ?',
      'Le nom du client',
      ['Le type de faille', 'La correction proposée', 'Ce que tu as appris'],
      'Un recruteur remarque les bavards. « Une boutique en ligne » suffit, et prouve que tu sais garder un secret.',
    ),
  ],
}
