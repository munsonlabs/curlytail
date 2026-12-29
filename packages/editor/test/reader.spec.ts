import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { CurlytailEditor } from '@curlytail/editor'
import { readerKit as kit, story, track } from './fixtures'
import type { Reader } from './fixtures'

const mountEditor = (context: Reader) =>
  mount(CurlytailEditor, { props: { kit, widgets: [story], samples: [{ id: 'rail' }], context }, attachTo: document.body })

async function tapInTry(wrapper: ReturnType<typeof mountEditor>) {
  await wrapper.get('[aria-label="Try"]').trigger('click')
  await wrapper.get('[data-frame-focused] [data-node-id="card"]').trigger('click')
  await wrapper.get('.actions-popover-button').trigger('click')
  await nextTick()
  return [...document.querySelectorAll('.actions-popover-log dd')].map((entry) => entry.textContent)
}

describe('who’s reading', () => {
  it('redraws the canvas as a value of the app’s context is changed: a subscriber sees the subscribers’ variant', async () => {
    const read = vi.fn()
    const wrapper = mountEditor({ subscriber: false, read })
    expect(wrapper.get('[data-frame-focused] [data-node-id="words"]').text()).toBe('For everyone')
    await wrapper.get('.context-popover-button').trigger('click')
    await nextTick()
    const toggle = document.querySelector<HTMLButtonElement>('[data-context="subscriber"] button[role="switch"]')!
    toggle.click()
    await nextTick()
    expect(wrapper.get('[data-frame-focused] [data-node-id="words"]').text()).toBe('For subscribers')
    expect(wrapper.get('[data-frame-focused]').attributes('data-frame-variant')).toBe('subscribers')
    wrapper.unmount()
  })
})

describe('the actions a widget asks of the app', () => {
  it('are logged with what they’re given in Try, and never run', async () => {
    const read = vi.fn()
    const wrapper = mountEditor({ subscriber: true, read })
    expect(await tapInTry(wrapper)).toEqual(['read("rail")'])
    expect(read).not.toHaveBeenCalled()
    expect(track).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('answer nothing on the canvas, as the app isn’t there to answer', () => {
    const wrapper = mountEditor({ subscriber: true, read: vi.fn(), answer: () => 'From the app' })
    expect(wrapper.get('[data-frame-focused] [data-node-id="answer"]').text()).toBe('No answer')
    wrapper.unmount()
  })

  it('say how to make some while there are none: Try, with its key, then a tap', async () => {
    const wrapper = mountEditor({ subscriber: true, read: vi.fn() })
    await wrapper.get('.actions-popover-button').trigger('click')
    await nextTick()
    expect(document.querySelector('.actions-popover')?.textContent).toContain('Switch to Try (H), then tap something on the canvas, like a card.')
    wrapper.unmount()
  })

  it('are asked of the kit’s guard first, what it stops logged as stopped', async () => {
    const wrapper = mountEditor({ subscriber: false, read: vi.fn() })
    expect(await tapInTry(wrapper)).toEqual(['reader.read(), stopped by the kit’s guard'])
    wrapper.unmount()
  })

  it('are none while selecting: a click picks what’s under it', async () => {
    const read = vi.fn()
    const wrapper = mountEditor({ subscriber: true, read })
    await wrapper.get('[data-frame-focused] [data-node-id="words"]').trigger('click')
    expect(wrapper.get('.props-panel-title').text()).toBe('Text · words')
    expect(wrapper.get('.actions-popover-button').attributes('data-dot')).toBeUndefined()
    wrapper.unmount()
  })
})
