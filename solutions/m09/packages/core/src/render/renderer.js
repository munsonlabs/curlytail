import { effectScope, inject, onScopeDispose, provide } from 'vue'
import { parseAction, parsePath, readPath } from '../definitions/paths.js'
import { sourcesIn } from '../kit/sources.js'

const RENDERER = Symbol('curlytail-renderer')

/**
 * What every node of one widget shares: its kit, reading a value path through the kit's sources (each set up the first
 * time a binding reaches it, inside the widget's own effect scope), and running a node's actions. `data` and `index`
 * are refs; `context()` is the app's context, `widget()` the widget's id.
 */
export function createRenderer({ kit, data, index, context, widget }) {
  const scope = effectScope()
  onScopeDispose(() => scope.stop())
  const source = sourcesIn(
    scope,
    (id) => kit().sources[id],
    () => ({ data, index, context: context() }),
  )

  /** A path's value: from `locals` first (a Repeat's `item` and `repeat`), else from the kit's source of that name. */
  function readValue(path, locals = {}) {
    const { negate, source: id, keys } = parsePath(path)
    const value = Object.hasOwn(locals, id) ? readPath(locals[id], keys) : readPath(source(id), keys)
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

  return { kit, readValue, run, clickHandler }
}

export const provideRenderer = (renderer) => provide(RENDERER, renderer)
export const useRenderer = () => inject(RENDERER)
