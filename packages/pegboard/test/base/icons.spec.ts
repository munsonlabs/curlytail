import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { lucideFromCdn } from '@/index'
import { iconName } from '@/components/base/BaseIcon/scripts/iconName'
import { PEGBOARD_ICONS } from '@/components/base/BaseIcon/scripts/pegboardIcons'
import { svgParts } from '@/components/base/BaseIcon/scripts/svgParts'
import { DOCS_ICONS } from '@/utils/docsIcons'

const SOURCES: Record<string, string> = import.meta.glob(
  ['../../src/**/*.vue', '../../src/**/*.ts', '!../../src/components/docs/**', '!../../src/components/prose/**'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)
const DOCS_SOURCES: Record<string, string> = import.meta.glob(
  [
    '../../src/components/docs/**/*.vue',
    '../../src/components/docs/**/*.ts',
    '../../src/components/prose/**/*.vue',
    '../../src/components/prose/**/*.ts',
  ],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)
const lucideNamedIn = (sources: Record<string, string>) =>
  new Set(
    Object.values(sources).flatMap((source) => [...source.matchAll(/i-lucide-([a-z0-9]+(?:-[a-z0-9]+)*)(?![a-z0-9$-])/g)].map((match) => match[1])),
  )
// Names put together as it draws them, which no search of the source finds whole.
const ASSEMBLED = ['panel-left', 'panel-right']

describe('Pegboard’s own icons', () => {
  it('has every Lucide icon its source names, so none waits on the network (`npm run icons` writes them)', () => {
    const missing = [...lucideNamedIn(SOURCES), ...ASSEMBLED].filter((name) => !(name in PEGBOARD_ICONS))
    expect(missing).toEqual([])
  })

  it('has the docs and prose parts’ own apart, so an app drawing none of them never loads them', () => {
    const missing = [...lucideNamedIn(DOCS_SOURCES)].filter((name) => !(name in PEGBOARD_ICONS) && !(name in DOCS_ICONS))
    expect(missing).toEqual([])
    expect(Object.keys(DOCS_ICONS).filter((name) => name in PEGBOARD_ICONS)).toEqual([])
  })
})

describe('iconName', () => {
  it('reads a name written as a class or with a colon as its library and its name there', () => {
    expect(iconName('i-lucide-undo-2', ['lucide'])).toEqual({ library: 'lucide', icon: 'undo-2' })
    expect(iconName('lucide:undo-2', [])).toEqual({ library: 'lucide', icon: 'undo-2' })
    expect(iconName('undo-2', ['lucide'])).toEqual({ icon: 'undo-2' })
  })

  it('finds where a hyphenated library ends, once it’s registered', () => {
    expect(iconName('i-simple-icons-github', ['lucide'])).toEqual({ library: 'simple', icon: 'icons-github' })
    expect(iconName('i-simple-icons-github', ['lucide', 'simple-icons'])).toEqual({ library: 'simple-icons', icon: 'github' })
  })
})

describe('svgParts', () => {
  it('reads an SVG’s root attributes and body, past a licence comment, leaving its namespaces out', () => {
    const markup = `<!-- @license lucide-static - ISC -->\n<svg xmlns="http://www.w3.org/2000/svg" class='lucide' viewBox="0 0 24 24"><path d="M4 9h10"/></svg>`
    expect(svgParts(markup)).toEqual({ attributes: { class: 'lucide', viewBox: '0 0 24 24' }, body: '<path d="M4 9h10"/>' })
    expect(svgParts('<img src="icon.png">')).toBeUndefined()
  })
})

describe('lucideFromCdn', () => {
  const LICENCE = '<!-- @license lucide-static - ISC -->\n'
  const served: Record<string, string> = {
    rocket: `${LICENCE}<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 9h10"/></svg>`,
    handler: '<svg xmlns="http://www.w3.org/2000/svg" onload="steal()"><path d="M4 9h10"/></svg>',
    linked: '<svg xmlns="http://www.w3.org/2000/svg"><image href="https://example.com/track.png"/></svg>',
    hidden: '<!-- <svg onload="steal()"> --><svg xmlns="http://www.w3.org/2000/svg"><path d="M4 9h10"/></svg>',
  }
  afterEach(() => vi.unstubAllGlobals())

  it('fetches an icon from the version it’s given, and draws only plain shapes', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: string) => {
      asked.push(url)
      return new Response(served[url.split('/').pop()!.replace('.svg', '')])
    })
    const source = lucideFromCdn('0.469.0')
    const html = async (name: string) => (await source.resolve!({ name }))?.html
    expect(await html('rocket')).toBe('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 9h10"/></svg>')
    expect(asked).toEqual(['https://cdn.jsdelivr.net/npm/lucide-static@0.469.0/icons/rocket.svg'])
    expect([await html('handler'), await html('linked')]).toEqual([undefined, undefined])
    expect(await html('hidden')).not.toContain('steal')
  })
})
