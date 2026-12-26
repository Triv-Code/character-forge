import { describe, expect, it } from 'vitest'

import { deriveCharacter } from './deriveCharacter'
import { content, dwarfFighter, humanFighter, woodElfFighter } from './fixtures'
import type { Character, CharacterChoices, GrantedSpell, SheetFeature } from './types'

// Every expected number below is worked out by hand from SRD 5.2, with the arithmetic in a
// comment, so a failing test tells you whether the code or the expectation is wrong.

const bySpellId = (a: GrantedSpell, b: GrantedSpell) => a.spellId.localeCompare(b.spellId)

describe('deriveCharacter: level 1 Human Fighter (Soldier)', () => {
  const { choices } = humanFighter

  it('applies background ability bonuses and derives modifiers', () => {
    const sheet = deriveCharacter(choices, content)
    expect(sheet.abilityScores).toEqual({ str: 17, dex: 14, con: 14, int: 8, wis: 10, cha: 12 })
    // modifier = floor((score - 10) / 2); note int 8 -> -1, not 0
    expect(sheet.abilityModifiers).toEqual({ str: 3, dex: 2, con: 2, int: -1, wis: 0, cha: 1 })
  })

  it('derives level, proficiency bonus, HP and speed', () => {
    const sheet = deriveCharacter(choices, content)
    expect(sheet.level).toBe(1)
    expect(sheet.classLevels).toEqual({ fighter: 1 })
    expect(sheet.proficiencyBonus).toBe(2)
    expect(sheet.maxHp).toBe(12) // d10 max (10) + Con 2
    expect(sheet.speed).toBe(30)
    expect(sheet.darkvision).toBe(0)
  })

  it('applies class saving throw proficiencies', () => {
    const { savingThrows } = deriveCharacter(choices, content)
    expect(savingThrows.str).toEqual({ proficient: true, modifier: 5 }) // 3 + 2
    expect(savingThrows.con).toEqual({ proficient: true, modifier: 4 }) // 2 + 2
    expect(savingThrows.dex).toEqual({ proficient: false, modifier: 2 })
    expect(savingThrows.int).toEqual({ proficient: false, modifier: -1 })
  })

  it('combines skill proficiencies from class, background and species', () => {
    const sheet = deriveCharacter(choices, content)
    expect(sheet.skills.athletics).toEqual({ proficient: true, modifier: 5 }) // Soldier; Str 3 + 2
    expect(sheet.skills.intimidation).toEqual({ proficient: true, modifier: 3 }) // Soldier; Cha 1 + 2
    expect(sheet.skills.acrobatics).toEqual({ proficient: true, modifier: 4 }) // Fighter; Dex 2 + 2
    expect(sheet.skills.perception).toEqual({ proficient: true, modifier: 2 }) // Fighter; Wis 0 + 2
    expect(sheet.skills.insight).toEqual({ proficient: true, modifier: 2 }) // Human; Wis 0 + 2
    expect(sheet.skills.stealth).toEqual({ proficient: false, modifier: 2 })
    expect(sheet.skills.arcana).toEqual({ proficient: false, modifier: -1 })
  })

  it('derives passive Perception from the Perception skill', () => {
    const sheet = deriveCharacter(choices, content)
    expect(sheet.passivePerception).toBe(12) // 10 + Perception 2
  })

  it('grants the background feat and the Human origin feat', () => {
    const sheet = deriveCharacter(choices, content)
    expect([...sheet.feats].sort()).toEqual(['alert', 'savage-attacker'])
    expect(sheet.spells).toEqual([])
  })
})

describe('deriveCharacter: Dwarf Fighter (Dwarven Toughness)', () => {
  const atLevel3 = dwarfFighter.choices
  const atLevel1: CharacterChoices = { ...atLevel3, levels: [atLevel3.levels[0]] }

  it('adds 1 HP at level 1', () => {
    const sheet = deriveCharacter(atLevel1, content)
    expect(sheet.maxHp).toBe(14) // 10 + Con 3 + Dwarf 1
    expect(sheet.darkvision).toBe(120)
    expect(sheet.speed).toBe(30)
  })

  it('adds 1 more HP at every level', () => {
    const sheet = deriveCharacter(atLevel3, content)
    expect(sheet.level).toBe(3)
    expect(sheet.classLevels).toEqual({ fighter: 3 })
    expect(sheet.maxHp).toBe(34) // 14 + 2 x (fixed 6 + Con 3 + Dwarf 1)
  })
})

describe('deriveCharacter: Wood Elf Fighter (lineage spells by level)', () => {
  const atLevel3 = woodElfFighter.choices
  const base: CharacterChoices = { ...atLevel3, levels: [atLevel3.levels[0]] }

  it('applies the lineage: Wood Elf speed and the level 1 cantrip', () => {
    const sheet = deriveCharacter(base, content)
    expect(sheet.speed).toBe(35)
    expect(sheet.darkvision).toBe(60)
    expect(sheet.spells).toEqual([{ spellId: 'druidcraft', ability: 'wis' }])
  })

  it('adds the level 3 lineage spell at character level 3', () => {
    const sheet = deriveCharacter(atLevel3, content)
    expect([...sheet.spells].sort(bySpellId)).toEqual([
      { spellId: 'druidcraft', ability: 'wis' },
      { spellId: 'longstrider', ability: 'wis' },
    ])
  })

  it('uses rolled and fixed hit points across levels', () => {
    const sheet = deriveCharacter(atLevel3, content)
    expect(sheet.maxHp).toBe(30) // (10 + 2) + (8 + 2) + (6 + 2)
  })

  it('applies Keen Senses and the Alert feat from Criminal', () => {
    const sheet = deriveCharacter(base, content)
    expect(sheet.skills.perception).toEqual({ proficient: true, modifier: 3 }) // Wis 1 + 2
    expect(sheet.passivePerception).toBe(13)
    expect(sheet.feats).toEqual(['alert'])
  })

  it('keeps the larger darkvision when a lineage improves it (Drow)', () => {
    const drow: CharacterChoices = { ...base, picks: { ...base.picks, 'elf-lineage': ['drow'] } }
    const sheet = deriveCharacter(drow, content)
    expect(sheet.darkvision).toBe(120)
    expect(sheet.speed).toBe(30)
    expect(sheet.spells).toEqual([{ spellId: 'dancing-lights', ability: 'wis' }])
  })
})

describe('deriveCharacter: a level always adds at least 1 HP', () => {
  /** Level 2 with the worst luck: Con 8 (-1), no Con from the background, and a rolled 1. */
  const unlucky = ({ choices }: Character): CharacterChoices => ({
    ...choices,
    abilityScores: { ...choices.abilityScores, con: 8 },
    levels: [choices.levels[0], { classId: 'fighter', hitPoints: 1, picks: {} }],
    picks: { ...choices.picks, 'soldier-abilities': ['str', 'str', 'dex'] },
  })

  it('adds 1 HP when the roll plus Con is 0', () => {
    const sheet = deriveCharacter(unlucky(humanFighter), content)
    expect(sheet.abilityModifiers.con).toBe(-1)
    expect(sheet.maxHp).toBe(10) // (10 - 1) + (1 - 1 = 0, so 1)
  })

  it('applies the minimum before Dwarven Toughness', () => {
    const sheet = deriveCharacter(unlucky(dwarfFighter), content)
    expect(sheet.maxHp).toBe(12) // (10 - 1 + Dwarf 1) + (1 - 1 = 0, so 1, + Dwarf 1)
  })
})

describe('deriveCharacter: features on the sheet', () => {
  /** Sorted names from one source, so the tests don't depend on order. */
  const names = (features: SheetFeature[], source: SheetFeature['source']) =>
    features
      .filter((feature) => feature.source === source)
      .map((feature) => feature.name)
      .sort()

  it('lists species traits, level 1 class features and feats (Human Fighter)', () => {
    const { features } = deriveCharacter(humanFighter.choices, content)
    expect(names(features, 'species')).toEqual(['Resourceful', 'Skillful', 'Versatile'])
    expect(names(features, 'class')).toEqual(['Fighting Style', 'Second Wind', 'Weapon Mastery'])
    expect(names(features, 'feat')).toEqual(['Alert', 'Savage Attacker'])
  })

  it('adds the class features of every level reached (level 3 Dwarf Fighter)', () => {
    const { features } = deriveCharacter(dwarfFighter.choices, content)
    expect(names(features, 'class')).toEqual([
      'Action Surge', // level 2
      'Fighter Subclass', // level 3
      'Fighting Style',
      'Second Wind',
      'Tactical Mind', // level 2
      'Weapon Mastery',
    ])
  })

  it('carries only what the sheet displays: no grants', () => {
    const { features } = deriveCharacter(dwarfFighter.choices, content)
    expect(features).toContainEqual({
      source: 'species',
      name: 'Dwarven Toughness',
      description:
        'Your Hit Point maximum increases by 1, and by 1 more whenever you gain a level.',
    })
  })
})
