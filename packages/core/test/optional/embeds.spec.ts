import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Block, Definition, TreeNode } from '@curlytail/core'
import { createIframeBlock, createTweetBlock } from '@curlytail/core/embeds'
import { validateDefinition } from '@curlytail/core/editing'

const draw = (block: Block, root: TreeNode) => {
  const kit = createKit({ blocks: [block] })
  const definition: Definition = { version: 2, id: 'embed', root }
  expect(validateDefinition(kit, definition)).toEqual([])
  return mount(Widget, { props: { kit, definition }, attachTo: document.body })
}

describe('the Iframe block', () => {
  it('takes a height from its own page, only on the message its kit names', async () => {
    const wrapper = draw(createIframeBlock({ heightEvent: 'app:height' }), {
      id: 'frame',
      type: 'Iframe',
      props: { src: 'https://example.com/page', height: '200' },
    })
    const frame = wrapper.get('iframe')
    expect(frame.attributes('style')).toContain('height: 200px')
    const source = (frame.element as HTMLIFrameElement).contentWindow
    window.dispatchEvent(new MessageEvent('message', { data: { event: 'app:height', height: 480 }, source }))
    window.dispatchEvent(new MessageEvent('message', { data: { event: 'curlytail:iframe-height', height: 999 }, source }))
    window.dispatchEvent(new MessageEvent('message', { data: { event: 'app:height', height: 640 }, source: window }))
    await nextTick()
    expect(frame.attributes('style')).toContain('height: 480px')
    wrapper.unmount()
  })

  it('draws no address that would run code on the page', () => {
    const wrapper = draw(createIframeBlock(), { id: 'frame', type: 'Iframe', props: { src: 'java\tscript:alert(1)' } })
    expect(wrapper.find('iframe').exists()).toBe(false)
    wrapper.unmount()
  })

  it('keeps the kit’s word over the widget’s on how it hears its height', async () => {
    const definition = { id: 'frame', type: 'Iframe', props: { src: 'https://example.com/page', heightEvent: 'widget:height' } }
    const kit = createKit({ blocks: [createIframeBlock({ heightEvent: 'app:height' })] })
    const wrapper = mount(Widget, { props: { kit, definition: { version: 2, id: 'embed', root: definition } }, attachTo: document.body })
    const source = (wrapper.get('iframe').element as HTMLIFrameElement).contentWindow
    window.dispatchEvent(new MessageEvent('message', { data: { event: 'widget:height', height: 100 }, source }))
    await nextTick()
    expect(wrapper.get('iframe').attributes('style')).toContain('height: 320px')
    wrapper.unmount()
  })
})

describe('the Tweet block', () => {
  it('links to the post till the app’s embed draws it, in the widget’s scheme', () => {
    const plain = draw(createTweetBlock(), { id: 'post', type: 'Tweet', props: { id: '20' } })
    expect(plain.get('a').attributes('href')).toBe('https://x.com/i/status/20')
    plain.unmount()
    const stop = vi.fn()
    const embed = vi.fn(() => stop)
    const drawn = draw(createTweetBlock({ embed }), { id: 'post', type: 'Tweet', props: { id: '20' } })
    expect(drawn.find('a').exists()).toBe(false)
    expect(embed).toHaveBeenCalledWith(expect.any(HTMLElement), { id: '20', theme: 'light' })
    drawn.unmount()
    expect(stop).toHaveBeenCalled()
  })
})
