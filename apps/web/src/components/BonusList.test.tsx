import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { BonusList, type Bonus } from './BonusList'

describe('BonusList', () => {
  const bonuses: Bonus[] = [
    { id: 'arcana', label: 'Arcana', modifier: -1, proficient: false },
    { id: 'stealth', label: 'Stealth', modifier: 5, proficient: true },
  ]

  it('uses the title as its heading', () => {
    render(<BonusList title="Skills" bonuses={bonuses} />)
    expect(screen.queryByRole('heading', { level: 3, name: 'Skills' })).not.toBeNull()
  })

  it('lists each bonus with its signed modifier, in the order given', () => {
    render(<BonusList title="Skills" bonuses={bonuses} />)
    const [arcana, stealth, ...rest] = screen.getAllByRole('listitem')
    expect(arcana?.textContent).toContain('Arcana')
    expect(arcana?.textContent).toContain('-1')
    expect(stealth?.textContent).toContain('Stealth')
    expect(stealth?.textContent).toContain('+5')
    expect(rest).toEqual([])
  })

  it('marks only the proficient rows, in a way screen readers can announce', () => {
    render(<BonusList title="Skills" bonuses={bonuses} />)
    const marked = screen
      .getAllByRole('listitem')
      .filter((row) => within(row).queryByRole('img', { name: 'Proficient' }))
    expect(marked).toHaveLength(1)
    expect(marked[0]?.textContent).toContain('Stealth')
  })
})
