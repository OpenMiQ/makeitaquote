import { describe, expect, it } from 'vitest'
import { parseMfm, stripMfm } from './mfm'

describe('stripMfm', () => {
  describe('decoration functions', () => {
    it('unwraps one, dropping the function name', () => {
      expect(stripMfm('$[jelly ぷりん]')).toBe('ぷりん')
    })
  })

  describe('links', () => {
    // Unlike Discord, MFM really does render these as links, so the label is what a reader saw and the URL is the part to drop.
    it('keeps the label and drops the url', () => {
      expect(stripMfm('[Misskey](https://misskey.io)')).toBe('Misskey')
    })
  })

  describe('verbatim content', () => {
    it('keeps MFM inside inline code', () => {
      expect(stripMfm('`$[jelly x]`')).toBe('$[jelly x]')
    })

    it('keeps MFM inside a code block', () => {
      expect(stripMfm('```\n$[jelly x]\n```')).toBe('$[jelly x]')
    })

    it('unwraps maths without touching what is inside', () => {
      expect(stripMfm('\\(x^2\\)')).toBe('x^2')
    })
  })

  describe('corners the reference parser settles', () => {
    it('keeps the line break where a block meets its neighbour', () => {
      // The parser treats that newline as block syntax and consumes it; putting it back is what keeps two lines from running together.
      expect(stripMfm('あ\n<center>ね</center>')).toBe('あ\nね')
      expect(stripMfm('> q\nあ')).toBe('q\nあ')
    })

    it('leaves a newline inside one paragraph exactly as it was', () => {
      expect(stripMfm('あ\nい')).toBe('あ\nい')
    })

    it('keeps a bare url, bracketed or not', () => {
      expect(stripMfm('MFM https://misskey.io です')).toBe('MFM https://misskey.io です')
      expect(stripMfm('<https://misskey.io>')).toBe('https://misskey.io')
    })
  })

  describe('left alone on purpose', () => {
    it('keeps custom emoji for the emoji layer to draw', () => {
      expect(stripMfm(':blobcat:')).toBe(':blobcat:')
    })

    it('keeps mentions — MFM writes those as the readable name already', () => {
      expect(stripMfm('@otoneko@misskey.example')).toBe('@otoneko@misskey.example')
      expect(stripMfm('@otoneko')).toBe('@otoneko')
    })

    it('keeps hashtags', () => {
      expect(stripMfm('#tag')).toBe('#tag')
    })
  })
})

describe('parseMfm', () => {
  it('leaves plain text as one unstyled run', () => {
    expect(parseMfm('nothing to style')).toEqual([{ value: 'nothing to style' }])
  })

  it('tags bold, italic and strike from markdown-style markers', () => {
    expect(parseMfm('**bold**')).toEqual([{ value: 'bold', style: { bold: true } }])
    expect(parseMfm('*italic*')).toEqual([{ value: 'italic', style: { italic: true } }])
    expect(parseMfm('~~strike~~')).toEqual([{ value: 'strike', style: { strikethrough: true } }])
  })

  it('styles a mention, hashtag, url or inline code inside bold like the text around it', () => {
    expect(parseMfm('**hi @alice #tag https://example.com `x`**')).toEqual([
      { value: 'hi @alice #tag https://example.com x', style: { bold: true } },
    ])
  })

  it('combines nested styles', () => {
    expect(parseMfm('**bold $[fn *and italic*]**')).toEqual([
      { value: 'bold ', style: { bold: true } },
      { value: 'and italic', style: { bold: true, italic: true } },
    ])
  })

  it('mixes styled and plain runs, in order', () => {
    expect(parseMfm('normal **bold** normal')).toEqual([
      { value: 'normal ' },
      { value: 'bold', style: { bold: true } },
      { value: ' normal' },
    ])
  })

  it('keeps <small>/<center> structural rather than styled — size/layout is deferred', () => {
    expect(parseMfm('<small>x</small>')).toEqual([{ value: 'x' }])
    expect(parseMfm('<center>x</center>')).toEqual([{ value: 'x' }])
  })

  it('keeps a custom emoji shortcode as an unstyled run for the emoji layer', () => {
    expect(parseMfm(':blobcat:')).toEqual([{ value: ':blobcat:' }])
  })
})
