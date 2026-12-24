import { ABILITIES, type Ability } from '@character-forge/rules'

import { formatModifier } from '../format'
import { ABILITY_NAMES } from '../labels'

type AbilityScoresProps = {
  scores: Record<Ability, number>
  modifiers: Record<Ability, number>
}

export function AbilityScores({ scores, modifiers }: AbilityScoresProps) {
  return (
    <section>
      <h3>Abilities</h3>
      <ul>
        {ABILITIES.map((ability) => {
          const name = ABILITY_NAMES[ability]
          const modifier = formatModifier(modifiers[ability])

          return (
            <li key={ability}>
              {name}: {scores[ability]} ({modifier})
            </li>
          )
        })}
      </ul>
    </section>
  )
}
