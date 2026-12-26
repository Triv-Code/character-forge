import type { CharacterClass } from '../types'
import { skillChoice } from './choices'

export const fighter = {
  id: 'fighter',
  name: 'Fighter',
  hitDie: 10,
  // "Core Fighter Traits" in SRD 5.2. Granted in full only when Fighter is your first class;
  // multiclassing into it grants fewer (later).
  coreTraits: [
    { type: 'proficiency', category: 'savingThrow', id: 'str' },
    { type: 'proficiency', category: 'savingThrow', id: 'con' },
    { type: 'proficiency', category: 'armor', id: 'light' },
    { type: 'proficiency', category: 'armor', id: 'medium' },
    { type: 'proficiency', category: 'armor', id: 'heavy' },
    { type: 'proficiency', category: 'armor', id: 'shield' },
    { type: 'proficiency', category: 'weapon', id: 'simple' },
    { type: 'proficiency', category: 'weapon', id: 'martial' },
    skillChoice('fighter-skills', 2, [
      'acrobatics',
      'animal-handling',
      'athletics',
      'history',
      'insight',
      'intimidation',
      'perception',
      'persuasion',
      'survival',
    ]),
  ],
  // Features gained at each class level. Most are description-only (`grants: []`) until the
  // engine models them; they still appear on the sheet.
  features: [
    {
      level: 1,
      name: 'Fighting Style',
      description: 'You gain a Fighting Style feat of your choice.',
      grants: [], // TODO: a feat choice, once Fighting Style feats are in the fixtures
    },
    {
      level: 1,
      name: 'Second Wind',
      description:
        'As a Bonus Action, regain 1d10 + your Fighter level Hit Points. Two uses; regain one on a ' +
        'Short Rest, or all on a Long Rest.',
      grants: [],
    },
    {
      level: 1,
      name: 'Weapon Mastery',
      description: 'You can use the mastery properties of three kinds of weapons.',
      grants: [],
    },
    {
      level: 2,
      name: 'Action Surge',
      description: 'Once per Short or Long Rest, take one additional action on your turn.',
      grants: [],
    },
    {
      level: 2,
      name: 'Tactical Mind',
      description:
        'When you fail an ability check, use Second Wind to add 1d10 to it. If it still fails, the ' +
        'use isn’t spent.',
      grants: [],
    },
    {
      level: 3,
      name: 'Fighter Subclass',
      description: 'You gain a Fighter subclass of your choice (SRD 5.2: Champion).',
      grants: [], // TODO: a subclass choice, once Champion is in the fixtures
    },
  ],
} satisfies CharacterClass
