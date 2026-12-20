import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { withModules } from '@curlytail/core/editing'
import { unzipExtension, zipExtension } from '@curlytail/core/extensions'
import { developmentBridge } from 'example-bridge'
import type { Story } from 'example-bridge'
import { exampleKit } from 'example-kit'
import extension from '../saved-stories.js'

const STORIES: Story[] = [
  { id: 'ferry', kind: 'news', headline: 'Night ferry returns for the summer', section: 'Waterfront', image: 'https://example.com/ferry.jpg' },
  { id: 'market', kind: 'news', headline: '<b>Fish market</b> reopens', section: 'Town' },
]

function aReader(saved: string[]) {
  const tracked: [string, unknown][] = []
  const bridge = developmentBridge({ stories: STORIES, track: (name, detail) => tracked.push([name, detail]) })
  saved.forEach((id) => bridge.toggleSave(id))
  return { bridge, tracked }
}

async function drawn(context: unknown) {
  const { kit } = await withModules(exampleKit, ['saved-stories.js'], async () => extension)
  const definition = { version: 2, id: 'saved', root: { id: 'saved', type: 'ExampleSavedStories', props: { heading: 'Kept' } } }
  const element = mount(Widget, { props: { kit, definition, context }, attachTo: document.body }).get('example-saved-stories').element
  return element.shadowRoot!
}

enableAutoUnmount(afterEach)

const headlines = (shadow: ShadowRoot) => [...shadow.querySelectorAll('.headline')].map((headline) => headline.textContent)

describe('the saved stories, through Curlytail’s handle', () => {
  it('lists what the reader saved, its headline and section as text, never as the page’s HTML', async () => {
    const shadow = await drawn(aReader(['ferry', 'market']).bridge)
    expect(headlines(shadow)).toEqual(['Night ferry returns for the summer', '<b>Fish market</b> reopens'])
    expect(shadow.querySelector('b')).toBeNull()
    expect([shadow.querySelector('.heading')!.textContent, shadow.querySelector('.count')!.textContent]).toEqual(['Kept', '2 saved'])
    expect(shadow.querySelectorAll('img')).toHaveLength(1)
  })

  it('draws again as the reader saves and unsaves anywhere in the app', async () => {
    const { bridge } = aReader([])
    const shadow = await drawn(bridge)
    expect(shadow.querySelector('.empty')).not.toBeNull()
    bridge.toggleSave('market')
    await flushPromises()
    expect(headlines(shadow)).toEqual(['<b>Fish market</b> reopens'])
  })

  it('unsaves through the kit’s action, past its paywall guard and heard by its analytics', async () => {
    const { bridge, tracked } = aReader(['ferry', 'market'])
    const shadow = await drawn(bridge)
    shadow.querySelector<HTMLButtonElement>('.unsave')!.click()
    await flushPromises()
    expect([...bridge.saved]).toEqual(['market'])
    expect(headlines(shadow)).toEqual(['<b>Fish market</b> reopens'])
    expect(tracked).toContainEqual(['story-tapped', expect.objectContaining({ widget: 'saved', action: 'actions.unsave', blocked: false })])
  })

  it('has nothing saved to show where it’s given no handle', () => {
    const element = document.body.appendChild(document.createElement('example-saved-stories'))
    expect(element.shadowRoot!.querySelector('.empty')!.textContent).toMatch(/^Nothing saved yet/)
    element.remove()
  })

  it('zips to a bundle the Extensions page takes, its block asking for the handle as it joins the example’s kit', async () => {
    const zip = zipExtension({ 'saved-stories.js': readFileSync(join(import.meta.dirname, '..', 'saved-stories.js')) })
    expect(unzipExtension(zip)).toMatchObject({ bundle: { manifest: { entry: 'saved-stories.js', styles: [] } } })
    const { kit, added, failed } = await withModules(exampleKit, ['saved-stories.js'], async () => extension)
    expect([added, failed]).toEqual([[{ url: 'saved-stories.js', blocks: ['ExampleSavedStories'] }], []])
    expect(kit.blocks.ExampleSavedStories).toMatchObject({ group: 'Reader', handle: true })
  })
})
