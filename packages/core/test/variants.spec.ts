import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { computed, h, nextTick, ref } from 'vue'
import { Widget, createKit, defineSource } from '@curlytail/core'
import type { Definition, Variant } from '@curlytail/core'
import { SIZES, widthToSize } from '@curlytail/core/editing'

interface Story {
  title?: string
  summary?: string
  breaking?: boolean
}

const storySource = defineSource<Story>({
  id: 'story',
  setup: ({ data }) => ({
    title: computed(() => data.value.title),
    summary: computed(() => data.value.summary),
    isBreaking: computed(() => data.value.breaking === true),
  }),
})
const kit = createKit({ sources: [storySource] })
const story: Story = { title: 'Rail strike called off', summary: 'Unions accepted a late offer.' }

const card = (...variants: Variant[]): Definition => ({
  version: 2,
  id: 'card',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'Transport' } },
      { id: 'title', type: 'Text', props: { text: 'Loading' }, bind: { text: 'story.title' } },
      {
        id: 'body',
        type: 'Stack',
        children: [{ id: 'summary', type: 'Text', bind: { text: 'story.summary' } }],
      },
    ],
  },
  variants,
})

const draw = (definition: Definition, { data = story, variant }: { data?: Story; variant?: string } = {}) =>
  mount(Widget, { props: { kit, definition, data, variant } })
const texts = (wrapper: VueWrapper) => wrapper.findAll('p').map((p) => p.text())
const lastVariant = (wrapper: ReturnType<typeof draw>) => wrapper.emitted<[string]>('variant')?.at(-1)?.[0]

function measureAs(width: number) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private report: (entries: { contentRect: { width: number } }[]) => void) {}
      observe() {
        this.report([{ contentRect: { width } }])
      }
      disconnect() {}
    },
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('a widget’s sizes', () => {
  it('name a width narrow under 300, medium under 500, and wide from there', () => {
    expect([0, 299, 300, 499, 500, 1200].map(widthToSize)).toEqual(['narrow', 'narrow', 'medium', 'medium', 'wide', 'wide'])
    expect(SIZES).toEqual([
      { size: 'narrow', min: 0, max: 299 },
      { size: 'medium', min: 300, max: 499 },
      { size: 'wide', min: 500, max: null },
    ])
  })
})

describe('a variant applied', () => {
  it('draws its overrides over the base, by node id, and marks the widget with it', () => {
    const wrapper = draw(card({ id: 'loud', overrides: { kicker: { props: { text: 'TRANSPORT' } } } }), { variant: 'loud' })
    expect(texts(wrapper)[0]).toBe('TRANSPORT')
    expect(wrapper.get('[data-widget]').attributes('data-variant')).toBe('loud')
  })

  it('takes a binding away with null, leaving the node its own value', () => {
    const wrapper = draw(card({ id: 'quiet', overrides: { title: { bind: { text: null } } } }), { variant: 'quiet' })
    expect(texts(wrapper)[1]).toBe('Loading')
  })

  it('hides a node, and puts its parent’s children in the order it names, the rest after', () => {
    const short = card({ id: 'short', overrides: { kicker: { hidden: true }, card: { order: ['body', 'title'] } } })
    expect(texts(draw(short, { variant: 'short' }))).toEqual(['Unions accepted a late offer.', 'Rail strike called off'])
    const reordered = card({ id: 'reordered', overrides: { card: { order: ['title'] } } })
    expect(texts(draw(reordered, { variant: 'reordered' }))).toEqual(['Rail strike called off', 'Transport', 'Unions accepted a late offer.'])
  })

  it('never hides the root', () => {
    const wrapper = draw(card({ id: 'empty', overrides: { card: { hidden: true } } }), { variant: 'empty' })
    expect(texts(wrapper)).toHaveLength(3)
  })

  it('moves no node to another parent: an order naming one that isn’t a child changes nothing', () => {
    const moved = card({ id: 'moved', overrides: { card: { order: ['summary', 'kicker'] } } })
    const wrapper = draw(moved, { variant: 'moved' })
    expect(wrapper.get('[data-node-id="body"]').find('[data-node-id="summary"]').exists()).toBe(true)
    expect(
      wrapper
        .get('[data-node-id="card"]')
        .findAll(':scope > [data-node-id]')
        .map((node) => node.attributes('data-node-id')),
    ).toEqual(['kicker', 'title', 'body'])
  })

  it('leaves the definition it was given as it was', () => {
    const definition = card({
      id: 'short',
      overrides: { kicker: { hidden: true }, title: { props: { text: 'Soon' }, bind: { text: null } }, card: { order: ['body'] } },
    })
    const before = structuredClone(definition)
    draw(definition, { variant: 'short' })
    expect(definition).toEqual(before)
  })
})

describe('a variant picked', () => {
  const breaking: Variant = { id: 'breaking', when: { if: 'story.isBreaking' }, overrides: { kicker: { props: { text: 'Breaking' } } } }

  it('is the first whose rule holds, said in a variant event, and the base when none does', async () => {
    const quieter: Variant = { id: 'quieter', when: { if: 'story.isBreaking' }, overrides: { kicker: { hidden: true } } }
    const data = ref<Story>({ ...story, breaking: true })
    const said: string[] = []
    const wrapper = mount(() => h(Widget, { kit, definition: card(breaking, quieter), data: data.value, onVariant: (id: string) => said.push(id) }))
    expect([texts(wrapper)[0], said]).toEqual(['Breaking', ['breaking']])
    data.value = story
    await nextTick()
    expect([texts(wrapper)[0], said]).toEqual(['Transport', ['breaking', 'base']])
    expect(wrapper.get('[data-widget]').attributes('data-variant')).toBe('base')
  })

  it('is the base when the base is pinned, whatever the rules say', () => {
    expect(texts(draw(card(breaking), { data: { ...story, breaking: true }, variant: 'base' }))[0]).toBe('Transport')
  })

  it('is by the rules when the pinned one isn’t the widget’s', () => {
    expect(lastVariant(draw(card(breaking), { data: { ...story, breaking: true }, variant: 'sidebar' }))).toBe('breaking')
  })

  it('is never one whose rule checks nothing, unless it’s pinned', () => {
    const pinnedOnly: Variant = { id: 'compact', when: {}, overrides: { body: { hidden: true } } }
    const unruled: Variant = { id: 'unruled', overrides: { body: { hidden: true } } }
    expect(lastVariant(draw(card(pinnedOnly, unruled)))).toBe('base')
    expect(lastVariant(draw(card(pinnedOnly, unruled), { variant: 'compact' }))).toBe('compact')
  })

  describe('by the width the widget is drawn at', () => {
    const sized = card(
      { id: 'narrow', when: { size: ['narrow'] }, overrides: { body: { hidden: true } } },
      { id: 'roomy', when: { minWidth: 640 }, overrides: { kicker: { hidden: true } } },
      { id: 'snug', when: { maxWidth: 420, if: 'story.isBreaking' }, overrides: { title: { hidden: true } } },
    )

    it('picks one by its size, its minWidth or its maxWidth, every check in a rule holding', async () => {
      measureAs(240)
      const narrow = draw(sized)
      await nextTick()
      expect(texts(narrow)).toEqual(['Transport', 'Rail strike called off'])
      measureAs(800)
      const wide = draw(sized)
      await nextTick()
      expect(lastVariant(wide)).toBe('roomy')
      measureAs(400)
      const snug = draw(sized, { data: { ...story, breaking: true } })
      await nextTick()
      expect(lastVariant(snug)).toBe('snug')
    })

    it('draws the base at a width no rule takes', async () => {
      measureAs(400)
      const wrapper = draw(sized)
      await nextTick()
      expect(lastVariant(wrapper)).toBe('base')
    })

    it('reads the widget’s own width, never the window’s', async () => {
      vi.stubGlobal('innerWidth', 240)
      measureAs(800)
      const wrapper = draw(sized)
      await nextTick()
      expect(lastVariant(wrapper)).toBe('roomy')
    })

    it('holds no width rule before the widget is measured', () => {
      expect(lastVariant(draw(sized))).toBe('base')
    })
  })
})
