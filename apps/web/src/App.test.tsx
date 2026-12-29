import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { App } from './App'

describe('App', () => {
  /** The name on each sheet shown. */
  const sheets = () => screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)

  it('starts with only the first character', () => {
    render(<App />)
    expect(sheets()).toEqual(['Human Fighter'])
  })

  it('switches to the character the user picks', () => {
    render(<App />)
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'dwarf-fighter' } })
    expect(sheets()).toEqual(['Dwarf Fighter'])
  })

  it('lets the user choose a theme', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Light'))
    expect(document.documentElement.dataset.theme).toBe('light')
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
