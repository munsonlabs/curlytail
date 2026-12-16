import { ref } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { STATE_PROPERTIES } from '@curlytail/core/editing'
import type { StyleField } from '../types'

// Shared, so the canvas shows the state Style edits.
export const styleState = ref<StyleField>('style')

// The rule core's stylesheet has for a state, keyed on the node rather than on `:hover`, so it's drawn without happening.
export function forcedStateCss(node: TreeNode | undefined, state: StyleField): string {
  if (!node || state === 'style' || !node[state]) return ''
  const at = `[data-node-id="${CSS.escape(node.id)}"]`
  return Object.keys(node[state])
    .filter((property) => (STATE_PROPERTIES as readonly string[]).includes(property))
    .map((property) => `${at}.w-${state}-${property} { ${property}: var(--ws-${state}-${property}) !important; }`)
    .join('\n')
}
