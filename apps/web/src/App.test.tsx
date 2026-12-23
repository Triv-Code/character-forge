import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from './App'

describe('App', () => {
  it('shows a value derived by the rules engine for each sample character', () => {
    render(<App />)
    const items = screen.getAllByRole('listitem').map((item) => item.textContent)
    // Expected HP is worked out by hand in the rules package's deriveCharacter tests.
    expect(items).toEqual([
      'Human Fighter: 12 HP',
      'Dwarf Fighter: 34 HP',
      'Wood Elf Fighter: 30 HP',
    ])
  })

  it('credits the SRD and links its license', () => {
    render(<App />)
    const footer = screen.getByRole('contentinfo') // the ARIA role of a page-level <footer>
    expect(footer.textContent).toContain('System Reference Document 5.2')
    const license = screen.getByRole('link', { name: /creativecommons/ })
    expect(license.getAttribute('href')).toBe(
      'https://creativecommons.org/licenses/by/4.0/legalcode',
    )
  })
})
