import { describe, expect, it } from 'vitest'
import { createCanvas } from './canvasFactory'
import { cssFontFamily, fontString } from './fontString'

describe('fontString', () => {
  it('omits a normal weight', () => {
    expect(fontString('normal', 32, 'Noto Sans JP')).toBe('32px "Noto Sans JP"')
  })

  it('includes a keyword weight', () => {
    expect(fontString('bold', 32, 'Noto Sans JP')).toBe('bold 32px "Noto Sans JP"')
  })

  it('includes a numeric weight', () => {
    expect(fontString(700, 32, 'Noto Sans JP')).toBe('700 32px "Noto Sans JP"')
  })

  it('omits italic by default', () => {
    expect(fontString('normal', 32, 'Noto Sans JP')).toBe('32px "Noto Sans JP"')
  })

  it('prefixes italic before the weight, in CSS shorthand order', () => {
    expect(fontString('bold', 32, 'Noto Sans JP', true)).toBe('italic bold 32px "Noto Sans JP"')
  })

  it('prefixes italic even with a normal weight', () => {
    expect(fontString('normal', 32, 'Noto Sans JP', true)).toBe('italic 32px "Noto Sans JP"')
  })

  it('prefixes italic before a numeric weight', () => {
    expect(fontString(700, 32, 'Noto Sans JP', true)).toBe('italic 700 32px "Noto Sans JP"')
  })

  it('quotes every family in a stack', () => {
    expect(fontString('normal', 32, 'M PLUS Rounded 1c, Noto Sans JP, sans-serif')).toBe(
      '32px "M PLUS Rounded 1c", "Noto Sans JP", sans-serif',
    )
  })
})

describe('cssFontFamily', () => {
  it('quotes a family that is not a valid CSS identifier', () => {
    expect(cssFontFamily('M PLUS Rounded 1c')).toBe('"M PLUS Rounded 1c"')
  })

  it('leaves generic keywords unquoted, in any case', () => {
    expect(cssFontFamily('serif, Sans-Serif, monospace, system-ui')).toBe(
      'serif, Sans-Serif, monospace, system-ui',
    )
  })

  it('keeps already-quoted families as written, commas included', () => {
    expect(cssFontFamily(`"Foo, Bar", 'Baz', Qux`)).toBe(`"Foo, Bar", 'Baz', "Qux"`)
  })

  it('escapes quotes and backslashes inside a family', () => {
    expect(cssFontFamily('A"B\\C')).toBe('"A\\"B\\\\C"')
  })

  it('drops empty entries and surrounding whitespace', () => {
    expect(cssFontFamily(' Noto Sans JP ,, sans-serif ')).toBe('"Noto Sans JP", sans-serif')
  })
})

describe('fontString on a real canvas', () => {
  // A ctx.font value the parser rejects is silently ignored, so read it back: any family name a user or the catalogue can supply must stick.
  it.each([
    'M PLUS Rounded 1c, Noto Sans JP, sans-serif',
    'M PLUS 1p',
    'DotGothic16',
    "O'Brien Sans",
    '2nd Custom Font',
    'sans-serif',
  ])('is accepted by ctx.font for %s', (family) => {
    const ctx = createCanvas(1, 1).getContext('2d')
    ctx.font = '7px serif'
    ctx.font = fontString('bold', 32, family, true)
    expect(ctx.font).not.toBe('7px serif')
    expect(ctx.font).toContain('32px')
  })
})
