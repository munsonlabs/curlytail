import { existsSync, readdirSync, realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { defaultClientConditions, defaultServerConditions, runnerImport } from 'vite-plus'
import type { UserConfig } from 'vite-plus'
import { readPackageJson } from '../../utils/package.ts'

/**
 * The export condition a workspace's packages name their source file under. Never `source`: packages on npm publish
 * one of their own, some pointing at files they don't ship.
 */
export const WORKSPACE_SOURCE = 'workspace-source'

/**
 * A workspace's own packages read from their source by that condition, so nothing is built before a test or a dev
 * server runs. A package without it resolves as it always would; `false` turns it off.
 */
export function sourceResolve(condition: string | false = WORKSPACE_SOURCE): Pick<UserConfig, 'resolve' | 'ssr' | 'environments'> {
  if (!condition) return {}
  return {
    resolve: { conditions: [condition, ...defaultClientConditions] },
    ssr: { resolve: { conditions: [condition, ...defaultServerConditions] } },
    // Where Vitest runs a project's global setup, with conditions of its own.
    environments: { __vitest__: { resolve: { conditions: [condition] } } },
  }
}

// Looking up from `from` as Node does, its links followed.
function packageFolder(name: string, from: string): string | undefined {
  for (let folder = from; ; folder = dirname(folder)) {
    const found = join(folder, 'node_modules', name)
    if (existsSync(join(found, 'package.json'))) return realpathSync(found)
    if (dirname(folder) === folder) return undefined
  }
}

function fileUnder(entry: unknown, condition: string): string | undefined {
  if (!entry || typeof entry !== 'object') return undefined
  const conditions = entry as Record<string, unknown>
  if (typeof conditions[condition] === 'string') return conditions[condition]
  return fileUnder(conditions.node, condition) ?? fileUnder(conditions.default, condition)
}

/**
 * The source file a bare import's entry names under `condition`, its server half where it has one; none for a package
 * without it, which then resolves as it always would.
 */
export function sourceFileOf(specifier: string, condition = WORKSPACE_SOURCE, from = process.cwd()): string | undefined {
  if (/^[./\0]/.test(specifier)) return undefined
  const name = specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')
  const folder = packageFolder(name, from)
  const file = folder && fileUnder(readPackageJson(folder).exports?.[`.${specifier.slice(name.length)}`], condition)
  return folder && file ? join(folder, file) : undefined
}

// Each folder the root's `workspaces` names, a `*` its folders.
function workspacePackages(from = process.cwd()): string[] {
  for (let folder = from; ; folder = dirname(folder)) {
    const { workspaces } = readPackageJson(folder)
    if (Array.isArray(workspaces)) {
      const folders = (pattern: string): string[] => {
        if (!pattern.endsWith('/*')) return [join(folder, pattern)]
        const parent = join(folder, pattern.slice(0, -2))
        if (!existsSync(parent)) return []
        return readdirSync(parent, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => join(parent, entry.name))
      }
      return workspaces.flatMap(folders).flatMap((each) => readPackageJson(each).name ?? [])
    }
    if (dirname(folder) === folder) return []
  }
}

/**
 * A module read from the workspace's source, for a config: Node reads a config's own imports from each package's
 * build. Vite's runner takes its first module by its path, then resolves the rest by `condition`.
 */
export async function importFromSource<Module>(specifier: string, condition = WORKSPACE_SOURCE): Promise<Module> {
  // The workspace's own packages are its source, never handed to Node, which reads none of it.
  const inline = { resolve: { conditions: [condition], noExternal: workspacePackages() } }
  const entry = sourceFileOf(specifier, condition) ?? specifier
  const { module } = await runnerImport<Module>(entry, { configFile: false, logLevel: 'silent', environments: { inline } })
  return module
}
