import { ABILITIES, type Ability } from '@character-forge/rules'

import { formatModifier } from '../format'
import { ABILITY_NAMES } from '../labels'
import styles from './AbilityScores.module.css'

type AbilityScoresProps = {
  scores: Record<Ability, number>
  modifiers: Record<Ability, number>
}

export function AbilityScores({ scores, modifiers }: AbilityScoresProps) {
  return (
    <section>
      <h3>Abilities</h3>
      <ul className={styles.abilities}>
        {ABILITIES.map((ability) => {
          const name = ABILITY_NAMES[ability]
          const modifier = formatModifier(modifiers[ability])

          return (
            <li key={ability} className={styles.ability}>
              <span className={styles.name}>{name}</span>
              <span className={styles.modifier}>{modifier}</span>
              <span className={styles.score}>{scores[ability]}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
