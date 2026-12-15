import { describe, expect, it } from 'vite-plus/test'
import { computed, nextTick, ref } from 'vue'
import { createKit, defineSource } from '@curlytail/core'

interface Story {
  title: string
}

const setupWith = (data: unknown) => ({ data: ref(data), index: ref(0), context: {} })

describe('defineSource', () => {
  it('calls a composable as a component would, with the item under its own name and its index, both live, and the context', async () => {
    const useHeadline = (props: { story: Story; index: number }, context: { prefix: string }) => ({
      text: computed(() => `${context.prefix}${props.story.title} #${props.index}`),
    })
    const source = defineSource({ id: 'headline', fields: { text: { type: 'string' } }, use: useHeadline, as: 'story' })
    const data = ref<Story>({ title: 'One' })
    const index = ref(0)
    const { text } = source.setup({ data, index, context: { prefix: '» ' } }) as ReturnType<typeof useHeadline>
    expect(text.value).toBe('» One #0')
    data.value = { title: 'Two' }
    index.value = 3
    await nextTick()
    expect(text.value).toBe('» Two #3')
  })

  it('calls the item `item` when the composable names none, and keeps the rest of the source', () => {
    const source = defineSource({ id: 'seen', label: 'Seen', use: (props) => ({ seen: props.item }) })
    expect(source.setup(setupWith('it'))).toEqual({ seen: 'it' })
    expect([source.id, source.label]).toEqual(['seen', 'Seen'])
  })

  it('keeps a source with its own setup as it is', () => {
    const source = { id: 'story', fields: { title: { type: 'string' as const } }, setup: () => ({}) }
    expect(defineSource(source)).toBe(source)
  })

  it('says what a source is missing, in a sentence', () => {
    const use = () => ({})
    expect(() => defineSource({ use } as never)).toThrow('[curlytail] defineSource: needs an id')
    expect(() => defineSource({ id: 'story' } as never)).toThrow('[curlytail] defineSource "story": needs setup')
    expect(() => defineSource({ id: 'story', use, setup: use } as never)).toThrow('takes setup or use, not both')
    expect(() => defineSource({ id: 'story', use, fields: { title: { type: 'text' } } } as never)).toThrow('field "title" needs a type')
  })

  it('is how createKit checks a plain source, its composable made its setup', () => {
    const kit = createKit({ sources: [{ id: 'story', use: (props) => ({ seen: props.item }) }] })
    expect(kit.sources.story.setup(setupWith('it'))).toEqual({ seen: 'it' })
  })
})
