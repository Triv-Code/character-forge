import type { Character } from '../types'

// Sample characters, shared by the deriveCharacter tests and the web app. The tests work out
// their numbers by hand, so changing a choice here means updating the expected values there.

export const humanFighter: Character = {
  id: 'human-fighter',
  name: 'Human Fighter',
  choices: {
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
  },
}

export const dwarfFighter: Character = {
  id: 'dwarf-fighter',
  name: 'Dwarf Fighter',
  choices: {
    speciesId: 'dwarf',
    backgroundId: 'soldier',
    abilityScores: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 },
    levels: [
      {
        classId: 'fighter',
        hitPoints: 'fixed',
        picks: { 'fighter-skills': ['perception', 'survival'] },
      },
      { classId: 'fighter', hitPoints: 'fixed', picks: {} },
      { classId: 'fighter', hitPoints: 'fixed', picks: {} },
    ],
    picks: { 'soldier-abilities': ['con', 'con', 'str'] }, // Con 16 (+3), Str 16 (+3)
  },
}

export const woodElfFighter: Character = {
  id: 'wood-elf-fighter',
  name: 'Wood Elf Fighter',
  choices: {
    speciesId: 'elf',
    backgroundId: 'criminal',
    abilityScores: { str: 10, dex: 15, con: 14, int: 8, wis: 13, cha: 12 },
    levels: [
      {
        classId: 'fighter',
        hitPoints: 'fixed',
        picks: { 'fighter-skills': ['acrobatics', 'athletics'] },
      },
      { classId: 'fighter', hitPoints: 8, picks: {} }, // rolled an 8
      { classId: 'fighter', hitPoints: 'fixed', picks: {} },
    ],
    picks: {
      'criminal-abilities': ['dex', 'con', 'int'], // +1 each: Dex 16, Con 15, Int 9
      'elf-lineage': ['wood-elf'],
      'elf-spellcasting-ability': ['wis'],
      'elf-keen-senses': ['perception'],
    },
  },
}

export const characters: Character[] = [humanFighter, dwarfFighter, woodElfFighter]
