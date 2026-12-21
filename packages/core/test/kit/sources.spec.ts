import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { computed, defineComponent, h, isReadonly, nextTick, ref, watch } from 'vue'
import { Widget, createKit, defineSource, provideKit } from '@curlytail/core'
import type { Definition, SourceSetup, TreeNode } from '@curlytail/core'
import type { VNode } from 'vue'

interface Story {
  title: string
}

const story: Story = { title: 'Rail strike called off' }
const text = (id: string, path: string): TreeNode => ({ id, type: 'Text', bind: { text: path } })
const card = (...children: TreeNode[]): Definition => ({ version: 2, id: 'card', root: { id: 'card', type: 'Stack', children } })

const drawn = (render: () => VNode) => mount(defineComponent({ setup: () => render }))

const storySource = defineSource<Story>({
  id: 'story',
  fields: { title: { type: 'string' } },
  setup: ({ data }) => ({ title: computed(() => data.value.title) }),
})

describe('a kit’s sources', () => {
  it('give a widget what they read from its data, and draw again when the data changes', async () => {
    const kit = createKit({ sources: [storySource] })
    const data = ref(story)
    const wrapper = drawn(() => h(Widget, { kit, definition: card(text('title', 'story.title')), data: data.value }))
    expect(wrapper.text()).toBe('Rail strike called off')
    data.value = { title: 'Strike back on' }
    await nextTick()
    expect(wrapper.text()).toBe('Strike back on')
  })

  it('are set up once per widget, the first time a binding reaches one, and never one nothing reads', () => {
    const setup = vi.fn(() => ({ title: 'Read twice' }))
    const unread = vi.fn(() => ({}))
    const kit = createKit({
      sources: [
        { id: 'story', setup },
        { id: 'unread', setup: unread },
      ],
    })
    const definition = card(text('title', 'story.title'), text('again', 'story.title'))
    mount(Widget, { props: { kit, definition } })
    expect(setup).toHaveBeenCalledTimes(1)
    mount(Widget, { props: { kit, definition } })
    expect(setup).toHaveBeenCalledTimes(2)
    expect(unread).not.toHaveBeenCalled()
  })

  it('stop their computeds and watchers when the widget unmounts', async () => {
    const outside = ref(0)
    const heard = vi.fn()
    const kit = createKit({
      sources: [
        {
          id: 'story',
          setup: () => {
            watch(outside, heard)
            return { title: computed(() => `Heard ${outside.value}`) }
          },
        },
      ],
    })
    const wrapper = mount(Widget, { props: { kit, definition: card(text('title', 'story.title')) } })
    outside.value = 1
    await nextTick()
    expect(heard).toHaveBeenCalledTimes(1)
    wrapper.unmount()
    outside.value = 2
    await nextTick()
    expect(heard).toHaveBeenCalledTimes(1)
  })

  it('are given data and index as read-only refs, and the context as it was when they set up', async () => {
    let given: SourceSetup | undefined
    const kit = createKit({ sources: [{ id: 'app', setup: (setup) => ((given = setup), setup.context) }] })
    const index = ref(2)
    const context = ref({ reader: 'Ada' })
    const definition = card(text('reader', 'app.reader'))
    const wrapper = drawn(() => h(Widget, { kit, definition, data: story, index: index.value, context: context.value }))
    expect([given!.data.value, given!.index.value]).toEqual([story, 2])
    expect([isReadonly(given!.data), isReadonly(given!.index)]).toEqual([true, true])
    expect(wrapper.text()).toBe('Ada')
    index.value = 3
    context.value = { reader: 'Grace' }
    await nextTick()
    expect(given!.index.value).toBe(3)
    expect(wrapper.text()).toBe('Ada')
  })

  it('are given the context provideKit gave, beside its kit', () => {
    const kit = createKit({ sources: [{ id: 'app', setup: ({ context }) => context }] })
    const Page = defineComponent({
      setup() {
        provideKit(kit, { reader: 'Ada' })
        return () => h(Widget, { definition: card(text('reader', 'app.reader')) })
      },
    })
    expect(mount(Page).text()).toBe('Ada')
  })

  it('are read nowhere but the kit: an unknown source reads nothing', () => {
    const wrapper = mount(Widget, { props: { kit: createKit(), definition: card({ ...text('title', 'toString.name'), props: { text: 'Safe' } }) } })
    expect(wrapper.text()).toBe('Safe')
  })
})
