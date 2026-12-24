import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CheckList, type Check } from './CheckList'

describe('CheckList', () => {
  const checks: Check[] = [
    { id: 'arcana', label: 'Arcana (Int)', modifier: -1, proficient: false },
    { id: 'stealth', label: 'Stealth (Dex)', modifier: 5, proficient: true },
  ]

  it('uses the title as its heading', () => {
    render(<CheckList title="Skills" checks={checks} />)
    expect(screen.queryByRole('heading', { level: 3, name: 'Skills' })).not.toBeNull()
  })

  it('lists each check with its signed modifier, in the order given', () => {
    render(<CheckList title="Skills" checks={checks} />)
    const [arcana, stealth, ...rest] = screen.getAllByRole('listitem')
    expect(arcana?.textContent).toContain('Arcana (Int)')
    expect(arcana?.textContent).toContain('-1')
    expect(stealth?.textContent).toContain('Stealth (Dex)')
    expect(stealth?.textContent).toContain('+5')
    expect(rest).toEqual([])
  })

  it('marks only the proficient checks, in a way screen readers can announce', () => {
    render(<CheckList title="Skills" checks={checks} />)
    const marked = screen
      .getAllByRole('listitem')
      .filter((row) => within(row).queryByRole('img', { name: 'Proficient' }))
    expect(marked).toHaveLength(1)
    expect(marked[0]?.textContent).toContain('Stealth')
  })
})
