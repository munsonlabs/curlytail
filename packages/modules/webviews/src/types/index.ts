import type { Definition, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import type { HostApp } from '@curlytail/editor/host'

// A part a webview's page draws by name: a widget, by its id, or a layout (`{ layout: id }`).
export type WebviewPart = string | { layout: string }

// A whole page the app opens, as its studio entry declares it (`defineApp({ webviews })`).
export interface AppWebview {
  id: string
  name?: string
  description?: string
  icon?: string
  kit: Kit
  samples?: unknown[]
  widgets?: Definition[]
  layouts?: LayoutDefinition[]
  parts?: Record<string, WebviewPart>
  context?: Record<string, unknown>
}

// An app as a library has it, with its webviews and where its install has each one's page.
export interface WebviewsApp extends HostApp {
  webviews?: AppWebview[]
  webviewPages?: Record<string, string>
}

// One of a library's webviews: the app's, the library it's of, and its page where the install has one.
export interface Webview extends AppWebview {
  owner: string
  library: string
  page?: string
}

// What a release takes of each webview, or why it can't go.
export interface WebviewToPublish {
  kit: Kit
  widgets: Definition[]
  layouts?: LayoutDefinition[]
  vars?: TokenValues
}

export type WebviewParts = { parts: Record<string, WebviewToPublish>; problem?: undefined } | { parts?: undefined; problem: string }
