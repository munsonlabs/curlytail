import { reactive } from 'vue'
import type { Definition, Kit, ValueInScope } from '@curlytail/core'
import { valuesInScope } from '@curlytail/core/editing'
import type { AnswerPath } from './answerPaths'
import { triedValues } from './triedValues'
import type { Tried } from './triedValues'

// What each widget's fetches answered when tried in the Data tab, by widget and fetch, kept while the studio is open.
export function useTried() {
  const tried = reactive<Record<string, Tried>>({})
  const setTried = (widget: string, name: string, paths: AnswerPath[]) => (tried[widget] = { ...tried[widget], [name]: paths })

  // What a node can read, and what a tried fetch answered that it hasn't spelt out already.
  function valuesAt(kit: Kit, definition: Definition, nodeId: string): ValueInScope[] {
    const values = valuesInScope(kit, definition, nodeId)
    const known = new Set(values.map((value) => value.path))
    return [...values, ...triedValues(tried[definition.id], kit, definition, nodeId).filter((value) => !known.has(value.path))]
  }

  return { setTried, valuesAt }
}
