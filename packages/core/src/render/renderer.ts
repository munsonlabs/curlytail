import { effectScope, inject, provide, reactive } from 'vue'
import type { EffectScope, InjectionKey, Ref, Slot } from 'vue'
import { parseAction, parsePath, readPath } from '../definitions/paths'
import { STATE_TOGGLE } from '../definitions/names'
import { sourcesIn } from '../kit/sources'
import type { ActionBinding, Block, Definition, GuardedAction, Kit, Locals, Placeholder, Scheme, TreeNode } from '../types'
import { fetchesIn } from './fetching'

type ClickHandler = (event: Event) => void

type EventHandlers = Record<string, (carried?: unknown) => void>

interface Renderer {
  nested: boolean
  scheme: () => Scheme
  kit: () => Kit
  eager: () => boolean
  data: Readonly<Ref<unknown>>
  readValue: (path: string, locals?: Locals) => unknown
  clickHandler: (node: TreeNode, locals: Locals) => ClickHandler | undefined
  eventHandlers: (node: TreeNode, locals: Locals, block: Block) => EventHandlers
  run: (node: TreeNode, binding: ActionBinding, locals: Locals, carried?: Carried) => void
  scope: EffectScope
  placeholder: () => Slot<Placeholder> | undefined
  report: (error: unknown, at: { node?: TreeNode; drawing: boolean }) => void
}

// What an event carries, when its binding names no arg of its own.
interface Carried {
  value?: unknown
}

interface RendererOptions {
  nested: boolean
  scheme: () => Scheme
  kit: () => Kit
  data: Readonly<Ref<unknown>>
  index: Readonly<Ref<number>>
  context: () => unknown
  widget: () => string
  fetches: () => Definition['fetch']
  state: () => Definition['state']
  placeholder: () => Slot<Placeholder> | undefined
  eager: () => boolean
}

const RENDERER: InjectionKey<Renderer> = Symbol('curlytail-renderer')

// One object for every draw, so the root's props never change by being handed a new empty one.
export const NO_LOCALS: Locals = Object.freeze({})

// Made in a component's setup, its scope is the component's, so it stops when the widget unmounts.
export function createRenderer({ nested, scheme, kit, data, index, context, widget, fetches, state, placeholder, eager }: RendererOptions): Renderer {
  const scope = effectScope()
  const source = sourcesIn(
    scope,
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )
  const fetched = fetchesIn(scope, (name) => fetches()?.[name], { kit, data, context })

  // Made with the renderer, so each widget drawn has its own, starting from what its definition says.
  const changed = reactive(new Map<string, unknown>())
  const stateValue = (name: string): unknown => (changed.has(name) ? changed.get(name) : state()?.[name])
  const toggle = (name: string) => () => changed.set(name, !stateValue(name))
  function stateRead([first, name]: readonly string[]): unknown {
    if (first === STATE_TOGGLE) return name ? toggle(name) : undefined
    return first ? stateValue(first) : undefined
  }

  function sourceValue(id: string, keys: readonly string[]): unknown {
    if (id === 'state') return stateRead(keys)
    if (id === 'fetch') return keys.length ? readPath(fetched(keys[0]!), keys.slice(1)) : undefined
    return readPath(source(id), keys)
  }

  // hasOwn, not `locals[id]`: an item can be 0, "" or null and still be the item, and `toString` is no local.
  function readValue(path: string, locals: Locals = NO_LOCALS): unknown {
    const { negate, source: id, keys } = parsePath(path)
    const value = Object.hasOwn(locals, id) ? readPath(locals[id], keys) : sourceValue(id, keys)
    return negate ? !value : value
  }

  function run(node: TreeNode, binding: ActionBinding, locals: Locals, carried: Carried = {}): void {
    const { action, arg } = parseAction(binding)
    const fn = readValue(action, locals)
    const value = arg ? readValue(arg, locals) : carried.value
    // With nothing to pass, nothing at all: the DOM event would land in parameters like `open(story?)`.
    const passes = !!arg || 'value' in carried
    // Async, so an action that throws or rejects is said here: Vue hears only a promise its handler returns.
    const call = async () => {
      if (typeof fn === 'function') await (passes ? fn(value) : fn())
    }
    const failed = (error: unknown) => report(error, { node, drawing: false })
    const guarded: GuardedAction = { action, arg: value, node: node.id, data: data.value, index: index.value, context: context() }
    const settle = (allowed: boolean) => {
      kit().track?.({ type: 'action', widget: widget(), ...guarded, blocked: !allowed })
      if (allowed) void call().catch(failed)
    }
    const verdict = kit().guard?.(guarded)
    // A guard that fails is said, and lets nothing through.
    if (verdict instanceof Promise) void verdict.then((answer) => settle(answer !== false)).catch(failed)
    else settle(verdict !== false)
  }

  function clickHandler(node: TreeNode, locals: Locals): ClickHandler | undefined {
    const binding = node.on?.click
    if (!binding) return undefined
    return (event) => {
      // The click is this node's, not a clickable one's around it: Save inside a tappable card only saves.
      event.stopPropagation()
      run(node, binding, locals)
    }
  }

  // Each of the block's own events the node binds, run as a tap is, handed what the block emitted with it.
  function eventHandlers(node: TreeNode, locals: Locals, block: Block): EventHandlers {
    const bound = Object.keys(block.events ?? {}).filter((event) => node.on?.[event])
    const handler =
      (event: string) =>
      (...emitted: unknown[]) =>
        run(node, node.on![event]!, locals, emitted.length ? { value: emitted[0] } : {})
    return Object.fromEntries(bound.map((event) => [event, handler(event)]))
  }

  function report(error: unknown, { node, drawing }: { node?: TreeNode; drawing: boolean }): void {
    const where = node ? `"${node.id}" in "${widget()}"` : `"${widget()}"`
    console.error(`[curlytail] ${where} ${drawing ? 'couldn’t draw' : 'hit an error'}:`, error)
    kit().track?.({ type: 'error', error, drawing, widget: widget(), ...(node && { node: node.id }) })
  }

  return { nested, scheme, kit, eager, data, readValue, run, scope, clickHandler, eventHandlers, placeholder, report }
}

export const provideRenderer = (renderer: Renderer): void => provide(RENDERER, renderer)

export function useRenderer(): Renderer {
  const renderer = inject(RENDERER)
  if (!renderer) throw new Error('[curlytail] A WidgetNode is drawn only inside a <Widget>, which gives it the values it reads.')
  return renderer
}
