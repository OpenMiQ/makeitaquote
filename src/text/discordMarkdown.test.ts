import { describe, expect, it } from 'vitest'
import { parseDiscordMarkdown, stripDiscordMarkdown } from './discordMarkdown'
import { segmentStyledText } from './segment'

describe('parseDiscordMarkdown', () => {
  it('leaves plain text as one unstyled run', () => {
    expect(parseDiscordMarkdown('nothing to style')).toEqual([{ value: 'nothing to style' }])
  })

  it('tags bold, italic, underline and strikethrough', () => {
    expect(parseDiscordMarkdown('**bold**')).toEqual([{ value: 'bold', style: { bold: true } }])
    expect(parseDiscordMarkdown('*italic*')).toEqual([{ value: 'italic', style: { italic: true } }])
    expect(parseDiscordMarkdown('__underline__')).toEqual([
      { value: 'underline', style: { underline: true } },
    ])
    expect(parseDiscordMarkdown('~~strike~~')).toEqual([
      { value: 'strike', style: { strikethrough: true } },
    ])
  })

  it('tags the combined bold-italic marker with both flags', () => {
    expect(parseDiscordMarkdown('***bold italic***')).toEqual([
      { value: 'bold italic', style: { bold: true, italic: true } },
    ])
  })

  it('combines nested styles', () => {
    expect(parseDiscordMarkdown('**bold _and italic_**')).toEqual([
      { value: 'bold ', style: { bold: true } },
      { value: 'and italic', style: { bold: true, italic: true } },
    ])
  })

  it('mixes styled and plain runs, in order', () => {
    expect(parseDiscordMarkdown('normal **bold** normal')).toEqual([
      { value: 'normal ' },
      { value: 'bold', style: { bold: true } },
      { value: ' normal' },
    ])
  })

  it('keeps markdown inside a code span literal and unstyled', () => {
    expect(parseDiscordMarkdown('`**not bold**`')).toEqual([{ value: '**not bold**' }])
  })

  it('strips markdown nested inside a masked link label', () => {
    expect(parseDiscordMarkdown('[**bold** label](https://example.com)')).toEqual([
      { value: 'bold', style: { bold: true } },
      { value: ' label' },
    ])
  })

  it('reveals a spoiler as plain, unstyled text', () => {
    expect(parseDiscordMarkdown('||spoiler||')).toEqual([{ value: 'spoiler' }])
  })

  it('keeps a custom emoji bracketed, not stripped to its bare shortcode:id', () => {
    expect(parseDiscordMarkdown('<:blob_x:1245750752115167293>')).toEqual([
      { value: '<:blob_x:1245750752115167293>' },
    ])
    expect(parseDiscordMarkdown('<a:spin:123456789012345678>')).toEqual([
      { value: '<a:spin:123456789012345678>' },
    ])
  })

  it('keeps a mention bracketed, not stripped to its bare id', () => {
    expect(parseDiscordMarkdown('<@123456789012345678>')).toEqual([
      { value: '<@123456789012345678>' },
    ])
    expect(parseDiscordMarkdown('<@!123456789012345678>')).toEqual([
      { value: '<@!123456789012345678>' },
    ])
    expect(parseDiscordMarkdown('<@&123456789012345678>')).toEqual([
      { value: '<@&123456789012345678>' },
    ])
    expect(parseDiscordMarkdown('<#123456789012345678>')).toEqual([
      { value: '<#123456789012345678>' },
    ])
  })

  it('keeps a custom emoji bracketed within stripDiscordMarkdown too', () => {
    expect(stripDiscordMarkdown('<:blob_x:1245750752115167293> hi')).toBe(
      '<:blob_x:1245750752115167293> hi',
    )
  })

  it('resolves to an actual emoji segment once fed through segmentStyledText, matching the raw path', () => {
    const raw = segmentStyledText([{ value: '<:blob_x:1245750752115167293> hi' }])
    const viaDiscordMode = segmentStyledText(
      parseDiscordMarkdown('<:blob_x:1245750752115167293> hi'),
    )

    expect(viaDiscordMode).toEqual(raw)
    expect(viaDiscordMode[0]).toMatchObject({ kind: 'emoji', source: 'discord' })
  })
})
