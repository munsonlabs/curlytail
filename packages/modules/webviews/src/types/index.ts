import type { Definition, Kit, LayoutDefinition } from '@curlytail/core'
import type { HostApp, WebviewAi } from '@curlytail/editor/host'
import type { WebviewPartName } from '@curlytail/sdk/api'

// A whole page the app opens, as its studio entry declares it (`defineStudioEntry({ webviews })`).
export interface AppWebview {
  id: string
  name?: string
  description?: string
  icon?: string
  kit: Kit
  samples?: unknown[]
  widgets?: Definition[]
  layouts?: LayoutDefinition[]
  parts?: Record<string, WebviewPartName>
  context?: Record<string, unknown>
  ai?: WebviewAi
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
