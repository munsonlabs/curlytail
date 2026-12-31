import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import { expect } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition, Kit } from '@curlytail/core'
import { CurlytailEditor } from '@curlytail/editor'
import type { EditorPlugin } from '@curlytail/editor'
import { BaseApp } from '@curlytail/pegboard'

export interface Mounted {
  widgets: readonly Definition[]
}

export async function mountEditor(
  props: {
    kit: Kit
    widgets: readonly Definition[]
    samples?: readonly unknown[]
    context?: Record<string, unknown>
    plugins?: readonly EditorPlugin[]
    tour?: boolean
    kept?: Record<string, string>
  },
  { transitions = false } = {},
) {
  const mounted: Mounted = { widgets: props.widgets }
  const screen = await render(
    {
      render: () =>
        h(BaseApp, null, () =>
          h(CurlytailEditor, { tour: false, ...props, 'onUpdate:widgets': (widgets: readonly Definition[]) => (mounted.widgets = widgets) }),
        ),
    },
    // Test Utils stands a stub in for <Transition>, which runs no hooks: a test of what one animates draws it for real.
    transitions ? { global: { stubs: { transition: false } } } : {},
  )
  return { screen, mounted }
}

/** Whether the panel `id` is open in its dock. */
export const panelShown = (id: string) => !!document.querySelector(`[data-tour="panel-${id}"]`)

const panelItems = () => [...document.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"], [role="menuitemradio"]')]
const labelOf = (item: Element) => item.querySelector('[data-slot="itemLabel"]')?.textContent?.trim() ?? ''

/** Opens or closes the panel labelled `label` from the bottom bar's Panels menu, as a person does. */
export async function togglePanel(label: string) {
  await page.getByRole('button', { name: 'Panels', exact: true }).click()
  await expect.poll(() => panelItems().some((item) => labelOf(item) === label)).toBe(true)
  await page.elementLocator(panelItems().find((item) => labelOf(item) === label)!).click()
  await userEvent.keyboard('{Escape}')
}

/** The panels the bottom bar's Panels menu lists, by label. */
export async function panelLabels() {
  await page.getByRole('button', { name: 'Panels', exact: true }).click()
  await expect.poll(() => panelItems().length).toBeGreaterThan(0)
  const labels = panelItems().map(labelOf)
  await userEvent.keyboard('{Escape}')
  return labels
}
