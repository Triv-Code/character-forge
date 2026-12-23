// Minimal hand-written SRD 5.2 content and sample characters (CC-BY 4.0, Wizards of the Coast).
// Used by the deriveCharacter tests, and by the web app until milestone 4, when the real
// content comes from the database.
//
// Only what the tests need: Human, Dwarf and Elf; Fighter levels 1-3 (Fighting Style and the
// subclass are description-only for now); Soldier and Criminal; two origin feats; Elf lineage
// spells.
//
// One file per content kind, mirroring the tables the real content will live in.
// Each object is checked against its content type in ../types.ts with `satisfies`.

import type { Content } from '../types'
import { criminal, soldier } from './backgrounds'
import { fighter } from './classes'
import { feats } from './feats'
import { dwarf, elf, human } from './species'
import { spells } from './spells'

export * from './characters'

export const content: Content = {
  species: [human, dwarf, elf],
  classes: [fighter],
  backgrounds: [soldier, criminal],
  feats,
  spells,
}
