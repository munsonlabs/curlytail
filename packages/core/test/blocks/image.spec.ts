import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'

const image = (props: Record<string, unknown>) =>
  mount(Widget, { props: { kit: createKit(), definition: { version: 2, id: 'pic', root: { id: 'image', type: 'Image', props } } } })

describe('the Image block', () => {
  it('loads lazily, at its ratio, filling its box', () => {
    const wrapper = image({ src: 'https://example.com/a.jpg', alt: 'A kettle', ratio: '4/3' })
    expect(wrapper.get('img').attributes()).toMatchObject({ src: 'https://example.com/a.jpg', alt: 'A kettle', loading: 'lazy' })
    expect(wrapper.get('.w-image').attributes('style')).toContain('aspect-ratio: 4 / 3')
    expect(wrapper.get('img').attributes('style')).toContain('object-fit: cover')
  })

  it('draws nothing without a picture, and never one from an unsafe address', () => {
    expect(image({}).find('.w-image').exists()).toBe(false)
    expect(image({ src: 'javascript:alert(1)' }).get('img').attributes('src')).toBeUndefined()
  })

  it('keeps to its picture’s own shape when its ratio is auto', () => {
    expect(image({ src: 'https://example.com/a.jpg', ratio: 'auto' }).get('.w-image').attributes('style') ?? '').not.toContain('aspect-ratio')
  })
})
