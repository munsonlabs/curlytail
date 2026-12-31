import { describe, expect, it } from 'vite-plus/test'
import { computed, nextTick, ref } from 'vue'
import { createKit, defineContextSource, defineSource } from '@curlytail/core'
import { validateDefinition } from '@curlytail/core/editing'

interface Story {
  title: string
}

const setupWith = (data: unknown) => ({ data: ref(data), index: ref(0), context: {}, page: undefined })

describe('defineSource', () => {
  it('calls a composable as a component would, with the item under its own name and its index, both live, and the context', async () => {
    const useHeadline = (props: { story: Story; index: number }, context: { prefix: string }) => ({
      text: computed(() => `${context.prefix}${props.story.title} #${props.index}`),
    })
    const source = defineSource({ id: 'headline', fields: { text: { type: 'string' } }, use: useHeadline, as: 'story' })
    const data = ref<Story>({ title: 'One' })
    const index = ref(0)
    const { text } = source.setup({ data, index, context: { prefix: '» ' }, page: undefined }) as ReturnType<typeof useHeadline>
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

describe('defineContextSource', () => {
  it('makes a source of the app’s context, open, its fields declared, app by default', () => {
    const app = defineContextSource({ fields: { subscriber: { type: 'boolean' } } })
    expect([app.id, app.open, app.fields]).toEqual(['app', true, { subscriber: { type: 'boolean' } }])
    expect(app.setup({ data: ref({ title: 'Item' }), index: ref(0), context: { subscriber: true }, page: undefined })).toEqual({ subscriber: true })
    expect(defineContextSource({ id: 'reader', label: 'Reader' })).toMatchObject({ id: 'reader', label: 'Reader', open: true, fields: {} })
  })

  it('reads a path its fields don’t declare in a widget, warning of it, as one may be misspelt', () => {
    const kit = createKit({ sources: [defineContextSource({ fields: { subscriber: { type: 'boolean' } } })] })
    const widget = { version: 2, id: 'w', root: { id: 'note', type: 'Text', if: 'app.subscribed', bind: { text: 'app.greeting' } } }
    expect(validateDefinition(kit, widget)).toEqual([
      { nodeId: 'note', message: '"app.greeting" isn\'t declared in the kit: check the spelling, or declare it', severity: 'warning' },
      { nodeId: 'note', message: '"app.subscribed" isn\'t declared in the kit: check the spelling, or declare it', severity: 'warning' },
    ])
    expect(validateDefinition(kit, { ...widget, root: { ...widget.root, if: 'app.subscriber', bind: {} } })).toEqual([])
  })

  it('says a source’s open is true or false', () => {
    expect(() => defineSource({ id: 'app', open: 'yes', setup: () => ({}) } as never)).toThrow(
      '[curlytail] defineSource "app": is open (true) or not',
    )
  })
})
