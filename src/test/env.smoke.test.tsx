import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('test environment', () => {
  it('renders into jsdom and jest-dom matchers work', () => {
    render(<p>hello env</p>)
    expect(screen.getByText('hello env')).toBeInTheDocument()
  })
})
