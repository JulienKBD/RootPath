import { BRANCHES, competence } from '@/contenu/competences'

type Props = Omit<React.ComponentProps<'select'>, 'defaultValue' | 'children'> & {
  depart: string | null | undefined
}

/** Toutes les compétences, rangées comme dans le parcours. */
export function ChoixCompetence({ depart, ...attributs }: Props) {
  return (
    <select {...attributs} name="competence" className="champ" defaultValue={depart ?? ''}>
      <option value="">Aucune</option>
      {BRANCHES.map(({ id, nom, codes }) => (
        <optgroup key={id} label={nom}>
          {codes.map((code) => (
            <option key={code} value={code}>
              {code}, {competence(code)!.titre}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
