// Domain types for the rules engine.
//
// Three kinds of type live here:
//   1. Vocabulary (ABILITIES/Ability, SKILLS/Skill): fixed SRD lists.
//   2. Contracts (CharacterChoices, LevelUp, CharacterSheet): what the player chose, which is
//      saved, and the sheet deriveCharacter computes from it, which never is.
//   3. Content (Grant, Feature, Species, CharacterClass, ...): the shape of rules data, as
//      written in the fixtures now and the database seeds later.

// ---------------------------------------------------------------------------------------------
// 1. Vocabulary
// ---------------------------------------------------------------------------------------------

// Each list is written once as a runtime array (so code can loop over it) and the type is
// derived from it: (typeof SKILLS)[number] = "any element of SKILLS" = the union of the strings.

export const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
export type Ability = (typeof ABILITIES)[number]

export const SKILLS = [
  'acrobatics',
  'animal-handling',
  'arcana',
  'athletics',
  'deception',
  'history',
  'insight',
  'intimidation',
  'investigation',
  'medicine',
  'nature',
  'perception',
  'performance',
  'persuasion',
  'religion',
  'sleight-of-hand',
  'stealth',
  'survival',
] as const
export type Skill = (typeof SKILLS)[number]

/** The ability each skill check uses (SRD 5.2). Record<Skill, ...> makes a missing skill an error. */
export const SKILL_ABILITIES: Record<Skill, Ability> = {
  acrobatics: 'dex',
  'animal-handling': 'wis',
  arcana: 'int',
  athletics: 'str',
  deception: 'cha',
  history: 'int',
  insight: 'wis',
  intimidation: 'cha',
  investigation: 'int',
  medicine: 'wis',
  nature: 'int',
  perception: 'wis',
  performance: 'cha',
  persuasion: 'cha',
  religion: 'int',
  'sleight-of-hand': 'dex',
  stealth: 'dex',
  survival: 'wis',
}

// ---------------------------------------------------------------------------------------------
// 2. Contracts: what the player chose (saved) and what we compute (never saved)
// ---------------------------------------------------------------------------------------------

/** Choice id (defined in content, e.g. "fighter-skills") -> the option ids the player picked. */
export type Picks = Record<string, string[]>

/** One row of `character_levels`. */
export type LevelUp = {
  classId: string
  /**
   * Hit die result for this level. Ignored at character level 1, where you always take the
   * die's maximum. "fixed" means the class's fixed value (d10 -> 6, d8 -> 5, d6 -> 4).
   */
  hitPoints: 'fixed' | number
  /** Choices made at this level (class skills, subclass, ...). */
  picks: Picks
}

export type CharacterChoices = {
  speciesId: string
  backgroundId: string
  /** Point-buy scores before any bonuses. */
  abilityScores: Record<Ability, number>
  /** Ordered; character level = levels.length. Never empty: every character starts at level 1. */
  levels: [LevelUp, ...LevelUp[]]
  /** Choices that don't belong to a level: species and background. */
  picks: Picks
}

/** A saved character: one row of `characters`, plus its levels. */
export type Character = {
  id: string
  name: string
  choices: CharacterChoices
}

/** One saving throw or skill on the sheet. (Content *grants* proficiency; this is the result.) */
export type CheckBonus = { proficient: boolean; modifier: number }

export type GrantedSpell = {
  spellId: string
  /** The ability used to cast it. */
  ability: Ability
}

/** A trait, class feature or feat, as the sheet shows it. What it grants is already applied. */
export type SheetFeature = {
  source: 'species' | 'class' | 'feat'
  name: string
  description: string
}

export type CharacterSheet = {
  level: number
  /** classId -> levels in that class. */
  classLevels: Record<string, number>
  proficiencyBonus: number
  /** After background bonuses. */
  abilityScores: Record<Ability, number>
  abilityModifiers: Record<Ability, number>
  maxHp: number
  /** Feet. */
  speed: number
  /** Feet; 0 if none. */
  darkvision: number
  savingThrows: Record<Ability, CheckBonus>
  skills: Record<Skill, CheckBonus>
  passivePerception: number
  /** Feat ids, any order. */
  feats: string[]
  /** Spells from any source (species, feats, class). */
  spells: GrantedSpell[]
  /** Species traits, features of the class levels reached, and feats. */
  features: SheetFeature[]
}

// ---------------------------------------------------------------------------------------------
// 3. Content: the shape of rules data
// ---------------------------------------------------------------------------------------------

/**
 * One thing a piece of content grants the character: a proficiency, a feat, a spell, a choice...
 * A discriminated union: `type` says which kind it is, and `switch (grant.type)` narrows to it.
 * A `choose` grant offers options, each carrying its own grants; the player's pick is saved in
 * `picks` under the choice's `id`. Agreed in decision 0008.
 */
export type Grant =
  | { type: 'abilityBonus'; ability: Ability; amount: number }
  | { type: 'proficiency'; category: 'skill' | 'armor' | 'weapon' | 'savingThrow'; id: string }
  | {
      type: 'choose'
      id: string
      count: number
      options: { id: string; grants: Grant[] }[]
      maxPerOption?: number
    }
  | { type: 'feat'; featId: string }
  | { type: 'darkvision'; range: number }
  | { type: 'speedBonus'; amount: number }
  | { type: 'spell'; spellId: string; minCharacterLevel: number; abilityChoiceId: string }
  | { type: 'hpPerLevel'; amount: number }

/**
 * A named, described piece of content that grants things: a species trait (Darkvision), a class
 * feature (Second Wind) or a feat's benefits. Description-only ones have `grants: []`.
 * Agreed in decision 0008.
 */
export type Feature = {
  name: string
  description: string
  grants: Grant[]
}

export type Species = {
  id: string
  name: string
  speed: number
  traits: Feature[]
}

export type CharacterClass = {
  id: string
  name: string
  /** One flat list; `level` is the class level that gains the feature. */
  features: (Feature & { level: number })[]
  coreTraits: Grant[]
  hitDie: 6 | 8 | 10 | 12
}

export type Background = {
  id: string
  name: string
  grants: Grant[]
}

export type Feat = Feature & { id: string; category: 'origin' }

export type Spell = {
  id: string
  name: string
  level: number
}

export type Content = {
  species: Species[]
  classes: CharacterClass[]
  backgrounds: Background[]
  feats: Feat[]
  spells: Spell[]
}
