#!/usr/bin/env node
// An app outside the repo installs @curlytail/studio as npm would, its packed tarball beside its peers': its page mounts
// the studio with two modules, and its API runs their server parts from the same list. Run after a build.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type Page, chromium } from 'playwright'
import { build, preview } from 'vite'
import type { Plugin } from 'vite'
import { filesUnder, manifestOf, report, stop } from '../script.ts'

const STUDIO = 'packages/studio'
const PEERS = ['packages/core', 'packages/sdk', 'packages/pegboard']
const APP = resolve('node_modules/.cache/outside-app')

const PICKED = ['extensions', 'releases']
const LIBRARY = { id: 'field-notes', name: 'Field notes' }

interface Manifest {
  name: string
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

const manifest = (folder: string): Manifest => JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))

const BARE_IMPORT = /(?:from|import\()\s*["']([^"'./][^"']*)["']/g

/** Each package its build imports is one an app installs with it: a peer, a dependency, or Node's own. */
function undeclaredImports(): string[] {
  const { peerDependencies = {}, dependencies = {} } = manifestOf(STUDIO)
  const declared = [...Object.keys(peerDependencies), ...Object.keys(dependencies)]
  const isDeclared = (id: string) => id.startsWith('node:') || declared.some((name) => id === name || id.startsWith(`${name}/`))
  const built = filesUnder(join(STUDIO, 'dist')).filter((file) => file.endsWith('.mjs') || file.endsWith('.d.mts'))
  const imported = new Set(built.flatMap((file) => [...readFileSync(join(STUDIO, 'dist', file), 'utf8').matchAll(BARE_IMPORT)].map(([, id]) => id)))
  return [...imported]
    .filter((id) => !isDeclared(id))
    .map((id) => `Its build imports ${id}, which it neither carries nor names as a peer or dependency`)
}

/** Each package as npm would install it: packed, then unpacked into the app's node_modules. */
function install(folder: string): void {
  const [{ filename }] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', APP], { cwd: folder, encoding: 'utf8' }),
  )
  const into = join(APP, 'node_modules', manifestOf(folder).name)
  mkdirSync(into, { recursive: true })
  execFileSync('tar', ['-xzf', join(APP, filename), '-C', into, '--strip-components', '1'])
}

function writeApp(): void {
  const imports = PICKED.map((name) => `import ${name} from '@curlytail/studio/modules/${name}'`).join('\n')
  writeFileSync(join(APP, 'modules.js'), `${imports}\n\nexport const modules = [${PICKED.join(', ')}]\n`)
  writeFileSync(join(APP, 'index.html'), '<!doctype html><div id="studio"></div><script type="module" src="./main.js"></script>\n')
  writeFileSync(
    join(APP, 'main.js'),
    `import '@curlytail/pegboard/style.css'
import { createStudioApp, readStudioConfig } from '@curlytail/studio'
import { modules } from './modules.js'

const { config } = await readStudioConfig()
createStudioApp({ modules, server: config.api }).mount('#studio')
`,
  )
  writeFileSync(
    join(APP, 'api.js'),
    `import { localOnly } from '@curlytail/studio/server'
import { fileStorage, serveApi } from '@curlytail/studio/server/node'
import { modules } from './modules.js'

export const startApi = (folder, origins) => serveApi({ storage: fileStorage(folder), auth: localOnly, origins, modules, port: 0 })
`,
  )
}

// What the page's build read of the studio's: the halves of the modules it picked, and nothing of a server's.
function pageProblems(read: string[]): string[] {
  const studioFiles = read.map((id) => id.split('/node_modules/@curlytail/studio/')[1]).filter(Boolean)
  const pickedFiles = PICKED.map((name) => `dist/modules/${name}/studio.mjs`)
  const leftOut = studioFiles.filter((file) => file.startsWith('dist/server') || (file.startsWith('dist/modules/') && !pickedFiles.includes(file)))
  return [
    ...pickedFiles.filter((file) => !studioFiles.includes(file)).map((file) => `The page has no ${file}, a module it picked`),
    ...leftOut.map((file) => `The page has ${file}, which it never asked for`),
    ...read.filter((id) => id.startsWith('node:')).map((id) => `The page imports ${id}`),
  ]
}

async function buildPage(): Promise<string[]> {
  const read: string[] = []
  const reading: Plugin = { name: 'outside-app:read', load: (id) => void read.push(id) }
  await build({ root: APP, logLevel: 'silent', configFile: false, plugins: [reading], build: { outDir: 'dist' } })
  return pageProblems(read)
}

async function answers(api: string, method: string, path: string, body?: unknown): Promise<boolean> {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return response.ok
}

const shows = (page: Page, text: string) =>
  page
    .getByText(text)
    .first()
    .waitFor({ timeout: 30_000 })
    .then(() => true)
    .catch(() => false)

/** The API, with the list's server parts; then the page, in Chromium, showing the library the API keeps. */
async function runApp(): Promise<string[]> {
  const problems: string[] = []
  let pageOrigin = ''
  const { startApi } = await import(pathToFileURL(join(APP, 'api.js')).href)
  const api = await startApi(join(APP, 'data'), () => pageOrigin)
  const browser = await chromium.launch()
  let served: Awaited<ReturnType<typeof preview>> | undefined
  try {
    if (!(await answers(api.url, 'POST', '/api/libraries', LIBRARY))) problems.push('Its API made no library')
    for (const name of PICKED)
      if (!(await answers(api.url, 'GET', `/api/${name}/${LIBRARY.id}`))) problems.push(`Its API doesn't answer ${name}'s routes`)
    writeFileSync(join(APP, 'dist/studio.json'), JSON.stringify({ api: api.url }))
    served = await preview({ root: APP, logLevel: 'silent', configFile: false, preview: { port: 0 } })
    pageOrigin = new URL(served.resolvedUrls!.local[0]).origin
    const page = await browser.newPage()
    page.on('pageerror', (error) => problems.push(`The page threw: ${error.message}`))
    await page.goto(pageOrigin)
    if (!(await shows(page, LIBRARY.name))) problems.push(`The studio never showed ${LIBRARY.name}, the library its API keeps`)
    // Releases' part on the library's card, drawn from what its server part says of the library.
    if (!(await shows(page, 'Not live'))) problems.push('The studio never showed where the library is live, from releases')
  } finally {
    await served?.close()
    await browser.close()
    await api.close()
  }
  return problems
}

const unbuilt = [STUDIO, ...PEERS].filter((folder) => !existsSync(join(folder, 'dist')))
if (unbuilt.length) stop(`${unbuilt.join(', ')} isn’t built: run npm run build first.`)

rmSync(APP, { recursive: true, force: true })
mkdirSync(APP, { recursive: true })
const problems = undeclaredImports()
try {
  for (const folder of [STUDIO, ...PEERS]) install(folder)
  writeApp()
  problems.push(...(await buildPage()))
  problems.push(...(await runApp()))
} catch (error) {
  problems.push(`It didn't run: ${(error as Error).message}`)
}
rmSync(APP, { recursive: true, force: true })

report(problems, {
  failed: 'An app outside the repo can’t run the studio from @curlytail/studio',
  passed: `An app outside the repo installs @curlytail/studio, mounts it with ${PICKED.join(' and ')}, and runs their server parts.`,
})
