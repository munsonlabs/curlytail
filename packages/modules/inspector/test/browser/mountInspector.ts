import { h } from 'vue'
import { expect } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { render } from 'vitest-browser-vue'
import { createKit, defineBlock } from '@curlytail/core'
import type { Definition, Kit } from '@curlytail/core'
import type { EditorMode, EditorPlugin } from '@curlytail/editor'
import { CurlytailEditor } from '@curlytail/editor'
import { visualEditing } from '@curlytail/inspector'
import { BaseApp } from '@curlytail/pegboard'

const Plain = { render: () => h('div', { class: 'advert' }, 'Advert') }

export const kit = createKit({
  sources: [
    {
      id: 'story',
      fields: { headline: { type: 'string' }, open: { type: 'action' } },
      setup: ({ data }) => ({ headline: (data.value as { headline: string }).headline, open: () => {} }),
    },
  ],
  blocks: [
    defineBlock({
      type: 'Advert',
      label: 'Advert slot',
      description: 'A spot for an advert',
      icon: 'i-lucide-megaphone',
      group: 'Ads',
      props: {},
      component: Plain,
    }),
  ],
})

export const story = (): Definition => ({
  version: 2,
  id: 'story',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'title', type: 'Text', bind: { text: 'story.headline' } },
      { id: 'box', type: 'Card', children: [{ id: 'kicker', type: 'Text', slot: 'header', props: { text: 'News' } }] },
      { id: 'summary', type: 'Text', props: { text: 'Words' } },
    ],
  },
  variants: [{ id: 'compact' }],
})

export async function mountInspector(
  widgets: Definition[] = [story()],
  {
    plugins = [visualEditing()],
    kit: given = kit,
    mode,
    kept,
  }: { plugins?: EditorPlugin[]; kit?: Kit; mode?: EditorMode; kept?: Record<string, string> } = {},
) {
  const mounted = { widgets: widgets as readonly Definition[] }
  await render({
    render: () =>
      h(BaseApp, null, () =>
        h(CurlytailEditor, {
          kit: given,
          widgets,
          samples: [{ headline: 'Rail strike called off' }],
          tour: false,
          plugins,
          mode,
          kept,
          'onUpdate:widgets': (next: readonly Definition[]) => (mounted.widgets = next),
        }),
      ),
  })
  // The panels are loaded as they're drawn, the first time more slowly.
  if (plugins.length) await expect.poll(() => document.querySelector('[data-tree-id]'), { timeout: 20_000 }).toBeTruthy()
  return mounted
}

export const rowOf = (id: string) => document.querySelector<HTMLElement>(`[data-tree-id="${id}"]`)!
export const drawn = (id: string) => document.querySelector<HTMLElement>(`[data-frame-focused] [data-node-id="${id}"]`)!

/** A panel opened, or closed, from the Panels menu under the canvas, as a person does. */
export const togglePanel = async (label: string) => {
  await page.getByRole('button', { name: 'Panels', exact: true }).click()
  const item = () =>
    [...document.querySelectorAll('[role="menuitemcheckbox"], [role="menuitemradio"]')].find(
      (row) => row.querySelector('[data-slot="itemLabel"]')?.textContent?.trim() === label,
    )
  await expect.poll(item).toBeTruthy()
  await page.elementLocator(item()!).click()
  await userEvent.keyboard('{Escape}')
}

/** The panels open in their docks, by id. */
export const openPanels = () =>
  [...document.querySelectorAll<HTMLElement>('[data-tour^="panel-"]')].map((panel) => panel.dataset.tour!.slice('panel-'.length))
