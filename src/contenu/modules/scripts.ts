import { q, type Module } from './modele'

export const SCR_1: Module = {
  code: 'SCR-1',
  promesse: "Écrire un script d'énumération fiable, que tu oserais relancer.",
  lecon: [
    'Dès que tu tapes trois fois la même suite de commandes, écris un script. Il ne se trompe pas, il garde une trace et tu peux le réutiliser sur la machine suivante.',
    { titre: 'Un bon point de départ' },
    {
      code: `#!/usr/bin/env bash
set -euo pipefail

cible="\${1:-}"
if [[ -z "$cible" ]]; then
  echo "Usage : $0 <adresse>" >&2
  exit 1
fi`,
    },
    {
      liste: [
        '`set -e` arrête le script quand une commande échoue.',
        '`set -u` signale une variable jamais définie, comme une faute de frappe.',
        '`set -o pipefail` : un pipe échoue si **une** de ses commandes échoue, et pas seulement la dernière.',
        '`>&2` envoie le message vers les erreurs, pour ne pas le mélanger aux résultats.',
      ],
    },
    { titre: 'Les guillemets, toujours' },
    'Sans guillemets, Bash découpe une variable sur les espaces et remplace les `*`. Avec un fichier nommé `mes notes.txt`, `rm $f` tente d\'effacer `mes` et `notes.txt`. Écris `rm -- "$f"`.',
    "Entre guillemets **simples**, rien n'est remplacé. Entre guillemets **doubles**, les variables le sont.",
    { titre: 'Tester et boucler' },
    {
      code: `if grep -q '^root:' /etc/passwd; then echo "trouvé"; fi

for port in 22 80 443; do
  if timeout 1 bash -c "</dev/tcp/127.0.0.1/$port" 2>/dev/null; then
    echo "$port ouvert"
  fi
done

while IFS= read -r ligne; do
  echo "→ $ligne"
done < liste.txt`,
      legende: '`/dev/tcp` est une fonction de Bash, pas un vrai fichier',
    },
    '`if` ne teste pas une condition mais un **code de retour** : 0 veut dire réussi, tout le reste est un échec. `$?` contient celui de la dernière commande.',
    { titre: 'Capturer une sortie, écrire une fonction' },
    {
      code: `comptes=$(awk -F: '$3 >= 1000 && $3 < 65534 {print $1}' /etc/passwd)

titre() { printf '\\n== %s ==\\n' "$1"; }

titre "Comptes humains"
echo "$comptes"
titre "Fichiers SUID"
find / -perm -4000 -type f 2>/dev/null || true`,
    },
    "Le `|| true` final est voulu : `find` renvoie une erreur dès qu'un dossier lui est interdit, et `set -e` arrêterait le script.",
  ],
  astuces: [
    'Passe chaque script dans ShellCheck : il trouve les guillemets oubliés et explique pourquoi.',
    "`bash -x script.sh` affiche chaque commande avant de l'exécuter. Idéal pour comprendre un blocage.",
    'Ne mets jamais une saisie extérieure dans `eval` : ce serait une injection de commandes.',
    'Pour parcourir des fichiers, écris `for f in *.txt`, jamais `for f in $(ls)`.',
  ],
  liens: [
    { lien: 'thmBash', quoi: 'Bash Scripting', competences: ['SCR-1'] },
    { lien: 'shellcheck', quoi: 'Vérifier tes scripts en ligne', competences: ['SCR-1'] },
    { lien: 'bash', quoi: 'Le manuel de référence', competences: ['SCR-1'] },
  ],
  quiz: [
    q(
      'Que contient `$?` ?',
      'Le code de retour de la dernière commande',
      [
        'Le nombre d’arguments du script',
        'Le PID du script',
        'La dernière ligne affichée par la commande précédente',
      ],
      "0 veut dire réussi. Le nombre d'arguments est `$#`, le PID du script `$$`.",
    ),
    q(
      'Quel code de retour signifie « tout va bien » ?',
      '0',
      ['1', '200', '-1'],
      "C'est l'inverse de beaucoup de langages, où 0 veut dire faux. 200 est un code HTTP.",
    ),
    q(
      '`f="mes notes.txt"`. Que fait `rm $f` ?',
      "Il essaie d'effacer `mes` et `notes.txt`",
      [
        'Il efface `mes notes.txt`',
        'Il refuse, à cause de l’espace',
        'Il efface tous les fichiers `.txt` du dossier',
      ],
      'Sans guillemets, Bash découpe sur l\'espace. Il fallait écrire `rm -- "$f"`.',
    ),
    q(
      'À quoi sert `set -u` ?',
      'À signaler une variable non définie',
      ['À lancer le script en root', 'À afficher chaque commande', 'À ignorer les erreurs'],
      "Une faute de frappe dans un nom devient une erreur, au lieu d'une chaîne vide. Pour afficher les commandes, c'est `-x`.",
    ),
    q(
      "Qu'affiche `echo '$HOME'` ?",
      '`$HOME`, tel quel',
      ['Le chemin de ton dossier', 'Une ligne vide', 'Une erreur de syntaxe'],
      'Les guillemets simples empêchent tout remplacement. Avec des doubles, on aurait le chemin.',
    ),
    q(
      'Avec `set -o pipefail`, que vaut le retour de `false | true` ?',
      'Un échec',
      ['Une réussite', 'Rien, le pipe est annulé', 'Cela dépend de l’ordre d’arrivée'],
      "Sans cette option, seul le retour de la dernière commande compte, et l'échec passerait inaperçu.",
    ),
    q(
      'Comment récupérer la sortie d’une commande dans une variable ?',
      '`x=$(commande)`',
      ['`x=commande`', '`x = $(commande)`', '`x=${commande}`'],
      "Pas d'espace autour du signe égal. `${...}` lit une variable, il n'exécute rien.",
    ),
    q(
      'Pourquoi écrire un message d’erreur avec `>&2` ?',
      'Pour ne pas le mélanger aux résultats',
      ["Pour l'afficher en rouge", "Pour l'écrire deux fois", 'Pour arrêter le script'],
      "Si quelqu'un redirige la sortie vers un fichier, l'erreur reste visible à l'écran.",
    ),
    q(
      'Comment voir chaque commande exécutée par un script ?',
      '`bash -x script.sh`',
      ['`bash -v2 script.sh`', '`cat script.sh | bash`', '`bash --help script.sh`'],
      '`-x` affiche chaque commande une fois ses variables remplacées.',
    ),
    q(
      'Un script fait `eval "ping $1"`. Que risque-t-on ?',
      "Une injection de commandes par l'argument",
      [
        "Un ping qui ne s'arrête jamais",
        'Rien, car `$1` est bien entre guillemets doubles',
        'Une perte des variables du script',
      ],
      'Avec `; rm -rf ~` comme argument, `eval` exécute les deux commandes. `ping -- "$1"` suffit, sans eval.',
    ),
    q(
      'Quelle est la bonne façon de lire un fichier ligne par ligne ?',
      '`while IFS= read -r l; do … done < f`',
      ['`for l in $(cat f); do … done`', '`for l in f; do … done`', '`cat f; do … done`'],
      '`for` avec `$(cat)` découpe sur chaque espace. `IFS=` garde les espaces du début, `-r` les antislashs.',
    ),
  ],
}

export const SCR_2: Module = {
  code: 'SCR-2',
  promesse: 'Parler TCP et HTTP depuis Python, sans outil tout fait.',
  lecon: [
    "Un outil comme Nmap ou curl fait beaucoup en silence. Écrire toi-même un petit client t'oblige à comprendre chaque étape, et te servira le jour où aucun outil ne convient. Vise uniquement ton labo.",
    { titre: 'Un client TCP' },
    {
      code: `import socket

with socket.create_connection(("192.168.56.10", 22), timeout=3) as s:
    banniere = s.recv(1024)
    print(banniere.decode(errors="replace").strip())`,
      legende: "Lit la bannière d'un serveur SSH du labo",
    },
    {
      liste: [
        "`with` ferme la connexion, même en cas d'erreur.",
        "`timeout` évite d'attendre pour rien. Ne l'oublie jamais.",
        'Le réseau transporte des **octets** (`bytes`), pas du texte : `.encode()` pour envoyer, `.decode()` pour lire.',
      ],
    },
    { titre: 'Le piège de recv' },
    "TCP est un flux, sans notion de message. `recv(1024)` renvoie **au plus** 1024 octets, et parfois bien moins. Pour tout lire, on boucle jusqu'à recevoir une réponse vide, qui veut dire « connexion fermée ».",
    {
      code: `import socket

requete = (
    "GET / HTTP/1.1\\r\\n"
    "Host: 192.168.56.10\\r\\n"
    "Connection: close\\r\\n"
    "\\r\\n"
)
with socket.create_connection(("192.168.56.10", 80), timeout=3) as s:
    s.sendall(requete.encode())
    morceaux = []
    while morceau := s.recv(4096):
        morceaux.append(morceau)
print(b"".join(morceaux).decode(errors="replace")[:500])`,
      legende:
        'HTTP à la main : chaque ligne finit par \\r\\n, et une ligne vide termine les en-têtes',
    },
    "Utilise `sendall`, pas `send` : `send` peut n'envoyer qu'une partie des données.",
    { titre: 'Un vrai client HTTP' },
    {
      code: `from urllib.error import HTTPError
from urllib.request import Request, urlopen

req = Request("http://192.168.56.10/", headers={"User-Agent": "labo"})
try:
    with urlopen(req, timeout=5) as r:
        print(r.status, r.headers.get("Server"))
except HTTPError as e:
    print("Refusé :", e.code)`,
    },
    "`urlopen` lève une exception `HTTPError` pour un code 4xx ou 5xx. Un 404 est pourtant une information utile : attrape-la. La bibliothèque `requests`, plus confortable, s'installe à part.",
    { titre: 'Tester un port' },
    {
      code: `def ouvert(hote: str, port: int) -> bool:
    try:
        with socket.create_connection((hote, port), timeout=1):
            return True
    except OSError:
        return False`,
      legende: 'La base de ton projet 1',
    },
    "Avant d'aller plus loin dans ce projet, ajoute la **liste des cibles autorisées** : l'outil doit refuser tout le reste.",
  ],
  astuces: [
    '`except OSError` attrape à la fois le refus, le délai dépassé et le nom introuvable.',
    "N'écris jamais `except:` tout court : il avale même Ctrl+C et cache tes erreurs.",
    'Lance `python3 -m http.server 8000` dans un dossier vide : tu as une cible locale en une seconde.',
    'Travaille dans un environnement virtuel : `python3 -m venv .venv`, puis `source .venv/bin/activate`.',
  ],
  liens: [
    { lien: 'guideSocket', quoi: 'Le guide des sockets de Python', competences: ['SCR-2'] },
    { lien: 'socket', quoi: 'La référence du module socket', competences: ['SCR-2'] },
    { lien: 'urllib', quoi: 'La référence de urllib.request', competences: ['SCR-2', 'WEB-1'] },
  ],
  quiz: [
    q(
      'Que renvoie `s.recv(1024)` ?',
      'Au plus 1024 octets',
      ['Exactement 1024 octets', 'Exactement un message', 'Au moins 1024 octets'],
      "TCP est un flux. On peut recevoir un morceau seulement, d'où la boucle.",
    ),
    q(
      'Que veut dire une réponse vide, `b""`, à `recv` ?',
      "L'autre côté a fermé la connexion",
      [
        "Il n'y a rien pour l'instant",
        'Le délai est dépassé',
        'Le message contenait une ligne vide',
      ],
      "S'il n'y avait rien pour l'instant, `recv` attendrait. Un délai dépassé lève une exception.",
    ),
    q(
      'Pourquoi `s.send("GET /")` échoue-t-il ?',
      'Il faut des octets, pas une chaîne',
      [
        'Il faut préciser le port',
        "`send` n'existe que pour UDP",
        'Il manque les guillemets simples',
      ],
      'Il faut encoder : `"GET /".encode()`, ou écrire directement `b"GET /"`.',
    ),
    q(
      'Comment finissent les en-têtes d’une requête HTTP/1.1 ?',
      'Par une ligne vide, `\\r\\n\\r\\n`',
      ['Par le mot `END`', 'Par un octet nul', 'Par la fermeture de la connexion'],
      'Sans cette ligne vide, le serveur attend la suite, et ton programme attend sa réponse.',
    ),
    q(
      'Pourquoi préférer `sendall` à `send` ?',
      "`send` peut n'envoyer qu'une partie",
      [
        '`sendall` chiffre les données',
        '`sendall` vise toutes les machines',
        '`send` est réservé à UDP',
      ],
      "`send` renvoie le nombre d'octets partis. `sendall` insiste jusqu'au bout.",
    ),
    q(
      'Que fait `urlopen` quand le serveur répond 404 ?',
      'Il lève une exception `HTTPError`',
      ['Il renvoie `None`', 'Il renvoie une page vide', 'Il réessaie trois fois, puis abandonne'],
      "Le code reste lisible dans l'exception, avec `e.code`.",
    ),
    q(
      'À quoi sert `timeout` dans un scanner ?',
      'À ne pas rester bloqué sur un port filtré',
      [
        'À scanner plus discrètement',
        'À limiter la durée totale du programme à une minute',
        'À fermer les ports trouvés',
      ],
      'Un port filtré ne répond pas du tout. Sans délai, chaque essai pourrait durer des minutes.',
    ),
    q(
      'Pourquoi éviter `except:` sans rien préciser ?',
      'Il cache aussi les erreurs inattendues',
      ['Il est plus lent', "Il n'attrape pas les erreurs réseau", 'Il est refusé par Python 3'],
      "Il attrape même Ctrl+C. Vise l'erreur attendue, comme `OSError`.",
    ),
    q(
      'Que garantit `with socket.create_connection(…) as s:` ?',
      'La connexion sera fermée à la sortie du bloc',
      [
        'La connexion sera chiffrée',
        'La connexion ne peut pas échouer',
        'La connexion sera réutilisée par le prochain appel',
      ],
      'Même si une erreur survient au milieu du bloc.',
    ),
    q(
      'Quelle protection ton outil de reconnaissance doit-il avoir avant tout ?',
      "Refuser les cibles hors d'une liste autorisée",
      [
        'Masquer son adresse IP',
        'Effacer ses journaux',
        'Changer de port et attendre entre chaque essai',
      ],
      "C'est la condition de ton projet 1. Une faute de frappe dans une adresse ne doit pas te mettre hors la loi.",
    ),
  ],
}
