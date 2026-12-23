import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from './App'

describe('App', () => {
  it('shows a sheet for each sample character', () => {
    render(<App />)
    const names = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(names).toEqual(['Human Fighter', 'Dwarf Fighter', 'Wood Elf Fighter'])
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
