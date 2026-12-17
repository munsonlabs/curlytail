import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { videoBlock } from '@curlytail/core/video'

const kit = createKit({ blocks: [videoBlock] })
const clip = (props: Record<string, unknown>): Definition => ({ version: 2, id: 'clip', root: { id: 'video', type: 'Video', props } })

describe('the Video block', () => {
  it('holds the player’s place with its poster at its ratio, then draws the player once it’s loaded', async () => {
    const wrapper = mount(Widget, {
      props: { kit, definition: clip({ src: 'https://example.com/clip.mp4', poster: 'https://example.com/poster.jpg', ratio: '9:16' }) },
    })
    const poster = wrapper.get('.w-video-poster')
    expect(poster.attributes('style')).toContain('aspect-ratio: 9 / 16')
    expect(poster.attributes('style')).toContain('https://example.com/poster.jpg')
    await import('@munsonlabs/video-player')
    await flushPromises()
    await vi.waitFor(() => expect(wrapper.find('.w-video-poster').exists()).toBe(false))
    expect(wrapper.get('[data-node-id="video"]').findComponent({ name: 'VideoCard' }).exists()).toBe(true)
  })

  it('draws nothing with no address, nor one that would run code', () => {
    expect(
      mount(Widget, { props: { kit, definition: clip({}) } })
        .find('.w-video')
        .exists(),
    ).toBe(false)
    expect(
      mount(Widget, { props: { kit, definition: clip({ src: 'javascript:alert(1)' }) } })
        .find('.w-video')
        .exists(),
    ).toBe(false)
  })
})
