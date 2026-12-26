import {
  ABILITIES,
  SKILLS,
  SKILL_ABILITIES,
  type Ability,
  type CharacterChoices,
  type CharacterSheet,
  type CheckBonus,
  type Content,
  type Feature,
  type Grant,
  type LevelUp,
  type Picks,
  type Species,
  type Skill,
  type GrantedSpell,
  type SheetFeature,
} from './types'

/**
 * Computes the full character sheet from the player's saved choices and the rules content.
 * Pure: same input, same output; no I/O, no mutation of its arguments.
 */
export function deriveCharacter(choices: CharacterChoices, content: Content): CharacterSheet {
  // 1. Collect: every grant that applies to this character, with choices already resolved.
  const grants = collectGrants(choices, content)
  const species = findById(content.species, choices.speciesId, 'species')
  const level = choices.levels.length

  // 2. Derive: turn the grants into sheet values, with one small function each.
  const abilityScores = deriveAbilityScores(choices.abilityScores, grants)
  const abilityModifiers = recordFrom(ABILITIES, (ability) =>
    abilityModifier(abilityScores[ability]),
  )
  const proficiencyBonus = deriveProficiencyBonus(level)
  const classLevels = deriveClassLevels(choices.levels)
  const skills = deriveSkills(grants, abilityModifiers, proficiencyBonus)
  const feats = deriveFeats(grants)

  return {
    level,
    classLevels,
    proficiencyBonus,
    abilityScores,
    abilityModifiers,
    maxHp: deriveMaxHp(choices.levels, content, abilityModifiers.con, grants),
    speed: deriveSpeed(species, grants),
    darkvision: deriveDarkvision(grants),
    savingThrows: deriveSavingThrows(grants, abilityModifiers, proficiencyBonus),
    skills,
    passivePerception: 10 + skills.perception.modifier,
    feats,
    spells: deriveSpells(grants, level, allPicks(choices)),
    features: deriveFeatures(species, classLevels, content, feats),
  }
}

// --- Collect ---------------------------------------------------------------------------------

/** Every grant the character has, with each choice replaced by what the player picked. */
function collectGrants(choices: CharacterChoices, content: Content): Grant[] {
  const species = findById(content.species, choices.speciesId, 'species')
  const background = findById(content.backgrounds, choices.backgroundId, 'background')
  const picks = allPicks(choices)
  // Only the first class gives its full core traits; multiclassing gives a subset (not built yet).
  const firstClass = findById(content.classes, choices.levels[0].classId, 'class')

  // TODO: also collect the grants of class features. They're all empty in the content so far.
  const sourceGrants: Grant[] = [
    ...species.traits.flatMap((trait) => trait.grants),
    ...background.grants,
    ...firstClass.coreTraits,
  ]
  return resolveGrants(sourceGrants, picks, content)
}

/**
 * Replaces each `choose` grant with the grants of its picked options (recursively, since an
 * option can hold another choice), and expands each `feat` grant with that feat's own grants.
 */
function resolveGrants(grants: Grant[], picks: Picks, content: Content): Grant[] {
  return grants.flatMap((grant): Grant[] => {
    switch (grant.type) {
      case 'choose': {
        // Loop over the picks, not the options: ['str', 'str', 'con'] must apply 'str' twice.
        const picked = picks[grant.id] ?? []
        return picked.flatMap((optionId) => {
          const option = grant.options.find((o) => o.id === optionId)
          if (!option) throw new Error(`Unknown option "${optionId}" for choice "${grant.id}"`)
          return resolveGrants(option.grants, picks, content)
        })
      }
      case 'feat': {
        // Keep the feat grant itself (the sheet lists feats) and add the feat's own grants.
        const feat = findById(content.feats, grant.featId, 'feat')
        return [grant, ...resolveGrants(feat.grants, picks, content)]
      }
      default:
        return [grant]
    }
  })
}

/** Every pick in one record, by choice id. Class picks are saved per level, the rest together. */
function allPicks(choices: CharacterChoices): Picks {
  return choices.levels.reduce<Picks>((merged, level) => ({ ...merged, ...level.picks }), {
    ...choices.picks,
  })
}

// --- Derive ----------------------------------------------------------------------------------
// One function per value on the sheet.

function deriveAbilityScores(
  base: Record<Ability, number>,
  grants: Grant[],
): Record<Ability, number> {
  const scores = { ...base } // copy: never mutate the player's choices
  for (const grant of grants) {
    if (grant.type === 'abilityBonus') scores[grant.ability] += grant.amount
  }
  return scores
}

/** +2 at levels 1-4, +3 at 5-8, +4 at 9-12, ... */
function deriveProficiencyBonus(level: number): number {
  return 2 + Math.floor((level - 1) / 4)
}

/** Levels per class: { fighter: 3 }, or { fighter: 2, rogue: 1 } when multiclassed. */
function deriveClassLevels(levels: LevelUp[]): Record<string, number> {
  return levels.reduce<Record<string, number>>((counts, levelUp) => {
    counts[levelUp.classId] = (counts[levelUp.classId] ?? 0) + 1
    return counts
  }, {})
}

/**
 * Hit points from every level, each using that level's own class's hit die. Every level adds the
 * hit die result plus the Con modifier (at least 1), then any per-level bonus (Dwarven Toughness:
 * +1 per level).
 */
function deriveMaxHp(
  levels: LevelUp[],
  content: Content,
  conModifier: number,
  grants: Grant[],
): number {
  const bonusPerLevel = grants
    .filter((grant) => grant.type === 'hpPerLevel')
    .reduce((sum, grant) => sum + grant.amount, 0)

  return levels.reduce((total, levelUp, index) => {
    const { hitDie } = findById(content.classes, levelUp.classId, 'class')
    const hitDieHp = hitDieResult(levelUp, hitDie, index === 0)
    const hpGained = Math.max(1, hitDieHp + conModifier)
    return total + hpGained + bonusPerLevel
  }, 0)
}

/** Base speed from the species, plus speed bonuses (Wood Elf). */
function deriveSpeed(species: Species, grants: Grant[]): number {
  const bonus = grants
    .filter((grant) => grant.type === 'speedBonus')
    .reduce((sum, grant) => sum + grant.amount, 0)
  return species.speed + bonus
}

/** The ability's modifier, plus the proficiency bonus if proficient. */
function deriveSavingThrows(
  grants: Grant[],
  abilityModifiers: Record<Ability, number>,
  proficiencyBonus: number,
): Record<Ability, CheckBonus> {
  return recordFrom(ABILITIES, (ability) => {
    const proficient = hasProficiency(grants, 'savingThrow', ability)
    return { proficient, modifier: abilityModifiers[ability] + (proficient ? proficiencyBonus : 0) }
  })
}

/** Like saving throws, using the ability each skill is tied to. */
function deriveSkills(
  grants: Grant[],
  abilityModifiers: Record<Ability, number>,
  proficiencyBonus: number,
): Record<Skill, CheckBonus> {
  return recordFrom(SKILLS, (skill) => {
    const proficient = hasProficiency(grants, 'skill', skill)
    const ability = SKILL_ABILITIES[skill]
    return { proficient, modifier: abilityModifiers[ability] + (proficient ? proficiencyBonus : 0) }
  })
}

/** Spells the character has reached the level for, each with its picked casting ability. */
function deriveSpells(grants: Grant[], level: number, picks: Picks): GrantedSpell[] {
  const granted: GrantedSpell[] = []
  for (const grant of grants) {
    if (grant.type !== 'spell' || grant.minCharacterLevel > level) continue

    const ability = picks[grant.abilityChoiceId]?.[0]
    if (ability === undefined || !isAbility(ability)) {
      throw new Error(`No spellcasting ability picked for "${grant.abilityChoiceId}"`)
    }
    granted.push({ spellId: grant.spellId, ability })
  }
  return granted
}

/** The largest darkvision range from any grant (Drow's 120 beats Elf's 60), or 0. */
function deriveDarkvision(grants: Grant[]): number {
  return grants
    .filter((grant) => grant.type === 'darkvision')
    .reduce((largest, grant) => Math.max(largest, grant.range), 0)
}

/** Feat ids, from any source. */
function deriveFeats(grants: Grant[]): string[] {
  return grants.filter((grant) => grant.type === 'feat').map((grant) => grant.featId)
}

/** What the sheet lists by name: species traits, class features up to each class's level, feats. */
function deriveFeatures(
  species: Species,
  classLevels: Record<string, number>,
  content: Content,
  featIds: string[],
): SheetFeature[] {
  const speciesTraits = toSheetFeatures('species', species.traits)

  const classFeatures = Object.entries(classLevels).flatMap(([classId, classLevel]) => {
    const { features } = findById(content.classes, classId, 'class')
    return toSheetFeatures(
      'class',
      features.filter((feature) => feature.level <= classLevel),
    )
  })

  const feats = toSheetFeatures(
    'feat',
    featIds.map((featId) => findById(content.feats, featId, 'feat')),
  )

  return [...speciesTraits, ...classFeatures, ...feats]
}

// --- Helpers ---------------------------------------------------------------------------------
// What the functions above are built from.

/** Finds a content record by id, or throws. (Issue #29 replaces throwing with validation.) */
function findById<T extends { id: string }>(items: T[], id: string, kind: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new Error(`Unknown ${kind} id "${id}"`)
  return item
}

/** Builds a record with one entry per key: recordFrom(ABILITIES, fn) -> Record<Ability, ...>. */
function recordFrom<K extends string, V>(keys: readonly K[], value: (key: K) => V): Record<K, V> {
  // fromEntries forgets which keys it was given. None are missing, so the assertion is safe.
  return Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>
}

/** Whether any grant gives proficiency in this saving throw or skill. */
function hasProficiency(grants: Grant[], category: 'savingThrow' | 'skill', id: string): boolean {
  return grants.some(
    (grant) => grant.type === 'proficiency' && grant.category === category && grant.id === id,
  )
}

/** 8 -> -1, 10 -> 0, 17 -> +3. */
function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2)
}

/** Character level 1 takes the die's maximum; later levels use the roll or the fixed value. */
function hitDieResult(levelUp: LevelUp, hitDie: number, isFirstLevel: boolean): number {
  if (isFirstLevel) return hitDie
  if (levelUp.hitPoints === 'fixed') return hitDie / 2 + 1 // d10 -> 6, d8 -> 5, d6 -> 4
  return levelUp.hitPoints
}

/** Whether a picked string is one of the six abilities. */
function isAbility(value: string): value is Ability {
  // Widened because ABILITIES.includes only accepts an Ability, which is what we're checking.
  return (ABILITIES as readonly string[]).includes(value)
}

/** Keeps only what the sheet shows, so grants don't end up on it. */
function toSheetFeatures(source: SheetFeature['source'], features: Feature[]): SheetFeature[] {
  return features.map(({ name, description }) => ({ source, name, description }))
}
