import type { SheetFeature } from '@character-forge/rules'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { FeatureList } from './FeatureList'

describe('FeatureList', () => {
  const features: SheetFeature[] = [
    { source: 'class', name: 'Second Wind', description: 'Regain some hit points.' },
    { source: 'class', name: 'Action Surge', description: 'Take one more action.' },
  ]

  it('uses the title as its heading', () => {
    render(<FeatureList title="Class features" features={features} />)
    expect(screen.queryByRole('heading', { level: 3, name: 'Class features' })).not.toBeNull()
  })

  it('lists each feature by name, in the order given', () => {
    render(<FeatureList title="Class features" features={features} />)
    const names = screen.queryAllByRole('term').map((dt) => dt.textContent)
    expect(names).toEqual(['Second Wind', 'Action Surge'])
  })

  it('follows each name with its description', () => {
    render(<FeatureList title="Class features" features={features} />)
    const descriptions = screen
      .queryAllByRole('term')
      .map((dt) => dt.nextElementSibling?.textContent)
    expect(descriptions).toEqual(['Regain some hit points.', 'Take one more action.'])
  })
})
