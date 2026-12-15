import { effectScope, inject, provide } from 'vue'
import type { InjectionKey, Ref } from 'vue'
import { parseAction, parsePath, readPath } from '../definitions/paths'
import { sourcesIn } from '../kit/sources'
import type { ActionBinding, GuardedAction, Kit, TreeNode } from '../types'

export type ClickHandler = (event: MouseEvent) => void

export interface Renderer {
  kit: () => Kit
  readValue: (path: string) => unknown
  clickHandler: (node: TreeNode) => ClickHandler | undefined
}

export interface RendererOptions {
  kit: () => Kit
  data: Readonly<Ref<unknown>>
  index: Readonly<Ref<number>>
  context: () => unknown
  widget: () => string
}

const RENDERER: InjectionKey<Renderer> = Symbol('curlytail-renderer')

// Made in a component's setup, its scope is the component's, so it stops when the widget unmounts.
export function createRenderer({ kit, data, index, context, widget }: RendererOptions): Renderer {
  const source = sourcesIn(
    effectScope(),
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )

  function readValue(path: string): unknown {
    const { negate, source: id, keys } = parsePath(path)
    const value = readPath(source(id), keys)
    return negate ? !value : value
  }

  function run(node: TreeNode, binding: ActionBinding): void {
    const { action, arg } = parseAction(binding)
    const fn = readValue(action)
    const value = arg ? readValue(arg) : undefined
    // With no arg, nothing at all: the DOM event would land in parameters like `open(story?)`.
    const call = () => typeof fn === 'function' && (arg ? fn(value) : fn())
    const guarded: GuardedAction = { action, arg: value, node: node.id, data: data.value, index: index.value, context: context() }
    const settle = (allowed: boolean) => {
      kit().track?.({ type: 'action', widget: widget(), ...guarded, blocked: !allowed })
      if (allowed) call()
    }
    const verdict = kit().guard?.(guarded)
    if (verdict instanceof Promise) void verdict.then((answer) => settle(answer !== false))
    else settle(verdict !== false)
  }

  function clickHandler(node: TreeNode): ClickHandler | undefined {
    const binding = node.on?.click
    if (!binding) return undefined
    return (event) => {
      // The click is this node's, not a clickable one's around it: Save inside a tappable card only saves.
      event.stopPropagation()
      run(node, binding)
    }
  }

  return { kit, readValue, clickHandler }
}

export const insideWidget = (): boolean => inject(RENDERER, null) !== null

export const provideRenderer = (renderer: Renderer): void => provide(RENDERER, renderer)

export function useRenderer(): Renderer {
  const renderer = inject(RENDERER)
  if (!renderer) throw new Error('[curlytail] A WidgetNode is drawn only inside a <Widget>, which gives it the values it reads.')
  return renderer
}
