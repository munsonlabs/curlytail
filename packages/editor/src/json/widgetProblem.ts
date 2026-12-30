import type { Definition } from '@curlytail/core'
import { isRecord } from '@curlytail/core/definitions'

// `kept`: a webview's parts, `{ <widget>: <part> }`, whose page asks for each by its id.
export function widgetProblem(
  typed: unknown,
  widgets: readonly Definition[],
  openId: string | undefined,
  kept: Record<string, string> = {},
): string | undefined {
  if (!isRecord(typed)) return 'A widget is an object: { "id", "root", … }'
  if (typeof typed.id !== 'string' || !typed.id) return 'A widget needs an id'
  if (!isRecord(typed.root)) return 'A widget needs a root'
  if (openId && kept[openId] && typed.id !== openId) return `It’s the page’s ${kept[openId]}: the page asks for “${openId}”, so its id stays`
  if (typed.id !== openId && widgets.some((widget) => widget.id === typed.id)) return `Another widget is “${typed.id}”`
  return undefined
}
