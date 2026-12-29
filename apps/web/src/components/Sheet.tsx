import {
  ABILITIES,
  deriveCharacter,
  SKILLS,
  type Character,
  type Content,
  type SheetFeature,
} from '@character-forge/rules'

import { ABILITY_NAMES, SKILL_NAMES } from '../labels'
import { AbilityScores } from './AbilityScores'
import { BonusList } from './BonusList'
import { CoreStats } from './CoreStats'
import { FeatureList } from './FeatureList'
import styles from './Sheet.module.css'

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
    label: SKILL_NAMES[skill],
    ...sheet.skills[skill],
  }))

  const featuresFrom = (source: SheetFeature['source']) =>
    sheet.features.filter((feature) => feature.source === source)

  return (
    <article className={styles.sheet}>
      <h2>{character.name}</h2>
      <CoreStats sheet={sheet} />
      <AbilityScores scores={sheet.abilityScores} modifiers={sheet.abilityModifiers} />
      <div className={styles.bonuses}>
        <BonusList title="Saving throws" bonuses={savingThrows} />
        <BonusList title="Skills" bonuses={skills} />
      </div>
      <div className={styles.features}>
        <FeatureList title="Species traits" features={featuresFrom('species')} />
        <FeatureList title="Class features" features={featuresFrom('class')} />
        <FeatureList title="Feats" features={featuresFrom('feat')} />
      </div>
    </article>
  )
}
