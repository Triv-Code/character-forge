import {
  ABILITIES,
  deriveCharacter,
  SKILL_ABILITIES,
  SKILLS,
  type Character,
  type Content,
} from '@character-forge/rules'

import { ABILITY_NAMES, SKILL_NAMES } from '../labels'
import { AbilityScores } from './AbilityScores'
import { CheckList } from './CheckList'
import { CoreStats } from './CoreStats'

type SheetProps = {
  character: Character
  content: Content
}

/** One character's sheet: derives the numbers, then hands each section only what it shows. */
export function Sheet({ character, content }: SheetProps) {
  const sheet = deriveCharacter(character.choices, content)

  const savingThrows = ABILITIES.map((ability) => ({
    id: ability,
    label: ABILITY_NAMES[ability],
    ...sheet.savingThrows[ability],
  }))

  const skills = SKILLS.map((skill) => ({
    id: skill,
    // 'Stealth (Dex)': the first three letters are the usual short form of every ability.
    label: `${SKILL_NAMES[skill]} (${ABILITY_NAMES[SKILL_ABILITIES[skill]].slice(0, 3)})`,
    ...sheet.skills[skill],
  }))

  return (
    <article>
      <h2>{character.name}</h2>
      <CoreStats sheet={sheet} />
      <AbilityScores scores={sheet.abilityScores} modifiers={sheet.abilityModifiers} />
      <CheckList title="Saving throws" checks={savingThrows} />
      <CheckList title="Skills" checks={skills} />
    </article>
  )
}
