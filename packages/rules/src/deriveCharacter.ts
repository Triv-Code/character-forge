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

  // 2. Fold: turn the grants into sheet values. Each line is one small function below.
  const abilityScores = applyAbilityBonuses(choices.abilityScores, grants)
  const abilityModifiers = recordFrom(ABILITIES, (ability) =>
    abilityModifier(abilityScores[ability]),
  )

  const skillBonuses = skills(grants, abilityModifiers, proficiencyBonus(level))
  const picks = allPicks(choices) // every pick, keyed by choice id: { 'elf-spellcasting-ability': ['wis'], ... }
  const classLvls = classLevels(choices.levels)
  const featIds = feats(grants)

  return {
    level,
    classLevels: classLvls,
    proficiencyBonus: proficiencyBonus(level),
    abilityScores,
    abilityModifiers,
    maxHp: maxHp(choices.levels, content, abilityModifiers.con, grants),
    speed: speed(species, grants),
    darkvision: darkvision(grants),
    savingThrows: savingThrows(grants, abilityModifiers, proficiencyBonus(level)),
    skills: skillBonuses,
    passivePerception: 10 + skillBonuses.perception.modifier,
    feats: featIds,
    spells: spells(grants, level, picks),
    features: features(species, classLvls, content, featIds),
  }
}

/** 2024 rules: floor((score - 10) / 2). 8 -> -1, 10 -> 0, 17 -> +3. */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2)
}

// --- Collect ---------------------------------------------------------------------------------

/** Every "leaf" grant that applies: no `choose` grants left, only what was picked. */
function collectGrants(choices: CharacterChoices, content: Content): Grant[] {
  const species = findById(content.species, choices.speciesId, 'species')
  const background = findById(content.backgrounds, choices.backgroundId, 'background')
  const picks = allPicks(choices)
  // Only the first class gives its full core traits (multiclassing gives a subset, milestone 3).
  const firstClass = findById(content.classes, choices.levels[0].classId, 'class')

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

/** Species and background picks live on the choices; class picks live on each level. */
function allPicks(choices: CharacterChoices): Picks {
  return choices.levels.reduce<Picks>((merged, level) => ({ ...merged, ...level.picks }), {
    ...choices.picks,
  })
}

// --- Fold ------------------------------------------------------------------------------------

function applyAbilityBonuses(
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
function proficiencyBonus(level: number): number {
  return 2 + Math.floor((level - 1) / 4)
}

/** Levels per class: { fighter: 3 }, or { fighter: 2, rogue: 1 } when multiclassed. */
function classLevels(levels: LevelUp[]): Record<string, number> {
  return levels.reduce<Record<string, number>>((counts, levelUp) => {
    counts[levelUp.classId] = (counts[levelUp.classId] ?? 0) + 1
    return counts
  }, {})
}

/**
 * Hit points from every level, each using that level's own class's hit die. Every level also adds
 * the Con modifier and any per-level bonus (Dwarven Toughness: +1 per level).
 */
function maxHp(levels: LevelUp[], content: Content, conModifier: number, grants: Grant[]): number {
  const bonusPerLevel = grants
    .filter((grant) => grant.type === 'hpPerLevel')
    .reduce((sum, grant) => sum + grant.amount, 0)

  return levels.reduce((total, levelUp, index) => {
    const { hitDie } = findById(content.classes, levelUp.classId, 'class')
    return total + hitDieResult(levelUp, hitDie, index === 0) + conModifier + bonusPerLevel
  }, 0)
}

/** Character level 1 takes the die's maximum; later levels use the roll or the fixed value. */
function hitDieResult(levelUp: LevelUp, hitDie: number, isFirstLevel: boolean): number {
  if (isFirstLevel) return hitDie
  if (levelUp.hitPoints === 'fixed') return hitDie / 2 + 1 // d10 -> 6, d8 -> 5, d6 -> 4
  return levelUp.hitPoints
}

/** Base speed from the species, plus speed bonuses (Wood Elf). */
function speed(species: Species, grants: Grant[]): number {
  const bonus = grants
    .filter((grant) => grant.type === 'speedBonus')
    .reduce((sum, grant) => sum + grant.amount, 0)
  return species.speed + bonus
}

/** Every ability's save: its modifier, plus the proficiency bonus if the character is proficient. */
function savingThrows(
  grants: Grant[],
  abilityModifiers: Record<Ability, number>,
  proficiencyBonus: number,
): Record<Ability, CheckBonus> {
  return recordFrom(ABILITIES, (ability) => {
    const proficient = hasProficiency(grants, 'savingThrow', ability)
    return { proficient, modifier: abilityModifiers[ability] + (proficient ? proficiencyBonus : 0) }
  })
}

function skills(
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
function spells(grants: Grant[], level: number, picks: Picks): GrantedSpell[] {
  const granted: GrantedSpell[] = []
  for (const grant of grants) {
    // Past this line TypeScript knows `grant` is a spell grant.
    if (grant.type !== 'spell' || grant.minCharacterLevel > level) continue

    const ability = picks[grant.abilityChoiceId]?.[0]
    if (ability === undefined || !isAbility(ability)) {
      throw new Error(`No spellcasting ability picked for "${grant.abilityChoiceId}"`)
    }
    granted.push({ spellId: grant.spellId, ability })
  }
  return granted
}

/** Type guard: true if the string is one of the six abilities, and tells TypeScript so. */
function isAbility(value: string): value is Ability {
  // .includes on ABILITIES only accepts an Ability, so widen the list to plain strings to ask.
  return (ABILITIES as readonly string[]).includes(value)
}

/** The largest darkvision range from any grant (Drow's 120 beats Elf's 60), or 0. */
function darkvision(grants: Grant[]): number {
  return grants
    .filter((grant) => grant.type === 'darkvision')
    .reduce((largest, grant) => Math.max(largest, grant.range), 0)
}

/** Every feat the character has, from any source. resolveGrants keeps each `feat` grant for this. */
function feats(grants: Grant[]): string[] {
  return grants.filter((grant) => grant.type === 'feat').map((grant) => grant.featId)
}

/** What the sheet lists by name: species traits, class features up to each class's level, feats. */
function features(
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

/** Keeps only what the sheet shows, so grants don't end up on it. */
function toSheetFeatures(source: SheetFeature['source'], features: Feature[]): SheetFeature[] {
  return features.map(({ name, description }) => ({ source, name, description }))
}

// --- Helpers ---------------------------------------------------------------------------------

/** Finds a content record by id, or throws. (Issue #29 replaces throwing with validation.) */
function findById<T extends { id: string }>(items: T[], id: string, kind: string): T {
  const item = items.find((candidate) => candidate.id === id)
  if (!item) throw new Error(`Unknown ${kind} id "${id}"`)
  return item
}

/** Builds a record with one entry per key: recordFrom(ABILITIES, fn) -> Record<Ability, ...>. */
function recordFrom<K extends string, V>(keys: readonly K[], value: (key: K) => V): Record<K, V> {
  // Object.fromEntries can't know every key is present, so it returns { [k: string]: V }. We
  // built it from `keys`, so it is complete; the assertion tells TypeScript what we know.
  return Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>
}

/** Whether any grant gives proficiency in this saving throw or skill. */
function hasProficiency(grants: Grant[], category: 'savingThrow' | 'skill', id: string): boolean {
  return grants.some(
    (grant) => grant.type === 'proficiency' && grant.category === category && grant.id === id,
  )
}
