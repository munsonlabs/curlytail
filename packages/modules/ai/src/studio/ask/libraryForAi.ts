import type { Definition } from '@curlytail/core'
import { withComponents } from '@curlytail/core/editing'
import type { LibraryWorkspace } from '@curlytail/editor/host'

// A library as the AI's asked about it: its kit with its components as blocks (as they are to its widgets), its samples,
// and its widgets, read as they are now.
export const libraryForAi = (workspace: LibraryWorkspace, widgets: () => readonly Definition[]) => ({
  kit: () => withComponents(workspace.kit, [...widgets()]),
  samples: () => workspace.samples.value,
  sampleKey: workspace.sampleKey,
  widgets,
  samplesUrls: () => workspace.feeds?.value.map((feed) => feed.url) ?? [],
  kitSamples: () => workspace.kitSamples,
  layoutSamples: () => workspace.layoutSamples,
  setSamples: (list: readonly unknown[]) => workspace.setSamples(list),
})
