import { mount } from '@vue/test-utils'
import { nextTick, reactive } from 'vue'
import type { Ref } from 'vue'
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

  it('draws only a whole address, never one relative to the app’s own page', () => {
    const wrapper = draw(createIframeBlock(), { id: 'frame', type: 'Iframe', props: { src: '/account' } })
    expect(wrapper.find('iframe').exists()).toBe(false)
    wrapper.unmount()
  })

  it('sandboxes its page, which can never move the app’s, nor keep its origin when it’s the app’s own', () => {
    const elsewhere = draw(createIframeBlock(), { id: 'frame', type: 'Iframe', props: { src: 'https://maps.example.com/quay' } })
    const flags = elsewhere.get('iframe').attributes('sandbox')!.split(' ')
    expect(flags).toEqual(expect.arrayContaining(['allow-scripts', 'allow-same-origin', 'allow-popups']))
    expect(flags.some((flag) => flag.startsWith('allow-top-navigation'))).toBe(false)
    elsewhere.unmount()
    const own = draw(createIframeBlock(), { id: 'frame', type: 'Iframe', props: { src: `${location.origin}/account` } })
    expect(own.get('iframe').attributes('sandbox')).not.toContain('allow-same-origin')
    own.unmount()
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
  it('draws a post whose id comes after it’s drawn, as one bound to data that hasn’t come yet', async () => {
    const embed = vi.fn(() => () => {})
    const sources = [{ id: 'post', fields: { id: { type: 'string' as const } }, setup: ({ data }: { data: Ref<unknown> }) => data.value }]
    const kit = createKit({ blocks: [createTweetBlock({ embed })], sources })
    const definition: Definition = { version: 2, id: 'embed', root: { id: 'post', type: 'Tweet', bind: { id: 'post.id' } } }
    const data = reactive({ id: '' })
    const wrapper = mount(Widget, { props: { kit, definition, data }, attachTo: document.body })
    data.id = '20'
    await nextTick()
    expect(embed).toHaveBeenCalledWith(expect.any(HTMLElement), { id: '20', theme: 'light' })
    wrapper.unmount()
  })
})
