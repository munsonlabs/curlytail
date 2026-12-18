import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import type { Definition, Kit } from '@curlytail/core'
import { CurlytailStudio } from '@curlytail/editor'
import type { StudioPlugin } from '@curlytail/editor'
import { BaseApp } from '@curlytail/pegboard'

export interface Mounted {
  widgets: readonly Definition[]
}

export async function mountStudio(props: {
  kit: Kit
  widgets: readonly Definition[]
  samples?: readonly unknown[]
  context?: Record<string, unknown>
  plugins?: readonly StudioPlugin[]
  tour?: boolean
  kept?: Record<string, string>
}) {
  const mounted: Mounted = { widgets: props.widgets }
  const screen = await render({
    render: () =>
      h(BaseApp, null, () =>
        h(CurlytailStudio, { tour: false, ...props, 'onUpdate:widgets': (widgets: readonly Definition[]) => (mounted.widgets = widgets) }),
      ),
  })
  return { screen, mounted }
}
