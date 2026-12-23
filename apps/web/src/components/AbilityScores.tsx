import { ABILITIES, type Ability } from '@character-forge/rules'

import { ABILITY_NAMES } from '../labels'

type AbilityScoresProps = {
  scores: Record<Ability, number>
  modifiers: Record<Ability, number>
}

/** Always signed, the way players read it: +3, -1, +0. */
function formatModifier(modifier: number): string {
  return modifier >= 0 ? `+${modifier}` : `${modifier}`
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
