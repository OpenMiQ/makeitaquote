import { describe, expect, it } from 'vitest'
import { cssFor } from '../__fixtures__/googleFonts'
import { fileNameFor, resolveGoogleFont } from './googleFonts'

function cssResponder(css: string, status = 200) {
  return async () => ({ ok: status < 400, status, text: async () => css })
}

describe('resolveGoogleFont', () => {
  it('asks for the bare family when only regular is wanted', async () => {
    let requested = ''
    await resolveGoogleFont('Dela Gothic One', {
      fetchCss: async (url) => {
        requested = url
        return { ok: true, status: 200, text: async () => cssFor('Dela Gothic One') }
      },
    })

    expect(requested).toBe('https://fonts.googleapis.com/css2?family=Dela+Gothic+One')
  })

  it('asks for specific weights when several are wanted', async () => {
    let requested = ''
    await resolveGoogleFont('Noto Sans JP', {
      weights: [700, 400],
      fetchCss: async (url) => {
        requested = url
        return { ok: true, status: 200, text: async () => cssFor('Noto Sans JP', [400, 700]) }
      },
    })

    expect(requested).toBe('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700')
  })

  it('reads the weight and style off each face', async () => {
    const faces = await resolveGoogleFont('Test', {
      weights: [400, 700],
      fetchCss: cssResponder(cssFor('Test', [400, 700])),
    })

    expect(faces.map((face) => face.weight)).toEqual([400, 700])
    expect(faces.every((face) => face.style === 'normal')).toBe(true)
  })

  it('drops duplicate urls from subset blocks', async () => {
    const duplicated = `${cssFor('Test')}\n${cssFor('Test')}`
    const faces = await resolveGoogleFont('Test', { fetchCss: cssResponder(duplicated) })

    expect(faces).toHaveLength(1)
  })

  it('throws when Google has no such family', async () => {
    await expect(resolveGoogleFont('Nope', { fetchCss: cssResponder('', 400) })).rejects.toThrow(
      /not available on Google Fonts/,
    )
  })

  it('throws when the css has no font file', async () => {
    await expect(
      resolveGoogleFont('Nope', { fetchCss: cssResponder('@font-face { }') }),
    ).rejects.toThrow(/no usable font file/)
  })
})

describe('fileNameFor', () => {
  it('includes the family, version and weight', () => {
    const name = fileNameFor({
      family: 'Dela Gothic One',
      weight: 700,
      style: 'normal',
      url: 'https://fonts.gstatic.com/s/delagothicone/v19/abc123.ttf',
    })

    expect(name).toContain('Dela-Gothic-One')
    expect(name).toContain('v19')
    expect(name).toContain('700')
    expect(name.endsWith('.ttf')).toBe(true)
  })

  it('changes when Google publishes a new version', () => {
    const face = { family: 'X', weight: 400, style: 'normal' as const }
    const v1 = fileNameFor({ ...face, url: 'https://fonts.gstatic.com/s/x/v1/a.ttf' })
    const v2 = fileNameFor({ ...face, url: 'https://fonts.gstatic.com/s/x/v2/a.ttf' })

    expect(v1).not.toBe(v2)
  })

  it('marks italic faces', () => {
    const name = fileNameFor({
      family: 'X',
      weight: 400,
      style: 'italic',
      url: 'https://fonts.gstatic.com/s/x/v1/a.ttf',
    })

    expect(name).toContain('italic')
  })
})
