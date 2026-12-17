import { shallowRef } from 'vue'
import { unknownFeatures } from '../formats/features'
import { upgradeLayout } from '../formats/layoutFormat'
import type { LayoutDefinition, LibraryIndex } from '../types'
import { isDrawableLayout } from './drawable'

// One from a newer Curlytail, or using a feature this one doesn't know, is left out, as such a widget is, and so is one
// whose sections, slots or variants couldn't be read.
function readable(given: unknown): LayoutDefinition[] {
  if (!isDrawableLayout(given)) return []
  const { value, problem } = upgradeLayout(given as LayoutDefinition)
  return problem || unknownFeatures(value, 'layout').length ? [] : [value]
}

// Asked for only by what lays items out, so an app drawing widgets alone never reads them.
export function layoutLoader(base: URL, readJson: (url: URL) => Promise<unknown>) {
  const layouts = shallowRef<readonly LayoutDefinition[]>([])
  let asked: { file: string | undefined; request: Promise<readonly LayoutDefinition[]> } | undefined

  function loadLayouts(index: LibraryIndex): Promise<readonly LayoutDefinition[]> {
    if (asked && asked.file === index.layouts) return asked.request
    const file = index.layouts
    const request = file ? readJson(new URL(file, base)).then((list) => (Array.isArray(list) ? list.flatMap(readable) : [])) : Promise.resolve([])
    const current = { file, request }
    asked = current
    // A newer index may have asked for its own since, and an older answer, come late, mustn't undo it.
    request.then(
      (read) => {
        if (asked === current) layouts.value = read
      },
      () => {
        if (asked === current) asked = undefined
      },
    )
    return request
  }

  const wasAsked = (): boolean => asked !== undefined

  return { layouts, loadLayouts, wasAsked }
}
