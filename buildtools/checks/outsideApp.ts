#!/usr/bin/env node
// An app outside the repo installs @curlytail/studio as npm would, its packed tarball beside its peers': its page mounts
// the studio with two modules, another embeds it under /studio/, and its API runs their server parts. An app the studio
// edits builds its install with the app's own entries, and names its studio for a deploy. Run after a build.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { type Page, chromium } from 'playwright'
import { build, preview } from 'vite'
import type { Plugin } from 'vite'
import { filesUnder, report, stop } from '../script.ts'

const STUDIO = 'packages/studio'
const PEERS = ['packages/core', 'packages/sdk', 'packages/pegboard']
const APP = resolve('node_modules/.cache/outside-app')

const PICKED = ['extensions', 'releases']
const EMBEDDED_TITLE = 'The app'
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
  const { peerDependencies = {}, dependencies = {} } = manifest(STUDIO)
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
  const into = join(APP, 'node_modules', manifest(folder).name)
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
  // The app's own page at /studio/, with its own title and header, holding the studio in a panel.
  mkdirSync(join(APP, 'studio'))
  writeFileSync(
    join(APP, 'studio', 'index.html'),
    `<!doctype html><title>${EMBEDDED_TITLE}</title><header>The app's own header</header>
<div id="panel" style="height: 30rem"></div><script type="module" src="../embedded.js"></script>\n`,
  )
  writeFileSync(
    join(APP, 'embedded.js'),
    `import '@curlytail/pegboard/style.css'
import { createStudioApp, readStudioConfig } from '@curlytail/studio'
import { modules } from './modules.js'

const { config } = await readStudioConfig()
createStudioApp({ modules, server: config.api, embedded: true, base: '/studio/' }).mount('#panel')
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

// An app the studio edits: its studio entry, a page reading what's published, and `curlytail()` installing it with its
// element, each from the studio's entries for an app.
function writeEditedApp(): void {
  const app = join(APP, 'edited')
  mkdirSync(app)
  writeFileSync(
    join(app, 'studio.js'),
    `import { createKit } from '@curlytail/core'
import { defineApp } from '@curlytail/studio/app'

export default defineApp({ id: 'recipes', kit: createKit({ id: 'recipes' }), samples: [], widgets: [] })
`,
  )
  writeFileSync(join(app, 'index.html'), '<!doctype html><script type="module" src="./page.js"></script>\n')
  writeFileSync(join(app, 'page.js'), `import { useInstalledLibrary } from '@curlytail/studio/channels'\n\nconsole.log(typeof useInstalledLibrary)\n`)
  writeFileSync(
    join(app, 'vite.config.js'),
    `import { curlytail } from '@curlytail/studio/vite'

export default { plugins: [curlytail({ id: 'recipes', entry: 'studio.js', element: true })] }
`,
  )
  writeFileSync(join(app, 'deploy.js'), `export { nameStudio } from '@curlytail/studio/deploy'\n`)
}

/** Its build installs the app beside its page, with its element, and its deploy step names a studio there. */
async function buildEditedApp(): Promise<string[]> {
  const app = join(APP, 'edited')
  await build({ root: app, logLevel: 'silent', configFile: join(app, 'vite.config.js') })
  const install = join(app, 'dist', 'curlytail')
  if (!existsSync(join(install, 'app.json'))) return ['The app it edits built no install']
  const { nameStudio } = await import(pathToFileURL(join(app, 'deploy.js')).href)
  const named = await nameStudio(install, 'https://studio.example.com')
  const problems = named.problem ? [`Its deploy step couldn't name the studio: ${named.problem}`] : []
  if (!named.appJson?.files?.includes('element/build.js')) problems.push('The app it edits built no element')
  return problems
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
  const input = [join(APP, 'index.html'), join(APP, 'studio', 'index.html')]
  await build({ root: APP, logLevel: 'silent', configFile: false, plugins: [reading], build: { outDir: 'dist', rolldownOptions: { input } } })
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
    await page.goto(`${pageOrigin}/studio/`)
    if (!(await shows(page, LIBRARY.name))) problems.push(`The studio embedded under /studio/ never showed ${LIBRARY.name}`)
    if ((await page.title()) !== EMBEDDED_TITLE) problems.push('The studio embedded under /studio/ changed the page’s title')
    if (!(await page.locator('#panel > .editor-app').count())) problems.push('The studio embedded under /studio/ isn’t in its panel')
    if (await page.locator('.app-head-mark').count()) problems.push('The studio embedded under /studio/ drew a mark of its own')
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
  writeEditedApp()
  problems.push(...(await buildPage()))
  problems.push(...(await runApp()))
  problems.push(...(await buildEditedApp()))
} catch (error) {
  problems.push(`It didn't run: ${(error as Error).message}`)
}
rmSync(APP, { recursive: true, force: true })

report(problems, {
  failed: 'An app outside the repo can’t run the studio from @curlytail/studio',
  passed: `An app outside the repo installs @curlytail/studio, mounts it with ${PICKED.join(' and ')}, runs their server parts, and builds an app's install.`,
})
