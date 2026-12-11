import type { Feat } from '../types'

// A feat is a Feature with an id and a category. Benefits that change no sheet numbers yet are
// description-only.
export const feats = [
  {
    id: 'alert',
    name: 'Alert',
    category: 'origin',
    description:
      'Add your Proficiency Bonus to Initiative, and you can swap Initiative with an ally.',
    grants: [],
  },
  {
    id: 'savage-attacker',
    name: 'Savage Attacker',
    category: 'origin',
    description: 'Once per turn, roll a weapon’s damage dice twice and use either roll.',
    grants: [],
  },
] satisfies Feat[]
