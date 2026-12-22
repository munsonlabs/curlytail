/** The page's scheme, and so the editor's theme. */
export type PageScheme = 'light' | 'dark'

export interface EditorTheme {
  value: PageScheme
  label: string
  icon: string
}

/** A route as a page change sees it: Vue Router's, as far as `transitionPages` and `fadePagesIn` read one. */
export interface PageRoute {
  path: string
  matched: unknown[]
}

/** The part of Vue Router `transitionPages` and `fadePagesIn` hook into. */
export interface PageRouter {
  beforeResolve: (guard: (to: PageRoute, from: PageRoute) => Promise<void> | void) => unknown
  afterEach: (hook: (to: PageRoute, from: PageRoute) => unknown) => unknown
}
