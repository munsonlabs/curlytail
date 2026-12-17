import { existsSync } from 'node:fs'
import { join } from 'node:path'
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

export const pagesIn = (base: string, webviews: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.keys(webviews).map((webview) => [webview, `${base}webviews/${webview}/`]))

export function missingWebview(webviews: Record<string, string>, kits: Record<string, unknown>): string | undefined {
  const missing = Object.keys(webviews).find((webview) => !Object.hasOwn(kits, webview))
  return missing && `The studio entry has no ${missing} webview for the page curlytail()'s webviews names: its webviews are defineApp's`
}
