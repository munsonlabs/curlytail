import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { Widget, createKit, defineBlock } from '@curlytail/core'
import type { Handle, KitOptions } from '@curlytail/core'
import { withModules } from '@curlytail/core/editing'

function aReader() {
  const reader = reactive({ saved: [{ id: 'ferry', headline: 'Night ferry returns' }] })
  const unsave = vi.fn((id: string) => (reader.saved = reader.saved.filter((story) => story.id !== id)))
  const source = {
    id: 'reader',
    fields: { saved: { type: 'list' as const }, unsave: { type: 'action' as const } },
    setup: () => ({
      get saved() {
        return reader.saved
      },
      unsave,
    }),
  }
  return { reader, unsave, source }
}

let given: Handle | undefined
const Shelf = defineComponent({
  props: { curlytail: { type: Object, default: undefined } },
  setup: (props) => () => ((given = props.curlytail as Handle | undefined), h('aside', { class: 'shelf' })),
})
const shelf = (handle?: boolean) =>
  defineBlock({ type: 'Shelf', container: false, props: {}, component: Shelf, ...(handle !== undefined && { handle }) })

const drawn = (options: KitOptions) =>
  mount(Widget, { props: { kit: createKit(options), definition: { version: 2, id: 'saved', root: { id: 'shelf', type: 'Shelf' } } } })

describe('a block that asks for the handle', () => {
  it('is given it as curlytail, reading a value now as plain data, nothing of the page’s Vue', () => {
    const { source } = aReader()
    drawn({ sources: [source], blocks: [shelf(true)] })
    const saved = given!.get('reader.saved')
    expect(saved).toEqual([{ id: 'ferry', headline: 'Night ferry returns' }])
    expect(Object.getPrototypeOf((saved as object[])[0])).toBe(Object.prototype)
  })

  it('hears a value now and each time it changes, until it stops', async () => {
    const { reader, source } = aReader()
    drawn({ sources: [source], blocks: [shelf(true)] })
    const heard: unknown[] = []
    const stop = given!.subscribe('reader.saved', (saved) => heard.push(saved))
    reader.saved = [...reader.saved, { id: 'tides', headline: 'Spring tides' }]
    await nextTick()
    stop()
    reader.saved = []
    await nextTick()
    expect(heard.map((saved) => (saved as { id: string }[]).map((story) => story.id))).toEqual([['ferry'], ['ferry', 'tides']])
  })

  it('runs an action past the guard and heard by the track, as a tap runs it, and nothing that isn’t one', async () => {
    const { unsave, source } = aReader()
    const track = vi.fn()
    const guard = vi.fn(() => true)
    drawn({ sources: [source], blocks: [shelf(true)], guard, track })
    given!.do('reader.unsave', 'ferry')
    given!.do('reader.saved', 'ferry')
    await flushPromises()
    expect(unsave.mock.calls).toEqual([['ferry']])
    expect(guard).toHaveBeenCalledWith(expect.objectContaining({ action: 'reader.unsave', arg: 'ferry', node: 'shelf' }))
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ type: 'action', action: 'reader.unsave', arg: 'ferry', blocked: false }))
  })

  it('is stopped by the guard as a tap is', () => {
    const { unsave, source } = aReader()
    drawn({ sources: [source], blocks: [shelf(true)], guard: () => false })
    given!.do('reader.unsave', 'ferry')
    expect(unsave).not.toHaveBeenCalled()
  })

  it('is the only block given it', () => {
    const { source } = aReader()
    drawn({ sources: [source], blocks: [shelf()] })
    expect(given).toBeUndefined()
    expect(() => shelf('yes' as never)).toThrow('asks for the widget’s handle with handle: true or false')
  })

  it('reaches an extension’s element as its curlytail property', async () => {
    customElements.define('acme-shelf', class extends HTMLElement {})
    const { source } = aReader()
    const extension = { blocks: [{ type: 'AcmeShelf', element: 'acme-shelf', handle: true, props: {} }] }
    const { kit } = await withModules(createKit({ sources: [source] }), ['shelf.js'], async () => extension)
    const element = mount(Widget, { props: { kit, definition: { version: 2, id: 'w', root: { id: 'shelf', type: 'AcmeShelf' } } } }).find(
      'acme-shelf',
    ).element as HTMLElement & { curlytail?: Handle }
    expect(element.curlytail?.get('reader.saved')).toEqual([{ id: 'ferry', headline: 'Night ferry returns' }])
  })
})
