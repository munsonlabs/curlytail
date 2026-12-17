import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import type { Definition, Publication } from '@curlytail/core'
import { createPublication, withExtensions } from '@curlytail/core/editing'

const METER = new URL('/test/browser/fixtures/acme-meter/', location.href).href
const kit = createKit({ id: 'news' })
const turnout: Definition = { version: 2, id: 'turnout', root: { id: 'meter', type: 'AcmeMeter', props: { label: 'Turnout', reading: 64 } } }

const serve = (files: Publication['files']) => async (url: URL) => {
  const text = files[url.pathname.split('/').slice(2).join('/')]
  return { ok: text !== undefined, status: text === undefined ? 404 : 200, json: async () => JSON.parse(text!) }
}

describe('an extension at an address, in a browser', () => {
  it('is loaded with its styles before its module, and a library’s widget draws its web component', async () => {
    const { kit: withMeter, added } = await withExtensions(kit, [METER])
    expect(added).toEqual([{ url: METER, blocks: ['AcmeMeter'] }])
    const { files } = createPublication(withMeter, [turnout], { extensions: [METER] })
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch: serve(files) })
    await library.load('turnout')
    const screen = await render(Widget, { props: { kit: library.kit.value, definitions: library.definitions.value, data: {} } })
    const meter = screen.getByText('Turnout: 64%')
    await expect.element(meter).toBeVisible()
    expect(getComputedStyle(meter.element()).color).toBe('rgb(0, 128, 0)')
    expect(document.querySelectorAll('link[data-curlytail-extension]')).toHaveLength(1)
  })
})
