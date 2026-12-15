#!/usr/bin/env node
// How Curlytail's packages link up, and the map of it (docs/modules.md):
// - Imports point down: foundation (core, sdk, editor) imports no host or module, a host no module, a module only
//   foundation and pegboard (its tests may also run it with hosts and other modules), each through an exported entry.
// - A module's `studio.js` loads its components lazily: no `.vue` imported at the top.
// - Every service a package asks for (`service('name')`) is in its `curlytail.uses` or `provides`, and every one it uses
//   is asked for. A service is optional, so one provided by none is shown on the map, not refused.
// - A studio app's pages and server list the same modules that have both parts.
//
//   node buildtools/checks/modules.ts           checks
//   node buildtools/checks/modules.ts --write   writes docs/modules.md, then checks
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { filesUnder, report, workspaceFolders } from '../script.ts'

interface Package {
  folder: string
  name: string
  exports: Record<string, unknown>
  uses: string[]
  provides: string[]
  isModule: boolean
}

const MAP_FILE = 'docs/modules.md'

// The UI kit: it knows nothing of Curlytail, and only what draws (the editor, the studio, a module) uses it.
const PEGBOARD = 'packages/pegboard'

const MAY_IMPORT: Record<string, string[]> = {
  'packages/core': [],
  'packages/sdk': ['packages/core'],
  'packages/editor': ['packages/core', 'packages/sdk', PEGBOARD],
  'packages/server': ['packages/core', 'packages/sdk'],
  'packages/studio': ['packages/core', 'packages/sdk', 'packages/editor', PEGBOARD],
  [PEGBOARD]: [],
}
const FOUNDATION = ['packages/core', 'packages/sdk', 'packages/editor']
const HOSTS = ['packages/server', 'packages/studio']

const CURLYTAIL_IMPORT = /(?:from|import\()\s*['"](@curlytail\/[^'"]+)['"]/g
const SERVICE_CALL = /\bservice\(\s*['"]([\w-]+)['"]/g
const TOP_LEVEL_VUE_IMPORT = /^import\s[^\n]*['"][^'"\n]+\.vue['"]/m

function curlytailPackages(): Package[] {
  return workspaceFolders()
    .filter((folder) => folder.startsWith('packages/') && !folder.startsWith('packages/third-party/'))
    .map((folder) => {
      const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))
      return {
        folder,
        name: manifest.name,
        exports: manifest.exports ?? {},
        uses: manifest.curlytail?.uses ?? [],
        provides: manifest.curlytail?.provides ?? [],
        isModule: folder.startsWith('packages/modules/'),
      }
    })
}

function filesIn(folder: string, parts: string[]): string[] {
  return parts
    .flatMap((part) => filesUnder(join(folder, part)).map((file) => join(folder, part, file)))
    .filter((file) => /\.(?:m?[jt]s|vue)$/.test(file) && !file.endsWith('.d.ts'))
}

const codeFiles = (folder: string) => filesIn(folder, ['src', 'bin', 'test'])

const sourceFiles = (folder: string) => filesIn(folder, ['src', 'bin'])

function foldersAllowedFor(pkg: Package, file: string, modules: Package[]): string[] {
  if (!pkg.isModule) return MAY_IMPORT[pkg.folder] ?? []
  if (!file.startsWith(join(pkg.folder, 'test'))) return [...FOUNDATION, PEGBOARD]
  return [...FOUNDATION, PEGBOARD, ...HOSTS, ...modules.map((module) => module.folder)]
}

/** `@curlytail/core/editing` → `@curlytail/core` and `./editing`. */
function splitSpecifier(specifier: string): { packageName: string; entry: string } {
  const [scope, name, ...rest] = specifier.split('/')
  return { packageName: `${scope}/${name}`, entry: rest.length ? `./${rest.join('/')}` : '.' }
}

function importProblems(pkg: Package, packagesByName: Map<string, Package>): string[] {
  const problems: string[] = []
  for (const file of codeFiles(pkg.folder)) {
    const allowed = foldersAllowedFor(
      pkg,
      file,
      [...packagesByName.values()].filter((each) => each.isModule),
    )
    for (const [, specifier] of readFileSync(file, 'utf8').matchAll(CURLYTAIL_IMPORT)) {
      const { packageName, entry } = splitSpecifier(specifier)
      const imported = packagesByName.get(packageName)
      if (!imported || imported === pkg) continue
      if (!allowed.includes(imported.folder)) problems.push(`${file}: imports ${packageName}, which ${pkg.name} may not`)
      else if (!(entry in imported.exports)) problems.push(`${file}: imports ${specifier}, which ${packageName} doesn't export`)
    }
  }
  return problems
}

function lazyStudioProblems(pkg: Package): string[] {
  const studioFile = join(pkg.folder, 'src/studio.ts')
  if (!pkg.isModule || !existsSync(studioFile)) return []
  if (!TOP_LEVEL_VUE_IMPORT.test(readFileSync(studioFile, 'utf8'))) return []
  return [`${studioFile}: imports a .vue at the top; load it with lazy(() => import(…)) instead`]
}

function serviceProblems(pkg: Package): string[] {
  const problems: string[] = []
  const asked = new Set<string>()
  for (const file of sourceFiles(pkg.folder)) {
    for (const [, service] of readFileSync(file, 'utf8').matchAll(SERVICE_CALL)) {
      asked.add(service)
      if (!pkg.uses.includes(service) && !pkg.provides.includes(service))
        problems.push(`${file}: asks for the service "${service}", which isn't in ${pkg.name}'s uses`)
    }
  }
  for (const service of pkg.uses.filter((used) => !asked.has(used)))
    problems.push(`${pkg.folder}/package.json: uses the service "${service}", which nothing in ${pkg.name} asks for`)
  return problems
}

function moduleMap(packages: Package[], provided: Set<string>): string {
  const heading = '# Modules\n\nWritten by `node buildtools/checks/modules.ts --write`: what each package uses and provides.\n'
  const shown = packages.filter((pkg) => pkg.isModule || pkg.uses.length || pkg.provides.length)
  if (shown.length === 0) return `${heading}\nNo modules yet.\n`
  const usedService = (service: string) => (provided.has(service) ? service : `${service} (nothing provides it yet)`)
  const rows = shown.map((pkg) => `| ${pkg.name} | ${pkg.uses.map(usedService).join(', ') || '—'} | ${pkg.provides.join(', ') || '—'} |`)
  return `${heading}\n| Package | Uses | Provides |\n| --- | --- | --- |\n${rows.join('\n')}\n`
}

// The formatter pads the map's table.
const unpadded = (text: string) => text.replace(/ +/g, ' ').replace(/-{3,}/g, '---')

function mapProblems(map: string): string[] {
  const written = existsSync(MAP_FILE) ? readFileSync(MAP_FILE, 'utf8') : ''
  return unpadded(written) === unpadded(map) ? [] : [`${MAP_FILE} is out of date: run node buildtools/checks/modules.ts --write`]
}

const STUDIO_APPS = [{ pages: 'apps/studio/src/modules.ts', server: 'apps/studio/functions/[[path]].ts' }]

/** `@curlytail/releases/studio` → `@curlytail/releases`. */
function modulesListed(file: string): Set<string> {
  if (!existsSync(file)) return new Set()
  const names = [...readFileSync(file, 'utf8').matchAll(CURLYTAIL_IMPORT)].map(([, specifier]) => splitSpecifier(specifier).packageName)
  return new Set(names)
}

function studioAppProblems(packages: Package[]): string[] {
  const both = packages.filter((pkg) => pkg.isModule && './studio' in pkg.exports && './server' in pkg.exports)
  return STUDIO_APPS.flatMap(({ pages, server }) => {
    const [inPages, inServer] = [modulesListed(pages), modulesListed(server)]
    return both
      .filter((pkg) => inPages.has(pkg.name) !== inServer.has(pkg.name))
      .map((pkg) => `${inPages.has(pkg.name) ? server : pages}: ${pkg.name} is in the other list, and not in this one`)
  })
}

const packages = curlytailPackages()
const packagesByName = new Map(packages.map((pkg) => [pkg.name, pkg]))
const provided = new Set(packages.flatMap((pkg) => pkg.provides))
const map = moduleMap(packages, provided)

if (process.argv.includes('--write')) writeFileSync(MAP_FILE, map)

const problems = [
  ...packages.flatMap((pkg) => importProblems(pkg, packagesByName)),
  ...packages.flatMap(lazyStudioProblems),
  ...packages.flatMap(serviceProblems),
  ...mapProblems(map),
  ...studioAppProblems(packages),
]

report(problems, {
  failed: 'Curlytail’s packages don’t link up as they should',
  passed: `Curlytail’s ${packages.length} packages link up as they should.`,
})
