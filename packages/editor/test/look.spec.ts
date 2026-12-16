import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { CurlytailStudio, definePlugin } from '@curlytail/editor'
import { EditorSegmented, ImagePicker, TokensEditor } from '@curlytail/pegboard'
import { card, kit, quote, samples } from './fixtures'

const pictured: Definition = { version: 2, id: 'pictured', root: { id: 'photo', type: 'Image', props: { src: 'https://example.com/a.png' } } }
const iconned: Definition = { version: 2, id: 'iconned', root: { id: 'mark', type: 'Text', props: { text: 'Words' } } }

// Which panels are open is remembered in this browser.
beforeEach(() => localStorage.clear())

function mountStudio(props: Record<string, unknown> = {}) {
  return mount(CurlytailStudio, { props: { kit, widgets: [card, quote], samples, tour: false, ...props }, attachTo: document.body })
}
const rootVars = (wrapper: ReturnType<typeof mountEditor>) => wrapper.findAll('[data-widget]').map((root) => root.attributes('style') ?? '')
async function openTab(wrapper: ReturnType<typeof mountEditor>, label: string) {
  await wrapper.get(`[data-panel-button][aria-label="${label}"]`).trigger('click')
}

describe('the Theme tab', () => {
  it('sets a token for every widget, redrawing each frame, and tells the app', async () => {
    const wrapper = mountEditor()
    await openTab(wrapper, 'Theme')
    wrapper.getComponent(TokensEditor).vm.$emit('update:modelValue', { '--w-accent': 'red' })
    await nextTick()
    expect(wrapper.emitted('update:vars')!.at(-1)).toEqual([{ '--w-accent': 'red' }])
    expect(rootVars(wrapper).every((style) => style.includes('--w-accent: red'))).toBe(true)
    wrapper.unmount()
  })

  it('sets one widget’s own, with undo, leaving the library’s alone; a token reset is taken out', async () => {
    const wrapper = mountEditor()
    await openTab(wrapper, 'Theme')
    wrapper.getComponent(EditorSegmented).vm.$emit('update:modelValue', 'widget')
    await nextTick()
    const tokens = () => wrapper.getComponent(TokensEditor)
    tokens().vm.$emit('update:modelValue', { '--w-accent': 'blue' })
    await nextTick()
    const widgets = () => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]
    expect(widgets()[0]!.vars).toEqual({ '--w-accent': 'blue' })
    expect(wrapper.emitted('update:vars')).toBeUndefined()
    tokens().vm.$emit('update:modelValue', {})
    await nextTick()
    expect(widgets()[0]!.vars).toBeUndefined()
    wrapper.unmount()
  })

  it('says a widget’s own colours can be the same light or dark, and says how the scopes stack', async () => {
    const wrapper = mountEditor()
    await openTab(wrapper, 'Theme')
    expect(wrapper.get('.theme-tab').text()).toContain('Give a colour a light and a dark value to follow dark mode.')
    expect(wrapper.find('.theme-tab-fixed').exists()).toBe(false)
    wrapper.getComponent(EditorSegmented).vm.$emit('update:modelValue', 'widget')
    await nextTick()
    expect(wrapper.get('.theme-tab').text()).toContain('Leave a token empty to keep the theme’s')
    await wrapper.get('.theme-tab-fixed button[role="switch"]').trigger('click')
    const widgets = () => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]
    expect(widgets()[0]!.fixedColors).toBe(true)
    await wrapper.get('.theme-tab-fixed button[role="switch"]').trigger('click')
    expect(widgets()[0]!.fixedColors).toBeUndefined()
    wrapper.unmount()
  })

  it('offers the library’s own font families, from the plugin that keeps them', async () => {
    const fonts = definePlugin({ name: 'fonts', provides: { fonts: { families: () => ['Inter'] } } })
    const wrapper = mountEditor({ plugins: [fonts] })
    await openTab(wrapper, 'Theme')
    expect(wrapper.getComponent(TokensEditor).props('fonts' as never)).toEqual(['Inter'])
    wrapper.unmount()
  })
})

describe('the image picker', () => {
  it('lists, adds and removes the library’s images through the images service, and isn’t there without one', async () => {
    const images = {
      images: () => [{ name: 'a.png', url: 'https://example.com/a.png', file: 'a.png', size: 1 }],
      read: vi.fn(async () => {}),
      add: vi.fn(async () => {}),
      remove: vi.fn(async () => {}),
    }
    const withImages = mountEditor({ widgets: [pictured], plugins: [definePlugin({ name: 'images', provides: { images } })] })
    await withImages.get('[data-frame-focused] [data-node-id="photo"]').trigger('click')
    const picker = withImages.getComponent(ImagePicker)
    expect(picker.props('images' as never)).toEqual(images.images())
    picker.vm.$emit('update:open', true)
    picker.vm.$emit('upload', [new File(['x'], 'b.png')])
    picker.vm.$emit('remove', images.images()[0])
    picker.vm.$emit('update:modelValue', 'https://example.com/b.png')
    await nextTick()
    expect([images.read, images.add, images.remove].map((call) => call.mock.calls.length)).toEqual([1, 1, 1])
    expect(withImages.emitted<[Definition[]]>('update:widgets')!.at(-1)![0][0]!.root.props).toEqual({ src: 'https://example.com/b.png' })
    withImages.unmount()

    const without = mountEditor({ widgets: [pictured] })
    await without.get('[data-frame-focused] [data-node-id="photo"]').trigger('click')
    expect(without.findComponent(ImagePicker).exists()).toBe(false)
    without.unmount()
  })
})

describe('the Icons tab', () => {
  it('takes the library’s icons from another set, the kit drawing from it', async () => {
    const wrapper = mountStudio({ widgets: [iconned] })
    await openTab(wrapper, 'Icons')
    const select = wrapper.getComponent({ name: 'BaseSelect' })
    await select.setValue('tabler')
    expect(wrapper.emitted('update:icons')!.at(-1)).toEqual([{ base: 'tabler' }])
    wrapper.unmount()
  })
})
