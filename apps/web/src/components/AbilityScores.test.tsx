import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AbilityScores } from './AbilityScores'

describe('AbilityScores', () => {
  // Plain made-up numbers: this component only displays what it's given.
  const scores = { str: 17, dex: 14, con: 14, int: 8, wis: 10, cha: 12 }
  const modifiers = { str: 3, dex: 2, con: 2, int: -1, wis: 0, cha: 1 }

  /** The text of each list item, in the order shown. */
  const items = () => screen.queryAllByRole('listitem').map((item) => item.textContent)

  const itemFor = (name: string) => items().find((text) => text.includes(name)) ?? 'not listed'

  it('lists the six abilities by full name, in sheet order', () => {
    render(<AbilityScores scores={scores} modifiers={modifiers} />)
    expect(items()).toEqual([
      expect.stringContaining('Strength'),
      expect.stringContaining('Dexterity'),
      expect.stringContaining('Constitution'),
      expect.stringContaining('Intelligence'),
      expect.stringContaining('Wisdom'),
      expect.stringContaining('Charisma'),
    ])
  })

  it('shows each score', () => {
    render(<AbilityScores scores={scores} modifiers={modifiers} />)
    expect(itemFor('Strength')).toContain('17')
    expect(itemFor('Intelligence')).toContain('8')
  })

  it('shows modifiers with their sign', () => {
    render(<AbilityScores scores={scores} modifiers={modifiers} />)
    expect(itemFor('Strength')).toContain('+3')
    expect(itemFor('Intelligence')).toContain('-1')
    expect(itemFor('Wisdom')).toContain('+0')
  })
})
