// Minimal hand-written SRD 5.2 content for the deriveCharacter tests (CC-BY 4.0, Wizards of
// the Coast). Test data only: the real content comes from seed files in step 3.
//
// Only what the tests need: Human, Dwarf and Elf; Fighter levels 1-3 (Fighting Style and the
// subclass are description-only for now); Soldier and Criminal; two origin feats; Elf lineage
// spells.
//
// One file per content kind, mirroring the tables the real content will live in.
// The shapes are a first draft, not a decision. Every property the content types in
// ../types.ts don't declare yet is a type error, and those errors are the to-do list. Rename
// or restructure anything; the tests only look at the CharacterSheet.

import type { Content } from '../types'
import { criminal, soldier } from './backgrounds'
import { fighter } from './classes'
import { feats } from './feats'
import { dwarf, elf, human } from './species'
import { spells } from './spells'

export const content: Content = {
  species: [human, dwarf, elf],
  classes: [fighter],
  backgrounds: [soldier, criminal],
  feats,
  spells,
}
