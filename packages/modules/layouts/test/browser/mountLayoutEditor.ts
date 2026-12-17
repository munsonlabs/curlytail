import { computed, h, reactive } from 'vue'
import { render } from 'vitest-browser-vue'
import { createKit } from '@curlytail/core'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { LayoutEditor } from '@curlytail/layouts'
import { BaseApp } from '@curlytail/pegboard'

export const kit = createKit({
  sources: [
    {
      id: 'story',
      fields: { headline: { type: 'string' }, urgent: { type: 'boolean' } },
      setup: ({ data }) => ({ headline: (data.value as { headline?: string }).headline, urgent: !!(data.value as { urgent?: boolean }).urgent }),
    },
    {
      id: 'app',
      fields: { isActive: { type: 'boolean' } },
      setup: ({ context }) => ({ isActive: computed(() => !!(context as { isActive?: boolean }).isActive) }),
    },
  ],
})

export const definitions: Definition[] = [
  {
    version: 2,
    id: 'advert',
    name: 'Advert',
    match: [{ path: 'type', op: 'equals', value: 'advert' }],
    root: { id: 'ad', type: 'Text', props: { text: 'Advert' } },
  },
  {
    version: 2,
    id: 'story-card',
    name: 'Story card',
    root: { id: 'title', type: 'Text', bind: { text: 'story.headline' } },
    variants: [{ id: 'urgent', when: { if: 'story.urgent' } }],
  },
]

export const samples = [
  { id: 'one', headline: 'Rail strike called off', urgent: true },
  { id: 'two', headline: 'Bridge reopens' },
  { id: 'ad', type: 'advert' },
  { id: 'three', headline: 'Library extends hours' },
  { id: 'four', headline: 'Harbour festival returns' },
]

export const home = (): LayoutDefinition => ({
  version: 1,
  id: 'home',
  name: 'Home',
  columns: 12,
  sections: [
    {
      slots: [
        { id: 'lead', span: { md: 12, lg: 8 }, fill: { take: 1 } },
        { id: 'side', span: { lg: 4 }, fill: { take: 1 } },
      ],
    },
    { repeat: true, slots: [{ id: 'card', span: { md: 6, lg: 4 }, fill: { take: 1 } }] },
  ],
})

export async function mountLayoutEditor(layout: LayoutDefinition = home(), { transitions = false } = {}) {
  const state = reactive({ layout })
  await render(
    {
      render: () =>
        h(BaseApp, null, () =>
          h(LayoutEditor, {
            layout: state.layout,
            kit,
            samples,
            definitions,
            context: { isActive: true },
            'onUpdate:layout': (next: LayoutDefinition) => (state.layout = next),
          }),
        ),
    },
    // Test Utils stands a stub in for <Transition>, which runs no hooks: a test of what one animates draws it for real.
    transitions ? { global: { stubs: { transition: false } } } : {},
  )
  return state
}

export const cellOf = (slot: string) => document.querySelector<HTMLElement>(`.layout-canvas-frame [data-slot="${slot}"]:not([data-full])`)!
export const cellsOf = (slot: string) => [...document.querySelectorAll<HTMLElement>(`.layout-canvas-frame [data-slot="${slot}"]`)]
