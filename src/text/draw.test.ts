import { beforeEach, describe, expect, it } from 'vitest'
import { createCanvas } from '../render/canvasFactory'
import { fontString } from '../render/fontString'
import { resetBoldDetectionForTests, resolvedWeight, syntheticBoldWidth } from '../render/textStyle'
import { type DrawLineOptions, measureLine } from './draw'
import type { Line } from './wrap'

function context() {
  return createCanvas(200, 100).getContext('2d')
}

function options(overrides: Partial<DrawLineOptions> = {}): DrawLineOptions {
  return {
    fontSize: 40,
    sideMarginRatio: 0,
    topMarginRatio: 0,
    images: new Map(),
    onMissing: 'ignore',
    baseWeight: 'normal',
    family: 'sans-serif',
    ...overrides,
  }
}

beforeEach(() => {
  resetBoldDetectionForTests()
})

/** The whole line's width, the way the pipeline sums it for alignment. */
function lineWidth(...args: Parameters<typeof measureLine>): number {
  return measureLine(...args).reduce((total, width) => total + width, 0)
}

describe('measureLine', () => {
  it('measures a missing emoji as its raw fallback text when onMissing is text', () => {
    const ctx = context()
    const line: Line = [
      { kind: 'text', value: 'hi ' },
      {
        kind: 'emoji',
        source: 'discord',
        url: 'https://cdn.discordapp.com/emojis/123.png',
        id: '123',
        name: 'blob',
        animated: false,
        raw: '<:blob:123>',
      },
    ]
    const opts = options({ onMissing: 'text' })

    const width = lineWidth(ctx, line, opts)

    let cursor = 0
    cursor += ctx.measureText('hi ').width
    cursor += ctx.measureText('<:blob:123>').width

    expect(width).toBeCloseTo(cursor)
  })

  it('includes the synthetic-bold stroke width in a bold segment measurement', () => {
    const ctx = context()
    const opts = options()
    const weight = resolvedWeight(opts.baseWeight, true)

    // The same primitives applyFont() uses internally, so this is an independent check of measureLine()'s formula rather than a tautology.
    ctx.font = fontString(weight, opts.fontSize, opts.family, false)
    const stroke = syntheticBoldWidth(ctx, weight, opts.family, opts.fontSize)
    const textWidth = ctx.measureText('bold text').width

    const [width] = measureLine(
      ctx,
      [{ kind: 'text', value: 'bold text', style: { bold: true } }],
      opts,
    )

    expect(width).toBeCloseTo(textWidth + stroke)
  })

  it('gives a missing emoji no width when onMissing is ignore', () => {
    const ctx = context()
    const line: Line = [
      { kind: 'text', value: 'a' },
      {
        kind: 'emoji',
        source: 'discord',
        url: 'https://cdn.discordapp.com/emojis/123.png',
        id: '123',
        name: 'blob',
        animated: false,
        raw: '<:blob:123>',
      },
      { kind: 'text', value: 'b' },
    ]
    const opts = options({ onMissing: 'ignore' })

    const width = lineWidth(ctx, line, opts)
    const expected = ctx.measureText('a').width + ctx.measureText('b').width

    expect(width).toBeCloseTo(expected)
  })
})
