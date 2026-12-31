import { computed } from 'vue'
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'

interface Story {
  type?: string
  title?: string
}

export const opened: string[] = []

export const kit = createKit({
  sources: [
    { id: 'story', fields: { title: { type: 'string' } }, setup: ({ data }) => ({ title: computed(() => (data.value as Story).title) }) },
    { id: 'actions', fields: { open: { type: 'action' } }, setup: () => ({ open: () => opened.push('open') }) },
  ],
})

export const card: Definition = {
  version: 2,
  id: 'card',
  match: [{ path: 'type', op: 'equals', value: 'article' }],
  root: {
    id: 'card',
    type: 'Card',
    on: { click: 'actions.open' },
    children: [
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', props: { text: 'Words' } },
    ],
  },
}

export const quote: Definition = { version: 2, id: 'quote', root: { id: 'words', type: 'Text', props: { text: 'Quoted' } } }

export const samples = [{ type: 'quote' }, { type: 'article', title: 'Rail strike called off' }]

export type Reader = {
  subscriber: boolean
  read(id: string): void
  answer?(): string
}
const app = (context: unknown) => context as Reader
export const track = vi.fn()
export const readerKit = createKit({
  sources: [
    {
      id: 'reader',
      fields: { subscriber: { type: 'boolean' }, read: { type: 'action' }, answer: { type: 'string' } },
      setup: ({ data, context }) => ({
        subscriber: computed(() => app(context).subscriber),
        answer: computed(() => app(context).answer?.() ?? 'No answer'),
        read: () => app(context).read((data.value as { id: string }).id),
      }),
    },
  ],
  guard: ({ context }) => app(context).subscriber,
  track,
})
export const story: Definition = {
  version: 2,
  id: 'story',
  root: {
    id: 'card',
    type: 'Card',
    on: { click: 'reader.read' },
    children: [
      { id: 'words', type: 'Text', props: { text: 'For everyone' } },
      { id: 'answer', type: 'Text', bind: { text: 'reader.answer' } },
    ],
  },
  variants: [{ id: 'subscribers', when: { if: 'reader.subscriber' }, overrides: { words: { props: { text: 'For subscribers' } } } }],
}

const panelItems = () => [...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"], [role="menuitemradio"]')]
const itemLabel = (item: HTMLElement) => item.querySelector('[data-slot="itemLabel"]')?.textContent?.trim() ?? ''
const closeMenu = async () => {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  await flushPromises()
}

// The bottom bar's Panels menu opened from the keyboard, as happy-dom can: its items, each a panel.
async function openPanels(wrapper: VueWrapper) {
  await wrapper.get('button[aria-label="Panels"]').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  return panelItems()
}

/** Opens or closes the panel labelled `label` from the bottom bar's Panels menu. */
export async function togglePanel(wrapper: VueWrapper, label: string) {
  const item = (await openPanels(wrapper)).find((each) => itemLabel(each) === label)
  if (!item) throw new Error(`[test] no panel "${label}" in the Panels menu`)
  item.click()
  await flushPromises()
  await closeMenu()
}

/** The panels the bottom bar's Panels menu lists, by label. */
export async function panelLabels(wrapper: VueWrapper) {
  const labels = (await openPanels(wrapper)).map(itemLabel)
  await closeMenu()
  return labels
}
