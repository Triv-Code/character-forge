import type { Background } from '../types'
import { backgroundAbilityChoice } from './choices'

// SRD 5.2 backgrounds have no named features, just a list of benefits (ability scores, a feat,
// skills, a tool), so a background carries plain grants rather than Features.
// Tool proficiencies and equipment are left out until they're modelled.

export const soldier = {
  id: 'soldier',
  name: 'Soldier',
  grants: [
    backgroundAbilityChoice('soldier-abilities', ['str', 'dex', 'con']),
    { type: 'feat', featId: 'savage-attacker' },
    { type: 'proficiency', category: 'skill', id: 'athletics' },
    { type: 'proficiency', category: 'skill', id: 'intimidation' },
  ],
} satisfies Background

export const criminal = {
  id: 'criminal',
  name: 'Criminal',
  grants: [
    backgroundAbilityChoice('criminal-abilities', ['dex', 'con', 'int']),
    { type: 'feat', featId: 'alert' },
    { type: 'proficiency', category: 'skill', id: 'sleight-of-hand' },
    { type: 'proficiency', category: 'skill', id: 'stealth' },
  ],
} satisfies Background
