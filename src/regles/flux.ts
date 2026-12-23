import { createHash } from 'node:crypto'
import type { GenreArticle, Source, SourceId } from '@/contenu/flux'
import { ajouterJours, jourDePublication, jourEcrit, type Jour } from './dates'

/**
 * Lit un flux RSS. C'est un contenu étranger : rien n'est interprété au-delà de quatre champs, tout ressort en
 * texte simple, et chaque recherche avance sans jamais revenir en arrière, pour qu'un flux piégé ne bloque pas
 * le serveur.
 */
export type ArticleLu = {
  lien: string
  source: SourceId
  genre: GenreArticle
  titre: string
  resume: string
  publieLe: Jour
  /** Jour de la dernière mise à jour annoncée par la source. */
  majLe: Jour | null
  /** Change quand le texte change : c'est ainsi qu'on repère une mise à jour. */
  marque: string
}

export const JOURS_GARDES = 30
const ARTICLES_MAX = 60
const TITRE_MAX = 200
const RESUME_MAX = 240
/** Un article entier peut faire un million de caractères : le début suffit. */
const TEXTE_LU = 60_000

const echapper = (texte: string) =>
  texte.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** Remplace les blocs CDATA par le même texte, échappé : il n'y a plus qu'une seule écriture à lire. */
function sansCdata(xml: string): string {
  const morceaux: string[] = []
  let position = 0
  for (;;) {
    const debut = xml.indexOf('<![CDATA[', position)
    const fin = debut === -1 ? -1 : xml.indexOf(']]>', debut)
    if (fin === -1) break
    morceaux.push(xml.slice(position, debut), echapper(xml.slice(debut + 9, fin)))
    position = fin + 3
  }
  return morceaux.join('') + xml.slice(position)
}

/** Contenu de la première balise de ce nom, sans confondre <title> et <title-long>. */
function balise(bloc: string, nom: string): string {
  let position = 0
  for (;;) {
    const debut = bloc.indexOf(`<${nom}`, position)
    if (debut === -1) return ''
    position = debut + nom.length + 1
    if (!/[\s>/]/.test(bloc.charAt(position))) continue
    const ouverte = bloc.indexOf('>', position)
    if (ouverte === -1 || bloc.charAt(ouverte - 1) === '/') return ''
    const fermee = bloc.indexOf(`</${nom}>`, ouverte)
    return fermee === -1 ? '' : bloc.slice(ouverte + 1, fermee)
  }
}

function decouperArticles(xml: string): string[] {
  const articles: string[] = []
  let position = 0
  while (articles.length < ARTICLES_MAX * 4) {
    const debut = xml.indexOf('<item', position)
    const fin = debut === -1 ? -1 : xml.indexOf('</item>', debut)
    if (fin === -1) break
    articles.push(xml.slice(debut, fin))
    position = fin + 7
  }
  return articles
}

const ENTITES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  laquo: '«',
  raquo: '»',
  ndash: '–',
  mdash: '—',
  hellip: '…',
}

/** Une entité inconnue reste telle quelle : on n'en charge jamais depuis le flux. */
const decoder = (texte: string): string =>
  texte.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]{2,6});/gi, (entiere, nom: string) => {
    if (!nom.startsWith('#')) return ENTITES[nom.toLowerCase()] ?? entiere
    const code = /^#x/i.test(nom) ? parseInt(nom.slice(2), 16) : parseInt(nom.slice(1), 10)
    return code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : ''
  })

const BLOCS = new Set('p div li ul ol br hr tr td th table h1 h2 h3 h4 h5 h6 section'.split(' '))

/** Le texte d'un fragment HTML, sans ses balises ni le contenu de ses scripts. */
function sansBalises(html: string): string {
  const minuscules = html.toLowerCase()
  const morceaux: string[] = []
  let position = 0
  for (;;) {
    const ouvre = html.indexOf('<', position)
    if (ouvre === -1) break
    morceaux.push(html.slice(position, ouvre))
    const nom = /^<\/?([a-z][a-z0-9]*)/.exec(minuscules.slice(ouvre, ouvre + 16))?.[1]
    if (!nom && !minuscules.startsWith('<!--', ouvre)) {
      morceaux.push('<')
      position = ouvre + 1
      continue
    }
    const ferme = nom ? html.indexOf('>', ouvre) : html.indexOf('-->', ouvre)
    if (ferme === -1) return morceaux.join('')
    position = ferme + (nom ? 1 : 3)
    if (nom && BLOCS.has(nom)) morceaux.push(' ')
    if ((nom === 'script' || nom === 'style') && html.charAt(ouvre + 1) !== '/') {
      position = minuscules.indexOf(`</${nom}`, position)
      if (position === -1) return morceaux.join('')
    }
  }
  return morceaux.join('') + html.slice(position)
}

/** Retire les caractères invisibles et ceux qui changent le sens de lecture, puis resserre les espaces. */
const nettoyer = (texte: string): string =>
  texte
    .replace(/[\t\n\r]/g, ' ')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()

/** Le CERT-FR laisse passer un peu de Markdown dans ses résumés. */
const sansMarkdown = (texte: string): string =>
  texte
    .replaceAll('**', '')
    .replace(/\\([[\]*_`])/g, '$1')
    .replace(/(^|[\s(])\*(\S[^*]{0,80})\*/g, '$1$2')

function couper(texte: string, maximum: number): string {
  if (texte.length <= maximum) return texte
  const debut = texte.slice(0, maximum - 1)
  const espace = debut.lastIndexOf(' ')
  return `${debut.slice(0, espace > maximum / 2 ? espace : undefined).replace(/[\s,;:.]+$/, '')}…`
}

/** Les sources coupent leurs résumés au milieu d'une phrase, sans le dire. */
function resumer(texte: string): string {
  const net = texte.replace(/\s*(\.{3}|…)$/, '…')
  if (net === '') return ''
  if (net.length > RESUME_MAX) return couper(net, RESUME_MAX)
  return /[.…!?»)]$/.test(net) ? net : `${net}…`
}

/** Les annonces de la CISA ont toutes le même titre : ce qui compte, c'est la liste des failles. */
function listerFailles(html: string): string {
  const failles = html
    .split(/<li[\s>]/i)
    .slice(1)
    .map((bloc) => nettoyer(decoder(sansBalises(`<li ${bloc.split(/<\/li/i)[0]}`))))
    .filter((texte) => /^CVE-\d{4}-\d+/.test(texte))
    .map((texte) => couper(texte.replace(/\.$/, ''), 120))
  if (failles.length === 0) return ''
  const reste = failles.length - 3
  return `${[
    ...failles.slice(0, 3),
    ...(reste > 0 ? [`et ${reste} ${reste > 1 ? 'autres' : 'autre'}`] : []),
  ].join(' ; ')}.`
}

const MISE_A_JOUR = /^\[?mise à jour du (\d{1,2})(?:er)? (\p{L}+) (\d{4})\]?\s*/iu

/** Une adresse en https, sur un site de la source, sans identifiant caché. Sinon null. */
function adresseSure(texte: string, hotes: readonly string[]): URL | null {
  if (!URL.canParse(texte)) return null
  const url = new URL(texte)
  const sure =
    url.protocol === 'https:' && !url.username && !url.password && hotes.includes(url.host)
  return sure ? url : null
}

function lireArticle(source: Source, bloc: string, le: Jour): ArticleLu | null {
  const url = adresseSure(decoder(balise(bloc, 'link')).trim(), source.hotes)
  // Deux lectures : la première pour le XML, la seconde pour le HTML qu'il transporte.
  const titreBrut = nettoyer(decoder(decoder(balise(bloc, 'title').slice(0, 2_000))))
  if (!url || !titreBrut) return null
  const genre = source.classer(url.pathname, titreBrut)
  if (!genre) return null

  const html = decoder(balise(bloc, 'description').slice(0, TEXTE_LU))
  const texte = sansMarkdown(nettoyer(decoder(sansBalises(html))))
  const annonce = MISE_A_JOUR.exec(texte)
  const min = (jour: Jour | null) => (jour && jour > le ? le : jour)
  const publieLe = min(jourDePublication(nettoyer(balise(bloc, 'pubDate')))) ?? le
  const majLe = annonce && min(jourEcrit(Number(annonce[1]), annonce[2]!, Number(annonce[3])))
  const corps = annonce ? texte.slice(annonce[0].length) : texte

  return {
    lien: url.origin + url.pathname + url.search,
    source: source.id,
    genre,
    titre: couper(
      titreBrut.replace(/^\[M[àa]J\]\s*/i, '').replace(/\s*\(\d{1,2}(?:er)? \p{L}+ \d{4}\)$/u, ''),
      TITRE_MAX,
    ),
    resume: (genre === 'exploitee' && listerFailles(html)) || resumer(corps),
    publieLe,
    majLe,
    marque: createHash('sha256').update(`${titreBrut}\n${texte}`).digest('base64url').slice(0, 22),
  }
}

/** Les articles des 30 derniers jours. Lève une erreur si la réponse n'est pas un flux. */
export function lireFlux(source: Source, xml: string, le: Jour): ArticleLu[] {
  if (!/<rss[\s>]/.test(xml.slice(0, 5_000))) throw new Error("La réponse n'est pas un flux RSS.")
  const limite = ajouterJours(le, -JOURS_GARDES)
  return decouperArticles(sansCdata(xml))
    .map((bloc) => lireArticle(source, bloc, le))
    .filter((article): article is ArticleLu => article !== null)
    .filter(({ publieLe, majLe }) => (majLe ?? publieLe) >= limite || publieLe >= limite)
    .slice(0, ARTICLES_MAX)
}
