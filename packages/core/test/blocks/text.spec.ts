import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'

// A DOMPurify that counts how often it's loaded and leaves what it's given as it is: what it removes is the browser spec's.
const purifier = vi.hoisted(() => ({ loads: 0 }))
vi.mock('dompurify', () => {
  purifier.loads++
  const cleaner = { isSupported: true, addHook: () => {}, sanitize: (html: string) => html }
  return { default: () => cleaner }
})

const words = (props: Record<string, unknown>) =>
  mount(Widget, { props: { kit: createKit(), definition: { version: 2, id: 'words', root: { id: 'text', type: 'Text', props } } } })

describe('a Text’s inline HTML', () => {
  it('is only read as HTML when the Text says it has some', () => {
    expect(words({ text: 'A <b>bold</b> claim' }).get('p').text()).toBe('A <b>bold</b> claim')
  })

  it('leaves plain text, and decodes entities with the browser’s own parser, never loading DOMPurify', async () => {
    const plain = words({ text: 'Plain words', html: true })
    const entities = words({ text: 'Why it&#8217;s here &amp; now', html: true })
    await flushPromises()
    expect([plain.get('p').text(), entities.get('p').text()]).toEqual(['Plain words', 'Why it’s here & now'])
    expect(purifier.loads).toBe(0)
  })

  it('draws markup as its text until DOMPurify is in, then again with its tags', async () => {
    const text = words({ text: 'A <b>bold</b> claim', html: true })
    expect(text.get('p').html()).toBe('<p class="w-text is-body" data-node-id="text">A bold claim</p>')
    await vi.dynamicImportSettled()
    await flushPromises()
    expect(text.get('p b').text()).toBe('bold')
    expect(purifier.loads).toBe(1)
  })
})
