import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MiQ } from '../core/MiQ'
import { resetAutoloadForTests } from '../font/autoload'
import { coveringStack } from './glyphs'

// No font file ships with the tests, so which families the quote falls back to is only observable as what the pipeline hands to coveringStack.
vi.mock('./glyphs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./glyphs')>()
  return { ...actual, coveringStack: vi.fn(actual.coveringStack) }
})

let cacheDir: string

beforeEach(async () => {
  resetAutoloadForTests()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  cacheDir = await mkdtemp(join(tmpdir(), 'miq-fallback-test-'))
})

afterEach(async () => {
  vi.restoreAllMocks()
  await rm(cacheDir, { recursive: true, force: true })
})

it('falls back to the families autoFont was told to fetch', async () => {
  const miq = new MiQ({ autoFont: { online: false, cacheDir, families: ['Noto Sans KR'] } })

  await miq.setText('안녕하세요').render()

  const fallbacks = vi.mocked(coveringStack).mock.calls.at(-1)?.[2]
  expect(fallbacks).toContain('Noto Sans KR')
})
