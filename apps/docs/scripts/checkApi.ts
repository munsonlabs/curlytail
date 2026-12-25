// Holds each package's API pages to its entries: every name an entry exports, listed once, linked to the file declaring it.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const repo = fileURLToPath(new URL('../../../', import.meta.url))
const content = `${repo}apps/docs/content/`
const SOURCE = 'https://github.com/munsonlabs/curlytail/blob/main/'
const ENTRY_HEADING = /^## `(@curlytail\/[\w/-]+)`$/

// Each published package, and the folders of its docs section whose pages list its names. Not pegboard: its
// playground's reference, made from its source, is where its names are, so the docs only point to it.
const PACKAGES = [
  { folder: 'packages/core', pages: ['02.core/04.api'] },
  { folder: 'packages/sdk', pages: ['03.sdk/03.api'] },
  { folder: 'packages/studio', pages: ['06.studio-package/04.api'] },
]

interface Entry {
  name: string
  file: string
}

interface Conditions {
  'workspace-source'?: string
  default?: Conditions
}

// An entry with a half for a page and one for a server (a studio's module) is listed as the page's, its `default`.
function entriesOf(folder: string): Entry[] {
  const { name, exports } = JSON.parse(readFileSync(`${repo}${folder}/package.json`, 'utf8'))
  return Object.entries<Conditions>(exports).flatMap(([path, conditions]) => {
    const source = conditions['workspace-source'] ?? conditions.default?.['workspace-source']
    if (!source?.endsWith('.ts')) return []
    return [{ name: path === '.' ? name : `${name}${path.slice(1)}`, file: resolve(repo, folder, source) }]
  })
}

const entries = PACKAGES.flatMap(({ folder }) => entriesOf(folder))
const program = ts.createProgram(
  entries.map(({ file }) => file),
  // The repo's packages read from source, as the studio carries them in from there.
  {
    noEmit: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    customConditions: ['workspace-source'],
    skipLibCheck: true,
  },
)
const checker = program.getTypeChecker()

// A component's file, which TypeScript can't read: the `.vue` its name is re-exported from.
function vueFileOf(alias: ts.Symbol): string | undefined {
  const declaration = alias.declarations?.[0]
  if (!declaration || !ts.isExportSpecifier(declaration)) return undefined
  const from = declaration.parent.parent.moduleSpecifier
  if (!from || !ts.isStringLiteral(from) || !from.text.endsWith('.vue')) return undefined
  return resolve(dirname(declaration.getSourceFile().fileName), from.text)
}

const fileOf = (symbol: ts.Symbol) => symbol.declarations?.[0]?.getSourceFile().fileName

// A dependency's name, passed on, is the file in the package that passes it on.
function declaringFile(symbol: ts.Symbol): string | undefined {
  let current = symbol
  while (current.flags & ts.SymbolFlags.Alias) {
    const next = checker.getImmediateAliasedSymbol(current)
    if (!next?.declarations?.length) return vueFileOf(current)
    if (fileOf(next)?.includes('/node_modules/')) return fileOf(current)
    current = next
  }
  return fileOf(current)
}

function exportsOf(entry: Entry): Map<string, string | undefined> {
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry.file)!)
  const names = module ? checker.getExportsOfModule(module) : []
  return new Map(names.map((symbol) => [symbol.name, declaringFile(symbol)?.slice(repo.length)]))
}

const problems: string[] = []

interface Listed {
  entry: string
  name: string
  file: string
  page: string
}

// How a page lists a name: an export's own section, its heading the name and a `[Source](…)` line under it; or a row of
// a types table.
const EXPORT_HEADING = /^#{3,4} `(\w+)`$/
const SOURCE_LINK = /^\[Source\]\(([^)]+)\)/
const TYPE_ROW = /^\|\s*\[`(\w+)`\]\(([^)]+)\)\s*\|/

// A page's names, each under the entry its last `## \`@curlytail/…\`` heading names, or the package's main entry.
function listedOn(page: string, main: string): Listed[] {
  let entry = main
  let section: string | undefined
  const listed: Listed[] = []
  const add = (name: string, link: string) => listed.push({ entry, name, file: link.replace(SOURCE, ''), page })
  for (const line of readFileSync(`${content}${page}`, 'utf8').split('\n')) {
    const heading = line.match(ENTRY_HEADING) ?? line.match(EXPORT_HEADING)
    if (line.startsWith('#') && section) problems.push(`${page}: ${section}'s section has no [Source](…) line.`)
    if (line.startsWith('#')) section = undefined
    if (heading?.[1].startsWith('@')) entry = heading[1]
    else if (heading) section = heading[1]
    const source = line.match(SOURCE_LINK)
    if (source && section) {
      add(section, source[1])
      section = undefined
    }
    const row = line.match(TYPE_ROW)
    if (row) add(row[1], row[2])
  }
  if (section) problems.push(`${page}: ${section}'s section has no [Source](…) line.`)
  return listed
}

const counts: string[] = []
for (const { folder, pages } of PACKAGES) {
  const own = entriesOf(folder)
  const files = pages.flatMap((each) =>
    readdirSync(`${content}${each}`)
      .filter((file) => file.endsWith('.md'))
      .map((file) => `${each}/${file}`),
  )
  const listed = files.flatMap((page) => listedOn(page, own[0].name))
  for (const entry of own) {
    const exported = exportsOf(entry)
    const here = listed.filter((each) => each.entry === entry.name)
    const names = here.map(({ name }) => name)
    for (const name of exported.keys()) if (!names.includes(name)) problems.push(`${entry.name} exports ${name}, which its API pages don't list.`)
    for (const { name, page, file } of here) {
      if (!exported.has(name)) problems.push(`${page} lists ${name} under ${entry.name}, which doesn't export it.`)
      else if (exported.get(name) !== file) problems.push(`${page} links ${name} to ${file}, but ${exported.get(name)} declares it.`)
    }
    for (const name of new Set(names.filter((name, at) => names.indexOf(name) !== at))) problems.push(`${entry.name}'s ${name} is listed twice.`)
    counts.push(`${entry.name} ${exported.size}`)
  }
  for (const { entry, name, page } of listed)
    if (!own.some((each) => each.name === entry)) problems.push(`${page} lists ${name} under ${entry}, which isn't one of its package's entries.`)
}

if (problems.length) {
  console.error(problems.map((problem) => `✗ ${problem}`).join('\n'))
  process.exit(1)
}
console.log(`✓ The API pages list every name each entry exports, linked to the file declaring it, and nothing else: ${counts.join(', ')}.`)
