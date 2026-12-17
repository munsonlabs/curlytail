import { afterEach, describe, expect, it } from 'vite-plus/test'
import * as vue from 'vue'
import * as app from '@curlytail/core'
import * as editing from '@curlytail/core/editing'
import { SHARED_KEY, SHARED_MODULES, shareModules } from '@curlytail/core/shared'
import manifest from '../package.json'

type Page = typeof globalThis & { [SHARED_KEY]?: { load(id: string): Promise<object> } }
const page = globalThis as Page

afterEach(() => delete page[SHARED_KEY])

describe('sharing the page’s modules', () => {
  it('names Vue and each of Curlytail’s entries', () => {
    expect(SHARED_MODULES).toEqual([
      'vue',
      '@curlytail/core',
      '@curlytail/core/editing',
      '@curlytail/core/definitions',
      '@curlytail/core/layout',
      '@curlytail/core/icon',
      '@curlytail/core/extensions',
      '@curlytail/core/video',
      '@curlytail/core/embeds',
      '@curlytail/core/forms',
      '@curlytail/core/starter',
      '@curlytail/core/element',
    ])
  })

  it('names every module entry of core but the one that shares them, so a new entry is shared once it’s listed', () => {
    const entries = Object.keys(manifest.exports).filter((entry) => entry !== './shared' && !entry.endsWith('.css'))
    const names = entries.map((entry) => `@curlytail/core${entry.slice(1)}`)
    expect(SHARED_MODULES.filter((id) => id !== 'vue')).toEqual(names)
  })

  it('gives a build made without them the page’s own copy of each', async () => {
    shareModules()
    expect(await page[SHARED_KEY]!.load('vue')).toBe(vue)
    expect(await page[SHARED_KEY]!.load('@curlytail/core')).toBe(app)
    expect(await page[SHARED_KEY]!.load('@curlytail/core/editing')).toBe(editing)
  })

  it('keeps the first copy shared, however often it’s called', () => {
    const first = { load: async () => ({}) }
    page[SHARED_KEY] = first
    shareModules()
    expect(page[SHARED_KEY]).toBe(first)
  })

  it('says a module it doesn’t share isn’t', async () => {
    shareModules()
    await expect(page[SHARED_KEY]!.load('lodash')).rejects.toThrow("lodash isn't shared")
  })
})
