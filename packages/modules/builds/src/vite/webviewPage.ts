import { existsSync } from 'node:fs'
import { join, posix } from 'node:path'
import type { InlineConfig } from 'vite'

export interface WebviewPageBuild {
  page: string
  outDir: string
  // The install's folder, from the page's: what `import.meta.env.CURLYTAIL_INSTALL` is on it, for its app.json.
  install: string
  mode: 'production' | 'development'
}

// Its own Vite app, by its own config when it has one, opened from wherever the install is: its files from its own folder.
export function webviewConfig({ page, outDir, install, mode }: WebviewPageBuild): InlineConfig {
  const own = ['vite.config.ts', 'vite.config.js'].map((name) => join(page, name)).find((file) => existsSync(file))
  return {
    root: page,
    configFile: own ?? false,
    mode,
    logLevel: 'warn',
    base: './',
    define: { 'import.meta.env.CURLYTAIL_INSTALL': JSON.stringify(install) },
    build: { outDir, emptyOutDir: true, minify: mode === 'production', rollupOptions: { cwd: page, input: join(page, 'index.html') } },
  }
}

const pathBetween = (from: string, to: string): string => `${posix.relative(from, to)}/`

export interface InstallPaths {
  base: string
  webviewsBase?: string
}

const pageAt = (webview: string, webviewsBase: string) => `${webviewsBase}${webview}/`

// Each webview's page from the install: in its version's folder, or at `webviewsBase` in the site, an address no build
// changes, for a native app to open.
export const pagesIn = (prefix: string, webviews: Record<string, string>, { base, webviewsBase }: InstallPaths): Record<string, string> =>
  Object.fromEntries(
    Object.keys(webviews).map((webview) => [
      webview,
      webviewsBase ? pathBetween(base, pageAt(webview, webviewsBase)) : `${prefix}webviews/${webview}/`,
    ]),
  )

// The install from a webview's page: back up out of the version's folder (`inVersion`), or across from `webviewsBase`.
export const installFrom = (webview: string, inVersion: string, { base, webviewsBase }: InstallPaths): string =>
  webviewsBase ? pathBetween(pageAt(webview, webviewsBase), base) : inVersion

export function missingWebview(webviews: Record<string, string>, kits: Record<string, unknown>): string | undefined {
  const missing = Object.keys(webviews).find((webview) => !Object.hasOwn(kits, webview))
  return missing && `The studio entry has no ${missing} webview for the page curlytail()'s webviews names: its webviews are defineStudioEntry's`
}
