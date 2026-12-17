import { Comment, Text } from 'vue'
import type { VNode } from 'vue'

const childrenOf = (vnode: VNode): VNode[] => (Array.isArray(vnode.children) ? (vnode.children as VNode[]) : [])

// Through the components and fragments it drew with, as a block's root may be either.
export function firstElement(vnode: VNode | undefined): Element | undefined {
  if (!vnode) return undefined
  if (vnode.component) return firstElement(vnode.component.subTree)
  if ((vnode.el as Node | null)?.nodeType === 1) return vnode.el as Element
  for (const child of childrenOf(vnode)) {
    const found = firstElement(child)
    if (found) return found
  }
  return undefined
}

export function drewSomething(vnode: VNode | undefined): boolean {
  if (!vnode || vnode.type === Comment) return false
  if (vnode.type === Text) return typeof vnode.children === 'string' && vnode.children.trim() !== ''
  return !!firstElement(vnode) || childrenOf(vnode).some(drewSomething)
}
