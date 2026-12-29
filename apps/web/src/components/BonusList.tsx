import type { CheckBonus } from '@character-forge/rules'

import { formatModifier } from '../format'
import styles from './BonusList.module.css'

/** One row: a saving throw or a skill, ready to display. */
export type Bonus = CheckBonus & {
  id: string
  label: string
}

type BonusListProps = {
  title: string
  bonuses: Bonus[]
}

export function BonusList({ title, bonuses }: BonusListProps) {
  return (
    <section className={styles.box}>
      <h3>{title}</h3>
      <ul className={styles.list}>
        {bonuses.map((bonus) => {
          const name = bonus.label
          const modifier = formatModifier(bonus.modifier)
          const rowClass = bonus.proficient ? styles.proficient : styles.row

          return (
            <li key={bonus.id} className={rowClass}>
              {bonus.proficient && (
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
