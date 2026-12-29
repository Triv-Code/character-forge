import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { ThemePicker } from './ThemePicker'

describe('ThemePicker', () => {
  const pick = (name: string) => fireEvent.click(screen.getByText(name))
  const isPicked = (name: string) => screen.getByLabelText<HTMLInputElement>(name).checked
  const shown = () => document.documentElement.dataset.theme

  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  it.each([
    ['Light', 'light'],
    ['Dark', 'dark'],
  ])('shows and saves %s when the user picks it', (name, theme) => {
    render(<ThemePicker />)
    pick(name)
    expect(isPicked(name)).toBe(true)
    expect(shown()).toBe(theme)
    expect(localStorage.getItem('theme')).toBe(theme)
  })

  it('goes back to following the device when the user picks System', () => {
    document.documentElement.dataset.theme = 'light'
    render(<ThemePicker />)
    pick('System')
    expect(isPicked('System')).toBe(true)
    expect(shown()).toBeUndefined()
  })

  it.each([
    ['Light', 'light'],
    ['Dark', 'dark'],
  ])('starts on %s when the page is already showing it', (name, theme) => {
    document.documentElement.dataset.theme = theme
    render(<ThemePicker />)
    expect(isPicked(name)).toBe(true)
  })

  it('starts on System when nothing is saved', () => {
    render(<ThemePicker />)
    expect(isPicked('System')).toBe(true)
  })
})
