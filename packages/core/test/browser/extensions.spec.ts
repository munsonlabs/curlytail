import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'
import { createKit, createLibraryLoader, Widget } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { createPublication, withExtensions } from '@curlytail/core/editing'
import { servedFiles } from '../fixtures'

const METER = new URL('/test/browser/fixtures/acme-meter/', location.href).href
const kit = createKit({ id: 'news' })
const turnout: Definition = { version: 2, id: 'turnout', root: { id: 'meter', type: 'AcmeMeter', props: { label: 'Turnout', reading: 64 } } }

describe('an extension at an address, in a browser', () => {
  it('is loaded with its styles before its module, and a library’s widget draws its web component', async () => {
    const { kit: withMeter, added } = await withExtensions(kit, [METER])
    expect(added).toEqual([{ url: METER, blocks: ['AcmeMeter'] }])
    const { files } = createPublication(withMeter, [turnout], { extensions: [METER] })
    const library = createLibraryLoader(kit, 'https://cdn.example.com/lib/index.json', { fetch: servedFiles(files).fetch })
    await library.load('turnout')
    const screen = await render(Widget, { props: { kit: library.kit.value, definitions: library.definitions.value, data: {} } })
    const meter = screen.getByText('Turnout: 64%')
    await expect.element(meter).toBeVisible()
    expect(getComputedStyle(meter.element()).color).toBe('rgb(0, 128, 0)')
    expect(document.querySelectorAll('link[data-curlytail-extension]')).toHaveLength(1)
  })
})
