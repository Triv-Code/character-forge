import { SKILLS, type Species } from '../types'
import { featChoice, skillChoice } from './choices'

// Speed is part of a species' base stats in SRD 5.2 (alongside creature type and size), not a
// trait, so it's a plain field. Everything else is a named trait.

const darkvision = (range: number) => ({
  name: 'Darkvision',
  description: `You can see in dim light within ${String(range)} feet as if it were bright light.`,
  grants: [{ type: 'darkvision' as const, range }],
})

export const human = {
  id: 'human',
  name: 'Human',
  speed: 30,
  traits: [
    {
      name: 'Resourceful',
      description: 'You gain Heroic Inspiration whenever you finish a Long Rest.',
      grants: [],
    },
    {
      name: 'Skillful',
      description: 'You gain proficiency in one skill of your choice.',
      grants: [skillChoice('human-skillful', 1, SKILLS)],
    },
    {
      name: 'Versatile',
      description: 'You gain an Origin feat of your choice.',
      // Magic Initiate left out until it's modelled.
      grants: [featChoice('human-versatile', ['alert', 'savage-attacker'])],
    },
  ],
} satisfies Species

export const dwarf = {
  id: 'dwarf',
  name: 'Dwarf',
  speed: 30,
  traits: [
    darkvision(120),
    {
      name: 'Dwarven Resilience',
      description:
        'You have Resistance to Poison damage and Advantage on saves to avoid or end Poisoned.',
      grants: [],
    },
    {
      name: 'Dwarven Toughness',
      description:
        'Your Hit Point maximum increases by 1, and by 1 more whenever you gain a level.',
      grants: [{ type: 'hpPerLevel', amount: 1 }],
    },
    {
      name: 'Stonecunning',
      description: 'As a Bonus Action, you gain Tremorsense for 10 minutes while on stone.',
      grants: [],
    },
  ],
} satisfies Species

// Each lineage's spells: a cantrip at character level 1, then spells at levels 3 and 5. All use
// the spellcasting ability picked in 'elf-spellcasting-ability'.
const lineageSpell = (spellId: string, minCharacterLevel: number) => ({
  type: 'spell' as const,
  spellId,
  minCharacterLevel,
  abilityChoiceId: 'elf-spellcasting-ability',
})

const lineageSpells = (cantrip: string, level3: string, level5: string) => [
  lineageSpell(cantrip, 1),
  lineageSpell(level3, 3),
  lineageSpell(level5, 5),
]

export const elf = {
  id: 'elf',
  name: 'Elf',
  speed: 30,
  traits: [
    darkvision(60),
    {
      name: 'Elven Lineage',
      description:
        'Choose Drow, High Elf or Wood Elf. You gain its benefits and spells; Intelligence, ' +
        'Wisdom or Charisma (your choice) is your spellcasting ability for them.',
      grants: [
        {
          type: 'choose',
          id: 'elf-lineage',
          count: 1,
          options: [
            {
              id: 'drow',
              grants: [
                { type: 'darkvision', range: 120 },
                ...lineageSpells('dancing-lights', 'faerie-fire', 'darkness'),
              ],
            },
            {
              id: 'high-elf',
              grants: lineageSpells('prestidigitation', 'detect-magic', 'misty-step'),
            },
            {
              id: 'wood-elf',
              grants: [
                { type: 'speedBonus', amount: 5 },
                ...lineageSpells('druidcraft', 'longstrider', 'pass-without-trace'),
              ],
            },
          ],
        },
        // Picking an ability grants nothing by itself; the spell grants above read this pick.
        {
          type: 'choose',
          id: 'elf-spellcasting-ability',
          count: 1,
          options: [
            { id: 'int', grants: [] },
            { id: 'wis', grants: [] },
            { id: 'cha', grants: [] },
          ],
        },
      ],
    },
    {
      name: 'Fey Ancestry',
      description: 'You have Advantage on saves to avoid or end the Charmed condition.',
      grants: [],
    },
    {
      name: 'Keen Senses',
      description: 'You gain proficiency in Insight, Perception or Survival.',
      grants: [skillChoice('elf-keen-senses', 1, ['insight', 'perception', 'survival'])],
    },
    {
      name: 'Trance',
      description: 'You can finish a Long Rest in 4 hours, in a trancelike meditation.',
      grants: [],
    },
  ],
} satisfies Species
