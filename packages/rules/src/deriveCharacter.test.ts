import { describe, expect, it } from 'vitest'

import { deriveCharacter } from './deriveCharacter'
import { content } from './fixtures'
import type { CharacterChoices, GrantedSpell, LevelUp } from './types'

// Every expected number below is worked out by hand from SRD 5.2, with the arithmetic in a
// comment, so a failing test tells you whether the code or the expectation is wrong.

const bySpellId = (a: GrantedSpell, b: GrantedSpell) => a.spellId.localeCompare(b.spellId)

describe('deriveCharacter: level 1 Human Fighter (Soldier)', () => {
  const choices: CharacterChoices = {
    speciesId: 'human',
    backgroundId: 'soldier',
    // The standard array, which is a legal 27-point buy.
    abilityScores: { str: 15, dex: 14, con: 13, int: 8, wis: 10, cha: 12 },
    levels: [
      {
        classId: 'fighter',
        hitPoints: 'fixed',
        picks: { 'fighter-skills': ['acrobatics', 'perception'] },
      },
    ],
    picks: {
      'soldier-abilities': ['str', 'str', 'con'], // +2 Str, +1 Con
      'human-skillful': ['insight'],
      'human-versatile': ['alert'],
    },
  }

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
  const choices = (levelCount: number): CharacterChoices => ({
    speciesId: 'dwarf',
    backgroundId: 'soldier',
    abilityScores: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 },
    // Level 1 written out (levels is never empty), then levelCount - 1 more Fighter levels.
    levels: [
      {
        classId: 'fighter',
        hitPoints: 'fixed',
        picks: { 'fighter-skills': ['perception', 'survival'] },
      },
      ...Array.from({ length: levelCount - 1 }, (): LevelUp => ({
        classId: 'fighter',
        hitPoints: 'fixed',
        picks: {},
      })),
    ],
    picks: { 'soldier-abilities': ['con', 'con', 'str'] }, // Con 16 (+3), Str 16 (+3)
  })

  it('adds 1 HP at level 1', () => {
    const sheet = deriveCharacter(choices(1), content)
    expect(sheet.maxHp).toBe(14) // 10 + Con 3 + Dwarf 1
    expect(sheet.darkvision).toBe(120)
    expect(sheet.speed).toBe(30)
  })

  it('adds 1 more HP at every level', () => {
    const sheet = deriveCharacter(choices(3), content)
    expect(sheet.level).toBe(3)
    expect(sheet.classLevels).toEqual({ fighter: 3 })
    expect(sheet.maxHp).toBe(34) // 14 + 2 x (fixed 6 + Con 3 + Dwarf 1)
  })
})

describe('deriveCharacter: Wood Elf Fighter (lineage spells by level)', () => {
  const base: CharacterChoices = {
    speciesId: 'elf',
    backgroundId: 'criminal',
    abilityScores: { str: 10, dex: 15, con: 14, int: 8, wis: 13, cha: 12 },
    levels: [
      {
        classId: 'fighter',
        hitPoints: 'fixed',
        picks: { 'fighter-skills': ['acrobatics', 'athletics'] },
      },
    ],
    picks: {
      'criminal-abilities': ['dex', 'con', 'int'], // +1 each: Dex 16, Con 15, Int 9
      'elf-lineage': ['wood-elf'],
      'elf-spellcasting-ability': ['wis'],
      'elf-keen-senses': ['perception'],
    },
  }

  const atLevel3: CharacterChoices = {
    ...base,
    levels: [
      ...base.levels,
      { classId: 'fighter', hitPoints: 8, picks: {} }, // rolled an 8
      { classId: 'fighter', hitPoints: 'fixed', picks: {} },
    ],
  }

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
