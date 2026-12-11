// Helpers for repetitive `choose` grants, shared by the fixture files.
// A `choose` grant offers options; each option carries the grants you get by picking it.
// The player's picks are stored by choice id: { "fighter-skills": ["athletics", "perception"] }.

import type { Ability, Skill } from '../types'

export const skillChoice = (id: string, count: number, skills: readonly Skill[]) => ({
  type: 'choose' as const,
  id,
  count,
  options: skills.map((skill) => ({
    id: skill,
    grants: [{ type: 'proficiency' as const, category: 'skill' as const, id: skill }],
  })),
})

export const featChoice = (id: string, featIds: string[]) => ({
  type: 'choose' as const,
  id,
  count: 1,
  options: featIds.map((featId) => ({
    id: featId,
    grants: [{ type: 'feat' as const, featId }],
  })),
})

/**
 * 2024 backgrounds: +2 to one listed ability and +1 to another, or +1 to all three.
 * Modelled as three +1 picks with at most two on the same ability, so
 * ["str", "str", "con"] = +2 Str, +1 Con.
 */
export const backgroundAbilityChoice = (id: string, abilities: [Ability, Ability, Ability]) => ({
  type: 'choose' as const,
  id,
  count: 3,
  maxPerOption: 2,
  options: abilities.map((ability) => ({
    id: ability,
    grants: [{ type: 'abilityBonus' as const, ability, amount: 1 }],
  })),
})
