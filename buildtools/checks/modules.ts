#!/usr/bin/env node
// How Curlytail's packages link up, and the map of it (buildtools/checks/modules.md):
// - Imports point down: foundation (core, sdk, editor) imports no host or module, a host no module, a module only
//   foundation and pegboard (its tests may also run it with hosts and other modules), each through an exported entry.
// - A module's `studio.js` loads its components lazily: no `.vue` imported at the top.
// - Every service a package asks for (`service('name')`) is in its `curlytail.uses` or `provides`, and every one it uses
//   is asked for. A service is optional, so one provided by none is shown on the map, not refused.
// - The published studio's other entries (`packages/studio/bundle/`) are what it's built from, so they may import any
//   package; an app (`apps/studio`, `apps/api`, `apps/example`) imports only those entries and their peers, as an
//   outside app does.
// - A relative import stays in its own workspace, or reaches the repo's own config (`RELATIVE_REACH`): anything else is
//   imported through a package's entry, where the rules above see it.
//
//   node buildtools/checks/modules.ts           checks
//   node buildtools/checks/modules.ts --write   writes modules.md beside it, then checks
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { filesUnder, report, workspaceFolders } from '../script.ts'

interface Package {
  folder: string
  name: string
  exports: Record<string, unknown>
  uses: string[]
  provides: string[]
  isModule: boolean
}

const MAP_FILE = 'buildtools/checks/modules.md'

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
const BUNDLE = 'packages/studio/bundle'

const CURLYTAIL_IMPORT = /(?:from|import\()\s*['"](@curlytail\/[^'"]+)['"]/g
const SERVICE_CALL = /\bservice(?:<[^>]*>)?\(\s*['"]([\w-]+)['"]/g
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

const codeFiles = (folder: string) => filesIn(folder, ['src', 'bin', 'bundle', 'test'])

const sourceFiles = (folder: string) => filesIn(folder, ['src', 'bin'])

function foldersAllowedFor(pkg: Package, file: string, packages: Package[]): string[] {
  if (file.startsWith(`${BUNDLE}/`)) return packages.map((each) => each.folder)
  if (!pkg.isModule) return MAY_IMPORT[pkg.folder] ?? []
  if (!file.startsWith(join(pkg.folder, 'test'))) return [...FOUNDATION, PEGBOARD]
  return [...FOUNDATION, PEGBOARD, ...HOSTS, ...packages.filter((each) => each.isModule).map((module) => module.folder)]
}

/** `@curlytail/core/editing` → `@curlytail/core` and `./editing`. */
function splitSpecifier(specifier: string): { packageName: string; entry: string } {
  const [scope, name, ...rest] = specifier.split('/')
  return { packageName: `${scope}/${name}`, entry: rest.length ? `./${rest.join('/')}` : '.' }
}

function importProblems(pkg: Package, packagesByName: Map<string, Package>): string[] {
  const problems: string[] = []
  for (const file of codeFiles(pkg.folder)) {
    const allowed = foldersAllowedFor(pkg, file, [...packagesByName.values()])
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

// Every code file of the repo's, from its root: none built, installed or ignored.
const trackedCode = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => /\.(?:m?[jt]s|vue)$/.test(file) && !file.endsWith('.d.ts'))

const APPS = ['apps/studio', 'apps/api', 'apps/example']

/** What an app may import of Curlytail's: `@curlytail/studio`'s entries, and its peers. */
function appProblems(packagesByName: Map<string, Package>): string[] {
  const studio = packagesByName.get('@curlytail/studio')
  const peers = Object.keys(JSON.parse(readFileSync('packages/studio/package.json', 'utf8')).peerDependencies ?? {})
  const appFiles = trackedCode.filter((file) => APPS.some((app) => file.startsWith(`${app}/`)))
  return appFiles.flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(CURLYTAIL_IMPORT)].flatMap(([, specifier]) => {
      const { packageName, entry } = splitSpecifier(specifier)
      if (peers.includes(packageName)) return []
      if (packageName !== studio?.name) return [`${file}: imports ${packageName}; an app imports @curlytail/studio and its peers alone`]
      return entry in studio.exports ? [] : [`${file}: imports ${specifier}, which @curlytail/studio doesn't export`]
    }),
  )
}

const RELATIVE_IMPORT = /(?:\bfrom|\bimport\(?)\s*['"](\.{1,2}\/[^'"?]+)/g

// What a relative import may reach outside its own workspace, each the repo's own and never published.
const RELATIVE_REACH: Record<string, string> = {
  'packages/vite.source.ts': 'the aliases a config or a test reads every package from source by',
  'packages/vite.lib.ts': "every package's build, the same for each",
  'buildtools/': "the repo's own scripts: a deploy's, tested beside the app it deploys, and the brand's marks",
  'apps/ai/src/vite.ts': "the AI in the API's dev server, loading modules that aren't published from source",
  'apps/example/aliases.ts': "the example's own packages read from source by its configs, as the repo's are",
}

const mayReach = (target: string) => Object.keys(RELATIVE_REACH).some((path) => target === path || (path.endsWith('/') && target.startsWith(path)))

/** Each relative import that leaves the workspace it's written in for anything but the repo's own config. */
function relativeImportProblems(): string[] {
  const workspaces = workspaceFolders()
  const workspaceOf = (file: string) => workspaces.filter((folder) => file.startsWith(`${folder}/`)).sort((a, b) => b.length - a.length)[0]
  return trackedCode.flatMap((file) => {
    const own = workspaceOf(file)
    if (!own) return []
    return [...readFileSync(file, 'utf8').matchAll(RELATIVE_IMPORT)].flatMap(([, specifier]) => {
      const target = join(dirname(file), specifier)
      if (target.startsWith(`${own}/`) || mayReach(target)) return []
      return [`${file}: imports ${specifier}, outside ${own}; import it through a package's entry`]
    })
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
  ...appProblems(packagesByName),
  ...relativeImportProblems(),
]

report(problems, {
  failed: 'Curlytail’s packages don’t link up as they should',
  passed: `Curlytail’s ${packages.length} packages link up as they should.`,
})
