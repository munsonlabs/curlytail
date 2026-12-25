import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { readPackageJson } from './package.ts'

/** The library's entries, from its package.json's `exports`, only with `AUTO_ENTRIES` set; `src/index.ts` with none. */
export function getLibEntries(folder = process.cwd()): Record<string, string> {
  if (!process.env.AUTO_ENTRIES) return {}
  const { exports } = readPackageJson(folder)
  const src = resolve(folder, 'src')
  if (!exports) return { index: resolve(src, 'index.ts') }

  const entries: Record<string, string> = {}
  for (const [key, value] of Object.entries(exports)) {
    const importPath = typeof value === 'string' ? value : (value as { import?: string }).import
    if (!importPath?.match(/\.[cm]?js$/)) continue
    const name = key === '.' ? 'index' : key.replace(/^\.\//, '')
    const srcPath = name === 'index' ? resolve(src, 'index.ts') : resolve(src, name, 'index.ts')
    if (!existsSync(srcPath)) {
      console.warn(`Entry not found: ${srcPath}, skipping`)
      continue
    }
    entries[name] = srcPath
  }
  return entries
}
