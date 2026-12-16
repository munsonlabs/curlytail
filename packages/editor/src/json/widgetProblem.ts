import type { Definition } from '@curlytail/core'

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export function widgetProblem(typed: unknown, widgets: readonly Definition[], openId: string | undefined): string | undefined {
  if (!isObject(typed)) return 'A widget is an object: { "id", "root", … }'
  if (typeof typed.id !== 'string' || !typed.id) return 'A widget needs an id'
  if (!isObject(typed.root)) return 'A widget needs a root'
  if (typed.id !== openId && widgets.some((widget) => widget.id === typed.id)) return `Another widget is “${typed.id}”`
  return undefined
}
