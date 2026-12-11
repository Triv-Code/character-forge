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
      'survival',
    ]),
  ],
  // Features gained at each class level. Most are description-only (`grants: []`) until the
  // engine models them; they still appear on the sheet.
  levels: [
    {
      level: 1,
      features: [
        {
          name: 'Fighting Style',
          description: 'You gain a Fighting Style feat of your choice.',
          grants: [], // TODO: a feat choice, once Fighting Style feats are in the fixtures
        },
        {
          name: 'Second Wind',
          description:
            'As a Bonus Action, regain 1d10 + your Fighter level Hit Points. Two uses per Long Rest.',
          grants: [],
        },
        {
          name: 'Weapon Mastery',
          description: 'You can use the mastery properties of three kinds of weapons.',
          grants: [],
        },
      ],
    },
    {
      level: 2,
      features: [
        {
          name: 'Action Surge',
          description: 'Once per Short or Long Rest, take one additional action on your turn.',
          grants: [],
        },
        {
          name: 'Tactical Mind',
          description: 'Spend a use of Second Wind to add 1d10 to a failed ability check.',
          grants: [],
        },
      ],
    },
    {
      level: 3,
      features: [
        {
          name: 'Fighter Subclass',
          description: 'You gain a Fighter subclass of your choice (SRD 5.2: Champion).',
          grants: [], // TODO: a subclass choice, once Champion is in the fixtures
        },
      ],
    },
  ],
} satisfies CharacterClass
