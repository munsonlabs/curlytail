import { effectScope, inject, onScopeDispose, provide, reactive } from 'vue'
import { parseAction, parsePath, readPath } from '../definitions/paths.js'
import { sourcesIn } from '../kit/sources.js'

const RENDERER = Symbol('curlytail-renderer')

/**
 * What every node of one widget shares: its kit, reading a value path through the kit's sources (each set up the first
 * time a binding reaches it, inside the widget's own effect scope), running a node's actions, and saying what went
 * wrong. `data` and `index` are refs; `context()` is the app's context, `widget()` the widget's id, `state()` the
 * definition's `state`; `nested`, whether a Widget block draws it inside another.
 */
export function createRenderer({ kit, data, index, context, widget, state = () => undefined, nested = false }) {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  const source = sourcesIn(
    scope,
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )

  // Made with the renderer, so each widget drawn has its own, starting from what its definition says.
  const changed = reactive(new Map())
  const stateValue = (name) => (changed.has(name) ? changed.get(name) : state()?.[name])
  const toggle = (name) => () => changed.set(name, !stateValue(name))

  /** `state.open`, the widget's own value; `state.toggle.open`, an action flipping it. */
  function stateRead([first, name]) {
    if (first === 'toggle') return name ? toggle(name) : undefined
    return first ? stateValue(first) : undefined
  }

  const sourceValue = (id, keys) => (id === 'state' ? stateRead(keys) : readPath(source(id), keys))

  /** A path's value: from `locals` first (a Repeat's `item` and `repeat`), else from the kit's source of that name. */
  function readValue(path, locals = {}) {
    const { negate, source: id, keys } = parsePath(path)
    const value = Object.hasOwn(locals, id) ? readPath(locals[id], keys) : sourceValue(id, keys)
    return negate ? !value : value
  }

  /**
   * Runs one of a node's actions (`binding`, `"actions.open"` or `{ action, arg }`): past the kit's guard, which may
   * stop it (false) or hold it until it answers (a promise), and heard by its track. Its paths read `locals` first, as
   * a binding's do. Answers the guard's verdict.
   */
  function run(node, binding, locals) {
    const { action, arg } = parseAction(binding)
    const fn = readValue(action, locals)
    const value = arg ? readValue(arg, locals) : undefined
    // No argument means none at all: passing the DOM event would land in parameters like `open(item?)`.
    const callAction = () => (typeof fn === 'function' ? (arg ? fn(value) : fn()) : undefined)
    const guarded = { action, arg: value, node: node.id, data: data.value, index: index.value, context: context() }
    const verdict = kit().guard?.(guarded)
    const settle = (ok) => {
      kit().track?.({ type: 'action', widget: widget(), ...guarded, blocked: !ok })
      if (ok) callAction()
    }
    if (verdict instanceof Promise) void verdict.then((ok) => settle(ok !== false))
    else settle(verdict !== false)
    return verdict
  }

  /** A node's click handler, when its `on` has a click: undefined when it hasn't. */
  function clickHandler(node, locals) {
    const binding = node.on?.click
    if (!binding) return undefined
    return (event) => {
      // A handled click belongs to this node, not to a clickable one around it (the Save button inside a tappable card).
      event.stopPropagation()
      run(node, binding, locals)
    }
  }

  /**
   * Says a node's error (`drawing` when it stopped it drawing) on the console and to the kit's track, as
   * `{ type: 'error', error, drawing, widget, node }`: a reader's page goes on, and the app still hears of it.
   */
  function report(error, { node, drawing }) {
    console.error(`[curlytail] "${node.id}" in "${widget()}" ${drawing ? 'couldn’t draw' : 'hit an error'}:`, error)
    kit().track?.({ type: 'error', error, drawing, widget: widget(), node: node.id })
  }

  return { nested, kit, readValue, run, clickHandler, report }
}

export const provideRenderer = (renderer) => provide(RENDERER, renderer)
export const useRenderer = () => inject(RENDERER)
