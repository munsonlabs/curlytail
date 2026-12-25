import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export interface PackageJson {
  name?: string
  exports?: Record<string, unknown>
  workspaces?: string[]
}

/** The package.json in `folder`, the package being built, or `{}` when there's none. */
export function readPackageJson(folder = process.cwd()): PackageJson {
  const path = resolve(folder, 'package.json')
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf-8')) as PackageJson) : {}
}

/** Where the app in `folder` is served from: `VITE_BASE_<ITS_NAME>`, else the root. */
export function getPackageBase(folder = process.cwd()): string {
  const key = (readPackageJson(folder).name ?? '')
    .replace(/^@/, '')
    .replace(/[/\-.]/g, '_')
    .toUpperCase()
  return process.env[`VITE_BASE_${key}`] ?? '/'
}
