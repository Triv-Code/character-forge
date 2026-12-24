import type { CheckBonus } from '@character-forge/rules'
import { formatModifier } from '../format'

/** One row: a saving throw or a skill, ready to display. */
export type Check = CheckBonus & {
  id: string
  /** 'Strength', or 'Stealth (Dex)' for a skill. */
  label: string
}

type CheckListProps = {
  title: string
  checks: Check[]
}

export function CheckList({ title, checks }: CheckListProps) {
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {checks.map((check) => {
          const name = check.label
          const modifier = formatModifier(check.modifier)
          return (
            <li key={check.id}>
              {check.proficient && (
                <span role="img" aria-label="Proficient">
                  ●
                </span>
              )}
              {name}: {modifier}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
