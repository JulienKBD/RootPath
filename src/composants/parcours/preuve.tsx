import { Icone } from '../icones'

const estUneAdresse = (texte: string) => /^https?:\/\/\S+$/i.test(texte)

/** Une preuve est un lien ou un simple texte. Seul http(s) devient cliquable. */
export function Preuve({ texte }: { texte: string }) {
  if (!estUneAdresse(texte)) return <span className="font-mono text-sm">{texte}</span>
  return (
    <a href={texte} target="_blank" rel="noopener noreferrer" className="lien">
      {texte.replace(/^https?:\/\/(www\.)?/, '')}
      <Icone nom="sortie" width="14" height="14" className="ml-1 inline" />
      <span className="sr-only">(nouvel onglet)</span>
    </a>
  )
}
