/** Chaque adresse est contrôlée par `pnpm liens`. Le nom complète « Ouvrir … » sur les boutons. */
export const LIENS = {
  // Plateformes
  tryhackme: { nom: 'TryHackMe', url: 'https://tryhackme.com/' },
  jrPentester: {
    nom: 'TryHackMe',
    url: 'https://tryhackme.com/path/outline/jrpenetrationtester',
  },
  htb: { nom: 'Hack The Box', url: 'https://www.hackthebox.com/' },
  htbAcademy: { nom: 'HTB Academy', url: 'https://academy.hackthebox.com/' },
  rootMe: { nom: 'Root-Me', url: 'https://www.root-me.org/' },
  bandit: { nom: 'OverTheWire', url: 'https://overthewire.org/wargames/bandit/' },
  ctftime: { nom: 'CTFtime', url: 'https://ctftime.org/' },

  // Rooms retrouvées dans l'index d'un moteur de recherche le 23 décembre 2026 : TryHackMe refuse les robots.
  thmLinux1: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/linuxfundamentalspart1' },
  thmLinux2: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/linuxfundamentalspart2' },
  thmLinux3: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/linuxfundamentalspart3' },
  thmWindows2: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/windowsfundamentals2x0x' },
  thmPowershell: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/windowspowershell' },
  thmConcepts: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/networkingconcepts' },
  thmPaquets: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/packetsframes' },
  thmReseaux: { nom: 'TryHackMe', url: 'https://tryhackme.com/module/network-fundamentals' },
  thmWireshark: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/wiresharkthebasics' },
  thmBash: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/bashscripting' },
  thmCrypto: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/cryptographybasics' },
  thmHachage: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/hashingbasics' },
  thmClePublique: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/publickeycrypto' },
  thmPentest: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/pentestingfundamentals' },
  thmRapport: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/writingpentestreports' },

  // Idem, le 26 décembre 2026.
  thmHttp: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/httpindetail' },
  thmBurp: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/burpsuitebasics' },
  thmRepeater: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/burpsuiterepeater' },
  thmAcces: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/owaspbrokenaccesscontrol' },
  thmMitre: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/mitre' },

  // Idem, le 28 décembre 2026.
  thmPassif: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/passiverecon' },
  thmReseauSecurite: { nom: 'TryHackMe', url: 'https://tryhackme.com/module/network-security' },
  thmAd: { nom: 'TryHackMe', url: 'https://tryhackme.com/room/winadbasics' },

  // Leçons
  manChmod: { nom: 'le manuel', url: 'https://man7.org/linux/man-pages/man1/chmod.1.html' },
  journalctl: { nom: 'le manuel', url: 'https://man7.org/linux/man-pages/man1/journalctl.1.html' },
  rfcPrivees: { nom: 'la RFC 1918', url: 'https://www.rfc-editor.org/rfc/rfc1918' },
  captures: { nom: 'le wiki Wireshark', url: 'https://wiki.wireshark.org/SampleCaptures' },
  shellcheck: { nom: 'ShellCheck', url: 'https://www.shellcheck.net/' },
  guideSocket: { nom: 'la doc Python', url: 'https://docs.python.org/fr/3/howto/sockets.html' },
  owaspMotsDePasse: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
  },
  owaspTls: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html',
  },
  owaspSessions: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
  },
  owaspAcces: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html',
  },
  owaspEntetes: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html',
  },
  owaspRest: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html',
  },
  owaspMenaces: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html',
  },
  owaspErreurs: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html',
  },
  owaspJournaux: {
    nom: "l'OWASP",
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html',
  },
  top10Chaine: {
    nom: "l'OWASP Top 10",
    url: 'https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/',
  },
  npmAudit: { nom: 'la doc npm', url: 'https://docs.npmjs.com/cli/commands/npm-audit/' },
  openapi: { nom: 'le guide OpenAPI', url: 'https://learn.openapis.org/' },
  wstgStable: { nom: 'le WSTG 4.2', url: 'https://wstg.owasp.org/v4.2/' },
  rapportsPublics: {
    nom: 'le dépôt GitHub',
    url: 'https://github.com/juliocesarfort/public-pentesting-reports',
  },
  navigateurAttack: {
    nom: 'ATT&CK Navigator',
    url: 'https://mitre-attack.github.io/attack-navigator/',
  },
  mdnCookies: {
    nom: 'MDN',
    url: 'https://developer.mozilla.org/fr/docs/Web/HTTP/Guides/Cookies',
  },
  top10Reglages: {
    nom: "l'OWASP Top 10",
    url: 'https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/',
  },
  alertesCertfr: { nom: 'le CERT-FR', url: 'https://cert.cyber.gouv.fr/alerte/' },
  guideCvss: { nom: 'le guide CVSS', url: 'https://www.first.org/cvss/v4.0/user-guide' },

  // Fondamentaux
  linuxJourney: { nom: 'Linux Journey', url: 'https://labex.io/linuxjourney' },
  netacad: { nom: 'Cisco Networking Academy', url: 'https://www.netacad.com/' },
  kali: { nom: 'la doc Kali', url: 'https://www.kali.org/docs/virtualization/' },
  bash: { nom: 'le manuel Bash', url: 'https://www.gnu.org/software/bash/manual/bash.html' },
  sousReseaux: { nom: 'les exercices', url: 'https://subnettingpractice.com/' },
  wireshark: {
    nom: 'le guide Wireshark',
    url: 'https://www.wireshark.org/docs/wsug_html_chunked/',
  },
  socket: { nom: 'la doc Python', url: 'https://docs.python.org/fr/3/library/socket.html' },
  urllib: { nom: 'la doc Python', url: 'https://docs.python.org/fr/3/library/urllib.request.html' },
  reglagesTls: { nom: 'le générateur Mozilla', url: 'https://ssl-config.mozilla.org/' },
  powershell: {
    nom: 'PowerShell 101',
    url: 'https://learn.microsoft.com/fr-fr/powershell/scripting/learn/ps101/00-introduction',
  },

  // Web
  mdnHttp: { nom: 'MDN', url: 'https://developer.mozilla.org/fr/docs/Web/HTTP' },
  burp: {
    nom: 'le guide Burp',
    url: 'https://portswigger.net/burp/documentation/desktop/getting-started',
  },
  psTous: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/all-labs' },
  psMystere: {
    nom: 'PortSwigger',
    url: 'https://portswigger.net/web-security/mystery-lab-challenge',
  },
  psAcces: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/access-control' },
  psCors: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/cors' },
  psFuites: {
    nom: 'PortSwigger',
    url: 'https://portswigger.net/web-security/information-disclosure',
  },
  psSql: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/sql-injection' },
  psCommandes: {
    nom: 'PortSwigger',
    url: 'https://portswigger.net/web-security/os-command-injection',
  },
  psXss: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/cross-site-scripting' },
  psCsrf: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/csrf' },
  psAuth: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/authentication' },
  psJwt: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/jwt' },
  psSsrf: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/ssrf' },
  psFichiers: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/file-upload' },
  psRepertoires: {
    nom: 'PortSwigger',
    url: 'https://portswigger.net/web-security/file-path-traversal',
  },
  psApi: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/api-testing' },
  psLogique: { nom: 'PortSwigger', url: 'https://portswigger.net/web-security/logic-flaws' },
  juiceShop: { nom: 'Juice Shop', url: 'https://owasp.org/projects/juice-shop' },
  wstg: { nom: 'le WSTG', url: 'https://owasp.org/projects/web-security-testing-guide' },
  top10: { nom: "l'OWASP Top 10", url: 'https://top10.owasp.org/2025/' },
  top10Api: {
    nom: "l'OWASP API Top 10",
    url: 'https://api-security.owasp.org/editions/2023/en/0x11-t10/',
  },
  menaces: { nom: 'le guide OWASP', url: 'https://community.owasp.org/Threat_Modeling' },
  osv: { nom: 'OSV-Scanner', url: 'https://google.github.io/osv-scanner/' },

  // Réseau et systèmes
  nmap: { nom: 'le guide Nmap', url: 'https://nmap.org/man/fr/' },
  nmapEtats: {
    nom: 'le guide Nmap',
    url: 'https://nmap.org/book/man-port-scanning-basics.html',
  },
  crtsh: { nom: 'crt.sh', url: 'https://crt.sh/' },
  metasploit: { nom: 'la doc Metasploit', url: 'https://docs.metasploit.com/' },
  netexec: { nom: 'NetExec', url: 'https://github.com/Pennyw0rth/NetExec' },
  peass: { nom: 'PEASS-ng', url: 'https://github.com/peass-ng/PEASS-ng' },
  seclists: { nom: 'SecLists', url: 'https://github.com/danielmiessler/SecLists' },
  attackReseau: { nom: 'MITRE ATT&CK', url: 'https://attack.mitre.org/techniques/T1021/' },
  hashcat: { nom: 'le wiki Hashcat', url: 'https://hashcat.net/wiki/' },
  gtfobins: { nom: 'GTFOBins', url: 'https://gtfobins.org/' },
  lolbas: { nom: 'LOLBAS', url: 'https://lolbas-project.github.io/' },
  ssh: { nom: 'le manuel SSH', url: 'https://man.openbsd.org/ssh' },
  nvd: { nom: 'la base NVD', url: 'https://nvd.nist.gov/' },
  kev: {
    nom: 'le catalogue CISA',
    url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
  },

  // Active Directory
  adds: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview',
  },
  evaluation: {
    nom: 'le centre Microsoft',
    url: 'https://www.microsoft.com/fr-fr/evalcenter/',
  },
  kerberos: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/fr-fr/windows-server/security/kerberos/kerberos-authentication-overview',
  },
  evenements: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor',
  },
  installerAd: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/deploy/install-active-directory-domain-services--level-100-',
  },
  rc4: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/fr-fr/windows-server/security/kerberos/detect-remediate-rc4-kerberos',
  },
  evenement4769: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4769',
  },
  laps: {
    nom: 'Microsoft Learn',
    url: 'https://learn.microsoft.com/fr-fr/windows-server/identity/laps/laps-overview',
  },
  anssiAd: {
    nom: "l'ANSSI",
    url: 'https://cyber.gouv.fr/publications/recommandations-pour-ladministration-securisee-des-si-reposant-sur-ad',
  },
  kerberoasting: {
    nom: 'MITRE ATT&CK',
    url: 'https://attack.mitre.org/techniques/T1558/003/',
  },
  bloodhound: { nom: 'la doc BloodHound', url: 'https://bloodhound.specterops.io/home' },
  goad: { nom: 'GOAD', url: 'https://github.com/Orange-Cyberdefense/GOAD' },

  // Rapport, défense, veille
  cvss: { nom: 'le calculateur CVSS', url: 'https://www.first.org/cvss/calculator/4.0' },
  attack: { nom: 'MITRE ATT&CK', url: 'https://attack.mitre.org/' },
  certfr: { nom: 'le CERT-FR', url: 'https://cert.cyber.gouv.fr/' },
  cisa: { nom: 'la CISA', url: 'https://www.cisa.gov/news-events/cybersecurity-advisories' },
  psRecherche: { nom: 'PortSwigger Research', url: 'https://portswigger.net/research' },
} as const satisfies Record<string, { nom: string; url: string }>

export type CleLien = keyof typeof LIENS

const nomParHote = new Map(Object.values(LIENS).map(({ nom, url }) => [new URL(url).host, nom]))
const nomParUrl = new Map<string, string>(Object.values(LIENS).map(({ nom, url }) => [url, nom]))

/** Le nom connu d'un site, sinon son domaine. */
export function nomDuLien(url: string): string {
  const { host } = new URL(url)
  return nomParUrl.get(url) ?? nomParHote.get(host) ?? host.replace(/^www\./, '')
}
