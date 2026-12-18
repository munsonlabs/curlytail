import { ref } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import type { Host } from '@curlytail/editor/host'

// The little of the module that publishes layouts (releases) this one reads.
interface Releases {
  liveLayouts(library: string): Promise<LayoutDefinition[]>
  discardable(layout: LayoutDefinition, live: readonly LayoutDefinition[]): { live?: LayoutDefinition }
}

// The layout as readers have it, for one changed since: none without a module that publishes them, or until it's read.
export function useLiveLayouts(host: Host, library: string) {
  const releases = host.service('releases') as Releases | undefined
  const live = ref<LayoutDefinition[]>([])
  void releases?.liveLayouts(library).then(
    (list) => (live.value = list),
    () => undefined,
  )
  return (layout: LayoutDefinition | undefined) => (layout ? releases?.discardable(layout, live.value).live : undefined)
}

// Every app's library lays its pages out; a webview's only when its page has layouts.
export function hasLayouts(host: Pick<Host, 'workspaceFor'>, library: string) {
  const workspace = host.workspaceFor(library)
  return !workspace?.owner || workspace.layouts.length > 0
}
