import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { characters } from '../data'
import { CharacterPicker } from './CharacterPicker'

describe('CharacterPicker', () => {
  const picker = () => screen.getByRole<HTMLSelectElement>('combobox', { name: /^Character/ })

  it('offers every character by name', () => {
    render(
      <CharacterPicker characters={characters} selectedId="human-fighter" onSelect={vi.fn()} />,
    )
    const names = screen.queryAllByRole('option').map((option) => option.textContent)
    expect(names).toEqual(['Human Fighter', 'Dwarf Fighter', 'Wood Elf Fighter'])
  })

  it('shows the selected character', () => {
    render(
      <CharacterPicker characters={characters} selectedId="dwarf-fighter" onSelect={vi.fn()} />,
    )
    expect(picker().value).toBe('dwarf-fighter')
  })

  it('reports the id of the character the user picks', () => {
    const onSelect = vi.fn()
    render(
      <CharacterPicker characters={characters} selectedId="human-fighter" onSelect={onSelect} />,
    )
    fireEvent.change(picker(), { target: { value: 'wood-elf-fighter' } })
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('wood-elf-fighter')
  })
})
