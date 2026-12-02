import { describe, expect, it } from 'vitest'
import { resolveFamily } from './registry'

describe('resolveFamily', () => {
  it('recognizes every CSS generic keyword without registration', () => {
    const generics = [
      'sans-serif',
      'serif',
      'monospace',
      'cursive',
      'fantasy',
      'system-ui',
      'emoji',
    ]
    for (const generic of generics) {
      expect(resolveFamily(generic)).toBe(generic)
    }
  })

  it('reads generic keywords case-insensitively, as CSS does', () => {
    expect(resolveFamily('Sans-Serif')).toBe('Sans-Serif')
  })

  it('is null for an empty stack', () => {
    expect(resolveFamily('')).toBeNull()
  })
})
