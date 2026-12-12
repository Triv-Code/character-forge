import type { Spell } from '../types'

export const spells = [
  { id: 'dancing-lights', name: 'Dancing Lights', level: 0 },
  { id: 'druidcraft', name: 'Druidcraft', level: 0 },
  { id: 'prestidigitation', name: 'Prestidigitation', level: 0 },
  { id: 'detect-magic', name: 'Detect Magic', level: 1 },
  { id: 'faerie-fire', name: 'Faerie Fire', level: 1 },
  { id: 'longstrider', name: 'Longstrider', level: 1 },
  { id: 'darkness', name: 'Darkness', level: 2 },
  { id: 'misty-step', name: 'Misty Step', level: 2 },
  { id: 'pass-without-trace', name: 'Pass without Trace', level: 2 },
] satisfies Spell[]
