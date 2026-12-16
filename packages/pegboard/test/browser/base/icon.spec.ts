import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { h } from 'vue'
import { override, register, unregister } from '@munsonlabs/sigil'
import BaseIcon from '@/components/base/BaseIcon/BaseIcon.vue'
import { addLucideIcons } from '@/components/base/BaseIcon/scripts/lucideLibrary'
import { mountInApp } from '../mount'

const svg = (mark: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle data-${mark}="" cx="12" cy="12" r="9"/></svg>`
const drawn = (id: string) => document.getElementById(id)!

afterEach(() => {
  override('moon', null, { library: 'lucide' })
  unregister('brand')
  unregister('simple-icons')
  vi.restoreAllMocks()
})

describe('BaseIcon', () => {
  it('draws a name written either way, 1em square, unseen by a screen reader', async () => {
    await mountInApp(() => [
      h(BaseIcon, { name: 'i-lucide-moon', id: 'dashed' }),
      h(BaseIcon, { name: 'lucide:moon', id: 'colon', style: 'font-size: 20px' }),
    ])
    await expect.poll(() => document.querySelectorAll('svg.base-icon path').length).toBeGreaterThan(0)
    expect(drawn('dashed').innerHTML).toBe(drawn('colon').innerHTML)
    expect(drawn('dashed').getAttribute('aria-hidden')).toBe('true')
    expect(drawn('colon').getBoundingClientRect()).toMatchObject({ width: 20, height: 20 })
  })

  it('draws pegboard’s own icons on their first frame', async () => {
    await mountInApp(() => h(BaseIcon, { name: 'i-lucide-undo-2', id: 'undo' }))
    expect(drawn('undo').tagName.toLowerCase()).toBe('svg')
    expect(drawn('undo').querySelector('path')).not.toBeNull()
  })

  it('swaps one of pegboard’s icons for an override, while it’s drawn, and back', async () => {
    await mountInApp(() => h(BaseIcon, { name: 'i-lucide-moon', id: 'moon' }))
    const pegboards = drawn('moon').innerHTML
    override('moon', svg('swapped'), { library: 'lucide' })
    await expect.poll(() => drawn('moon').querySelector('[data-swapped]')).not.toBeNull()
    override('moon', null, { library: 'lucide' })
    await expect.poll(() => drawn('moon').innerHTML).toBe(pegboards)
  })

  it('draws an app’s own library, and finds a hyphenated one once it’s registered', async () => {
    await mountInApp(() => [h(BaseIcon, { name: 'i-brand-mark', id: 'mark' }), h(BaseIcon, { name: 'i-simple-icons-github', id: 'github' })])
    void register('brand', { icons: { mark: svg('brand') } })
    void register('simple-icons', { resolveSync: ({ name }) => ({ tag: 'span', html: svg(name) }) })
    await expect.poll(() => drawn('mark').querySelector('[data-brand]')).not.toBeNull()
    await expect.poll(() => drawn('github').querySelector('[data-github]')).not.toBeNull()
  })

  it('adds Lucide icons beside pegboard’s, keeping its own', async () => {
    await mountInApp(() => [h(BaseIcon, { name: 'i-lucide-rocket', id: 'rocket' }), h(BaseIcon, { name: 'i-lucide-moon', id: 'moon' })])
    addLucideIcons({ rocket: svg('rocket') })
    await expect.poll(() => drawn('rocket').querySelector('[data-rocket]')).not.toBeNull()
    expect(drawn('moon').querySelector('path')).not.toBeNull()
  })

  it('draws an empty square for a name nobody registered, and fetches nothing', async () => {
    const fetched = vi.spyOn(window, 'fetch')
    await mountInApp(() => [h(BaseIcon, { name: 'i-lucide-not-bundled', id: 'unbundled' }), h(BaseIcon, { name: 'i-nowhere-thing', id: 'nowhere' })])
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(fetched).not.toHaveBeenCalled()
    for (const id of ['unbundled', 'nowhere']) {
      expect(drawn(id).tagName.toLowerCase()).toBe('svg')
      expect(drawn(id).childElementCount).toBe(0)
    }
  })
})
