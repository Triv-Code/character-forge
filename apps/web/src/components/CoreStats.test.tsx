import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CoreStats } from './CoreStats'

describe('CoreStats', () => {
  const elf = { maxHp: 30, speed: 35, darkvision: 60, proficiencyBonus: 2, passivePerception: 13 }

  /** The <dd> value that follows the <dt> with this label. */
  const valueOf = (label: string) => {
    const term = screen.queryAllByRole('term').find((dt) => dt.textContent === label)
    return term?.nextElementSibling?.textContent ?? 'not listed'
  }

  it('shows hit points and passive Perception as plain numbers', () => {
    render(<CoreStats sheet={elf} />)
    expect(valueOf('Hit points')).toBe('30')
    expect(valueOf('Passive Perception')).toBe('13')
  })

  it('shows the proficiency bonus with its sign', () => {
    render(<CoreStats sheet={elf} />)
    expect(valueOf('Proficiency bonus')).toBe('+2')
  })

  it('shows speed and darkvision in feet', () => {
    render(<CoreStats sheet={elf} />)
    expect(valueOf('Speed')).toBe('35 ft')
    expect(valueOf('Darkvision')).toBe('60 ft')
  })

  it('leaves darkvision out when the character has none', () => {
    render(<CoreStats sheet={{ ...elf, darkvision: 0 }} />)
    expect(valueOf('Speed')).toBe('35 ft')
    expect(valueOf('Darkvision')).toBe('not listed')
  })
})
