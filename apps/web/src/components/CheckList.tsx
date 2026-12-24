import type { CheckBonus } from '@character-forge/rules'

import { formatModifier } from '../format'
import styles from './CheckList.module.css'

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
    <section className={styles.box}>
      <h3>{title}</h3>
      <ul className={styles.list}>
        {checks.map((check) => {
          const name = check.label
          const modifier = formatModifier(check.modifier)
          const rowClass = check.proficient ? styles.proficient : styles.check

          return (
            <li key={check.id} className={rowClass}>
              {check.proficient && (
                <span className={styles.marker} role="img" aria-label="Proficient">
                  ●
                </span>
              )}
              <span className={styles.name}>{name}</span>
              <span>{modifier}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
