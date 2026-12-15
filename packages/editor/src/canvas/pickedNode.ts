export interface PickedNode {
  widgetId?: string
  nodeId: string
}

export const nodeSelector = (nodeId: string): string => `[data-node-id="${CSS.escape(nodeId)}"]`

export function pickedNode(target: EventTarget | null): PickedNode | undefined {
  if (!(target instanceof Element)) return undefined
  const node = target.closest('[data-node-id]')
  const nodeId = node?.getAttribute('data-node-id')
  if (!nodeId) return undefined
  return { widgetId: node?.closest('[data-widget]')?.getAttribute('data-widget') ?? undefined, nodeId }
}
