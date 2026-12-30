import type { PointedAt } from '@curlytail/sdk/api'

export interface Picked {
  widget: string
  node: string
}

export function nodeAt(target: EventTarget | null): { picked: Picked; element: HTMLElement } | undefined {
  const element = (target as Element | null)?.closest?.<HTMLElement>('[data-node-id]')
  const widget = element?.closest<HTMLElement>('[data-widget]')
  return element && widget ? { picked: { widget: widget.dataset.widget!, node: element.dataset.nodeId! }, element } : undefined
}

export function pointAt(x: number, y: number): PointedAt {
  const found = nodeAt(document.elementFromPoint(x, y))
  if (!found) return {}
  const { top, left, width, height } = found.element.getBoundingClientRect()
  return { ...found.picked, box: { top, left, width, height }, at: height ? Math.min(1, Math.max(0, (y - top) / height)) : 0.5 }
}
