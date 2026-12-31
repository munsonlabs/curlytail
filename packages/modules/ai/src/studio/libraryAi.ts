import type { Host } from '@curlytail/editor/host'
import type { AiGuide } from '../types/index'

// What a library tells the AI: its guide's examples (`ai.guide`), and its ideas, widgets to make (`ai.suggestions`) and
// changes to offer as one's edited (`ai.changes`).
export interface LibraryAi {
  guide?: AiGuide
  suggestions?: unknown[]
  changes?: unknown[]
}

// Its app's. A webview's library lays its webview's over them: its guide's examples win, and its ideas are its own, with
// no widgets to make where it gives none, as its page draws only the widgets its parts name.
export function libraryAi(host: Pick<Host, 'appOf' | 'workspaceFor' | 'service'>, library?: string): LibraryAi {
  const app = (host.appOf(library) as { ai?: LibraryAi } | undefined)?.ai ?? {}
  if (!library || !host.workspaceFor(library)?.owner) return app
  const webview: LibraryAi = host.service('webviews')?.aiOf(library) ?? {}
  return { guide: { ...app.guide, ...webview.guide }, suggestions: webview.suggestions ?? [], changes: webview.changes }
}
