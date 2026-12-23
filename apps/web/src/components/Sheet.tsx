import { deriveCharacter, type Character, type Content } from '@character-forge/rules'

import { AbilityScores } from './AbilityScores'

type SheetProps = {
  character: Character
  content: Content
}

/** One character's sheet: derives the numbers, then hands each section only what it shows. */
export function Sheet({ character, content }: SheetProps) {
  const sheet = deriveCharacter(character.choices, content)

  return (
    <article>
      <h2>{character.name}</h2>
      <AbilityScores scores={sheet.abilityScores} modifiers={sheet.abilityModifiers} />
    </article>
  )
}
