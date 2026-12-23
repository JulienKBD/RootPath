import type { Bloc } from '@/contenu/modules/modele'
import { decouper } from '@/regles/lecon'
import { insecables } from '@/regles/textes'
import { Copier } from './copier'

/** Un texte de leçon, avec son `code` et son **gras**. */
export function Texte({ children }: { children: string }) {
  return decouper(children).map(({ genre, texte }, rang) => {
    if (genre === 'code')
      return (
        <code
          key={rang}
          className="rounded-md bg-creux px-1.5 py-0.5 font-mono text-[0.875em] wrap-anywhere text-texte"
        >
          {texte}
        </code>
      )
    if (genre === 'gras')
      return (
        <strong key={rang} className="font-semibold text-texte">
          {insecables(texte)}
        </strong>
      )
    return insecables(texte)
  })
}

function Code({ code, legende }: { code: string; legende?: string }) {
  return (
    <figure className="my-6">
      <div className="relative rounded-xl border border-trait bg-fond">
        <Copier texte={code} />
        {/* Défile au clavier aussi, quand une ligne dépasse. */}
        <pre
          tabIndex={0}
          className="overflow-x-auto rounded-xl p-4 pr-14 font-mono text-[0.8125rem] leading-relaxed text-texte"
        >
          <code>{code}</code>
        </pre>
      </div>
      {legende && (
        <figcaption className="mt-2 text-sm text-doux">
          <Texte>{legende}</Texte>
        </figcaption>
      )}
    </figure>
  )
}

export function Lecon({ blocs }: { blocs: Bloc[] }) {
  return blocs.map((bloc, rang) => {
    if (typeof bloc === 'string')
      return (
        <p key={rang} className="my-4">
          <Texte>{bloc}</Texte>
        </p>
      )
    if ('titre' in bloc)
      return (
        <h2
          key={rang}
          className="mt-10 mb-3 text-xl leading-tight font-semibold tracking-[-0.01em]"
        >
          <Texte>{bloc.titre}</Texte>
        </h2>
      )
    if ('code' in bloc) return <Code key={rang} {...bloc} />
    if ('liste' in bloc)
      return (
        <ul key={rang} className="my-4 grid list-disc gap-2 pl-5 marker:text-trait-fort">
          {bloc.liste.map((element) => (
            <li key={element} className="pl-1">
              <Texte>{element}</Texte>
            </li>
          ))}
        </ul>
      )
    return (
      <div
        key={rang}
        tabIndex={0}
        role="region"
        aria-label="Tableau"
        className="my-6 overflow-x-auto rounded-xl border border-trait"
      >
        <table className="w-full text-left text-[0.9375rem]">
          <thead>
            <tr className="bg-creux">
              {bloc.tableau.entete.map((titre, colonne) => (
                <th key={colonne} scope="col" className="px-4 py-2.5 font-medium">
                  <Texte>{titre}</Texte>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bloc.tableau.lignes.map((ligne, numero) => (
              <tr key={numero} className="border-t border-trait align-top">
                {ligne.map((cellule, colonne) => (
                  <td key={colonne} className="min-w-28 px-4 py-2.5">
                    <Texte>{cellule}</Texte>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  })
}
