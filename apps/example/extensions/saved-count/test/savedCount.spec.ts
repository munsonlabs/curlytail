import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { withModules } from '@curlytail/core/editing'
import { unzipExtension, zipExtension } from '@curlytail/core/extensions'
import { developmentBridge, putOnPage } from 'example-bridge'
import type { Bridge } from 'example-bridge'
import { exampleKit } from 'example-kit'
import extension from '../saved-count.js'

const added = () => document.body.appendChild(document.createElement('example-saved-count'))

const shown = (element: HTMLElement) =>
  ['.count', '.label']
    .map((part) => element.shadowRoot!.querySelector(part)?.textContent ?? '')
    .join(' ')
    .trim()

afterEach(() => {
  delete globalThis.exampleBridge
  document.body.innerHTML = ''
})

describe('the saved count, from the page’s bridge', () => {
  it('shows how many the page’s bridge has saved, and follows each change the app tells it', async () => {
    const bridge = putOnPage(developmentBridge())
    bridge.toggleSave('ferry')
    const element = added()
    expect(shown(element)).toBe('1 saved')
    bridge.toggleSave('market')
    await Promise.resolve()
    expect(shown(element)).toBe('2 saved')
  })

  it('stops listening as it leaves the page', () => {
    const bridge = putOnPage(developmentBridge())
    const element = added()
    element.remove()
    bridge.receive({ type: 'saved', ids: ['ferry'] })
    expect(element.shadowRoot!.querySelector('.count')!.textContent).toBe('0')
  })

  it('draws nothing where the page has no bridge, or one without what it reads', () => {
    expect(added().shadowRoot!.innerHTML).toBe('')
    globalThis.exampleBridge = { saved: ['ferry'] } as unknown as Bridge
    expect(added().shadowRoot!.innerHTML).toBe('')
  })

  it('zips to a bundle the Extensions page takes, its block joining the example’s kit with no handle', async () => {
    const zip = zipExtension({ 'saved-count.js': readFileSync(join(import.meta.dirname, '..', 'saved-count.js')) })
    expect(unzipExtension(zip)).toMatchObject({ bundle: { manifest: { entry: 'saved-count.js', styles: [] } } })
    const { kit, added: joined, failed } = await withModules(exampleKit, ['saved-count.js'], async () => extension)
    expect([joined, failed]).toEqual([[{ url: 'saved-count.js', blocks: ['ExampleSavedCount'] }], []])
    expect(kit.blocks.ExampleSavedCount).toMatchObject({ group: 'Reader' })
    expect(kit.blocks.ExampleSavedCount!.handle).toBeUndefined()
  })
})
