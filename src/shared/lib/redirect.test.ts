import { describe, it, expect } from 'vitest'
import { safeRedirectTarget } from './redirect'

describe('safeRedirectTarget', () => {
  it('returns an app-relative path unchanged', () => {
    expect(safeRedirectTarget('/todos?status=active')).toBe(
      '/todos?status=active',
    )
  })
  it('falls back to /dashboard for undefined', () => {
    expect(safeRedirectTarget(undefined)).toBe('/dashboard')
  })
  it('rejects protocol-relative URLs', () => {
    expect(safeRedirectTarget('//evil.com')).toBe('/dashboard')
  })
  it('rejects absolute external URLs', () => {
    expect(safeRedirectTarget('http://evil.com')).toBe('/dashboard')
  })
  it('rejects /login to avoid a loop', () => {
    expect(safeRedirectTarget('/login')).toBe('/dashboard')
  })
})
