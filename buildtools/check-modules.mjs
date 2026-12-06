#!/usr/bin/env node
/**
 * Checks how Curlytail's packages link up, and writes down the map of it.
 *
 * - Imports point down: foundation (core, sdk, editor) imports no host or module, a host imports no module, and a
 *   module imports only foundation, never another module (its tests may run it with a host and other modules). Each
 *   through an entry its package exports.
 * - A module's `studio.js` loads its components lazily: no `.vue` imported at the top.
 * - Every service a package's code asks for (`service('name')`) is in its `curlytail.uses` (or its `provides`: its
 *   own), and every one in its `uses` is asked for. A service is always optional: with no package providing it, `service` gives nothing and what needs it hides, so one used but provided
 *   by none is shown on the map, not refused.
 * - `docs/modules.md`, the map of every module, is as this script writes it.
 * - A studio app's two lists of modules, its pages' (`src/modules.js`) and its server's (`server.js`), name the same
 *   modules: one with a studio part and a server part is in both or neither.
 *
 *   node buildtools/check-modules.mjs           checks
 *   node buildtools/check-modules.mjs --write   writes docs/modules.md, then checks
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { filesUnder, report, workspaceFolders } from './script.mjs'

const MAP_FILE = 'docs/modules.md'

/** What each package of the foundation and the hosts may import, by folder. A module may import the foundation. */
const MAY_IMPORT = {
  'packages/core': [],
  'packages/sdk': ['packages/core'],
  'packages/editor': ['packages/core', 'packages/sdk'],
  'packages/server': ['packages/core', 'packages/sdk'],
  'packages/studio': ['packages/core', 'packages/sdk', 'packages/editor'],
}
const FOUNDATION = ['packages/core', 'packages/sdk', 'packages/editor']
const HOSTS = ['packages/server', 'packages/studio']

const CURLYTAIL_IMPORT = /(?:from|import\()\s*['"](@curlytail\/[^'"]+)['"]/g
const SERVICE_CALL = /\bservice\(\s*['"]([\w-]+)['"]/g
const TOP_LEVEL_VUE_IMPORT = /^import\s[^\n]*['"][^'"\n]+\.vue['"]/m

/**
 * @typedef {{ folder: string, name: string, exports: object, uses: string[], provides: string[], isModule: boolean }} Package
 */

/** @returns {Package[]} every workspace package in `packages/` */
function curlytailPackages() {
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

/** @param {string} folder @param {string[]} parts @returns {string[]} the package's JavaScript and Vue files in those folders */
function filesIn(folder, parts) {
  return parts
    .flatMap((part) => filesUnder(join(folder, part)).map((file) => join(folder, part, file)))
    .filter((file) => /\.(?:m?js|vue)$/.test(file))
}

/** @param {string} folder its source, commands and tests: everything that imports */
const codeFiles = (folder) => filesIn(folder, ['src', 'bin', 'test'])

/** @param {string} folder its source and commands: what runs */
const sourceFiles = (folder) => filesIn(folder, ['src', 'bin'])

/**
 * The folders a package's file may import from. A module's tests may import hosts and other modules too, to run it
 * with them (a release pinned to a build, say); its code may not.
 * @param {Package} pkg @param {string} file @param {Package[]} modules @returns {string[]}
 */
function foldersAllowedFor(pkg, file, modules) {
  if (!pkg.isModule) return MAY_IMPORT[pkg.folder] ?? []
  if (!file.startsWith(join(pkg.folder, 'test'))) return FOUNDATION
  return [...FOUNDATION, ...HOSTS, ...modules.map((module) => module.folder)]
}

/** `@curlytail/core/editing` → the package `@curlytail/core` and its entry `./editing`. */
function splitSpecifier(specifier) {
  const [scope, name, ...rest] = specifier.split('/')
  return { packageName: `${scope}/${name}`, entry: rest.length ? `./${rest.join('/')}` : '.' }
}

/** @param {Package} pkg @param {Map<string, Package>} packagesByName */
function importProblems(pkg, packagesByName) {
  const problems = []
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

/** @param {Package} pkg */
function lazyStudioProblems(pkg) {
  const studioFile = join(pkg.folder, 'src/studio.js')
  if (!pkg.isModule || !existsSync(studioFile)) return []
  if (!TOP_LEVEL_VUE_IMPORT.test(readFileSync(studioFile, 'utf8'))) return []
  return [`${studioFile}: imports a .vue at the top; load it with lazy(() => import(…)) instead`]
}

/** @param {Package} pkg */
function serviceProblems(pkg) {
  const problems = []
  const asked = new Set()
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

/**
 * The map, as Markdown: every module, and every other package that uses or provides a service, with what it uses
 * (marked when nothing provides it yet, so what it needs it for is hidden) and what it provides.
 * @param {Package[]} packages @param {Set<string>} provided
 */
function moduleMap(packages, provided) {
  const heading = '# Modules\n\nWritten by `node buildtools/check-modules.mjs --write`: what each package uses and provides.\n'
  const shown = packages.filter((pkg) => pkg.isModule || pkg.uses.length || pkg.provides.length)
  if (shown.length === 0) return `${heading}\nNo modules yet.\n`
  const usedService = (service) => (provided.has(service) ? service : `${service} (nothing provides it yet)`)
  const rows = shown.map((pkg) => `| ${pkg.name} | ${pkg.uses.map(usedService).join(', ') || '—'} | ${pkg.provides.join(', ') || '—'} |`)
  return `${heading}\n| Package | Uses | Provides |\n| --- | --- | --- |\n${rows.join('\n')}\n`
}

/** The map with its table's padding taken out, as the formatter pads it. @param {string} text */
const unpadded = (text) => text.replace(/ +/g, ' ').replace(/-{3,}/g, '---')

/** @param {string} map */
function mapProblems(map) {
  const written = existsSync(MAP_FILE) ? readFileSync(MAP_FILE, 'utf8') : ''
  return unpadded(written) === unpadded(map) ? [] : [`${MAP_FILE} is out of date: run node buildtools/check-modules.mjs --write`]
}

/** The studio apps, each with its pages' and its server's lists of modules. */
const STUDIO_APPS = [{ pages: 'apps/studio/src/modules.js', server: 'apps/studio/server.js' }]

/** The modules a list imports, by package name: `@curlytail/releases/studio` → `@curlytail/releases`. @param {string} file */
function modulesListed(file) {
  if (!existsSync(file)) return new Set()
  const names = [...readFileSync(file, 'utf8').matchAll(CURLYTAIL_IMPORT)].map(([, specifier]) => splitSpecifier(specifier).packageName)
  return new Set(names)
}

/** @param {Package[]} packages */
function studioAppProblems(packages) {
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
