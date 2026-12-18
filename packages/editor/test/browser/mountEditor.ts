import { h } from 'vue'
import { render } from 'vitest-browser-vue'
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
