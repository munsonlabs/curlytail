import { globSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

interface IconifyIcon {
  body: string
  width?: number
  height?: number
}

const PACKAGE = fileURLToPath(new URL('..', import.meta.url))
const LUCIDE_NAME = /i-lucide-([a-z0-9]+(?:-[a-z0-9]+)*)(?![a-z0-9$-])/g

// Names put together as they're drawn (`i-lucide-${name}`), which no search of the source finds whole.
const PEGBOARD_ASSEMBLED = ['panel-left', 'panel-right']
const PLAYGROUND_ASSEMBLED = ['star', 'heart', 'cloud', 'bookmark', 'camera', 'calendar', 'map-pin']

function lucideNamedIn(patterns: string[], exclude: string[] = []): Set<string> {
  const files = patterns.flatMap((pattern) => globSync(pattern, { cwd: PACKAGE, exclude }))
  const names = files.flatMap((file) => [...readFileSync(`${PACKAGE}/${file}`, 'utf8').matchAll(LUCIDE_NAME)].map((match) => match[1]))
  return new Set(names)
}

async function svgOf(name: string): Promise<string> {
  const { default: icon }: { default: IconifyIcon } = await import(`@iconify-icons/lucide/${name}`)
  const viewBox = `0 0 ${icon.width ?? 24} ${icon.height ?? 24}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="${viewBox}">${icon.body}</svg>`
}

async function writeIcons(file: string, constant: string, names: string[], about: string) {
  const entries = await Promise.all(names.sort().map(async (name) => `  ${JSON.stringify(name)}: ${JSON.stringify(await svgOf(name))},`))
  const source = [
    '// Written by buildtools/bundle-icons.ts (`npm run icons`), from @iconify-icons/lucide: run it again, never edit this.',
    '',
    `/** ${about} */`,
    `export const ${constant}: Record<string, string> = {`,
    ...entries,
    '}',
    '',
  ].join('\n')
  writeFileSync(`${PACKAGE}/${file}`, source)
}

// The docs and prose parts' own icons are added as one of them is drawn, so an app drawing none never loads them.
const DOCS_PARTS = ['src/components/docs/**', 'src/components/prose/**']
const pegboard = new Set([...lucideNamedIn(['src/**/*.vue', 'src/**/*.ts'], DOCS_PARTS), ...PEGBOARD_ASSEMBLED])
const docs = [...lucideNamedIn(DOCS_PARTS.flatMap((folder) => [`${folder}/*.vue`, `${folder}/*.ts`]))].filter((name) => !pegboard.has(name))
const playground = [...lucideNamedIn(['playground/**/*.vue', 'playground/**/*.ts', 'playground/**/*.md']), ...PLAYGROUND_ASSEMBLED].filter(
  (name) => !pegboard.has(name),
)

await writeIcons(
  'src/components/base/BaseIcon/scripts/pegboardIcons.ts',
  'PEGBOARD_ICONS',
  [...pegboard],
  'The Lucide icons pegboard’s own parts draw, as SVG, so they’re drawn on their first frame without a network.',
)
await writeIcons(
  'src/utils/docsIcons.ts',
  'DOCS_ICONS',
  docs,
  'The Lucide icons the docs and prose parts draw beside pegboard’s, added the first time one is drawn.',
)
await writeIcons(
  'playground/lib/playgroundIcons.ts',
  'PLAYGROUND_ICONS',
  [...new Set(playground)],
  'The Lucide icons the playground’s page, demos and guides draw beside pegboard’s, so it needs no network for them.',
)
