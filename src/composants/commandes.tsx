import { Copier } from './copier'

/** Un bout de code dans une phrase. En bloc : « sudo -l » passe à la ligne en entier, au lieu de se couper au tiret. */
export function Commande({ children }: { children: string }) {
  return (
    <code className="-my-0.5 inline-block max-w-full rounded-md bg-creux px-1.5 py-0.5 font-mono text-[0.875em] leading-snug wrap-anywhere text-texte">
      {children}
    </code>
  )
}

/** Un bloc de commandes, avec son bouton pour le copier. */
export function Commandes({ code }: { code: string }) {
  return (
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
  )
}
