import { describe, expect, it } from 'vitest'
import {
  ALL_COLOR_THEME_CATALOGUE,
  COLOR_THEME_ALIASES,
  CUSTOM_COLOR_THEME_ALIASES,
  CUSTOM_COLOR_THEME_CATALOGUE,
  colorThemeGradient,
  colorThemeTextBase,
  resolveColorTheme,
} from './colorThemes'

describe('CUSTOM_COLOR_THEME_CATALOGUE', () => {
  it('gives every alias at least 4 characters', () => {
    for (const theme of CUSTOM_COLOR_THEME_CATALOGUE) {
      if (theme.alias !== null) expect(theme.alias.length).toBeGreaterThanOrEqual(4)
    }
  })
})

describe('ALL_COLOR_THEME_CATALOGUE', () => {
  it('has no duplicate keys across both catalogues', () => {
    const keys = ALL_COLOR_THEME_CATALOGUE.map((theme) => theme.key)
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('CUSTOM_COLOR_THEME_ALIASES', () => {
  it('shares no alias with COLOR_THEME_ALIASES', () => {
    const officialAliases = new Set(Object.keys(COLOR_THEME_ALIASES))
    for (const alias of Object.keys(CUSTOM_COLOR_THEME_ALIASES)) {
      expect(officialAliases.has(alias)).toBe(false)
    }
  })
})

describe('resolveColorTheme', () => {
  it('resolves an alias', () => {
    expect(resolveColorTheme('mb')).toBe('midnight_blurple')
  })

  it('is case-insensitive for aliases', () => {
    expect(resolveColorTheme('MB')).toBe('midnight_blurple')
  })

  it('accepts the exact key', () => {
    expect(resolveColorTheme('midnight_blurple')).toBe('midnight_blurple')
  })

  it('accepts the key with underscores dropped', () => {
    expect(resolveColorTheme('midnightblurple')).toBe('midnight_blurple')
  })

  it('is case-insensitive for keys', () => {
    expect(resolveColorTheme('MIDNIGHT_BLURPLE')).toBe('midnight_blurple')
  })

  it('is undefined for anything neither table recognizes', () => {
    expect(resolveColorTheme('not-a-theme')).toBeUndefined()
    expect(resolveColorTheme('')).toBeUndefined()
  })

  it('resolves a custom catalogue alias and key too', () => {
    expect(resolveColorTheme('tokyo')).toBe('tokyo_night')
    expect(resolveColorTheme('tokyo_night')).toBe('tokyo_night')
  })
})

describe('colorThemeGradient', () => {
  it('builds a diagonal linear backgroundGradient from the two stops', () => {
    expect(colorThemeGradient('midnight_blurple')).toEqual({
      type: 'linear',
      direction: 'diagonal',
      stops: [
        ['#4550BD', 0],
        ['#151738', 1],
      ],
    })
  })

  it('is undefined for an unresolved key', () => {
    expect(colorThemeGradient('not-a-theme')).toBeUndefined()
  })

  it('works for a custom catalogue key too', () => {
    expect(colorThemeGradient('tokyo_night')).toEqual({
      type: 'linear',
      direction: 'diagonal',
      stops: [
        ['#1A1B26', 0],
        ['#565F89', 1],
      ],
    })
  })
})

describe('colorThemeTextBase', () => {
  it('is dark for a rich gradient', () => {
    expect(colorThemeTextBase('midnight_blurple')).toBe('dark')
  })

  it('is light for a pale gradient', () => {
    expect(colorThemeTextBase('mint_apple')).toBe('light')
  })

  it('is undefined for an unresolved key', () => {
    expect(colorThemeTextBase('not-a-theme')).toBeUndefined()
  })

  it('works for a custom catalogue key too', () => {
    expect(colorThemeTextBase('tokyo_night')).toBe('dark')
    expect(colorThemeTextBase('arctic_blue')).toBe('light')
  })
})
