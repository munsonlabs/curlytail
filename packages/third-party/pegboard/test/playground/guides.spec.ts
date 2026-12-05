import { describe, expect, it } from 'vite-plus/test'
import { ENTRIES } from '../../playground/lib/catalogue'
import { GUIDES, playgroundLink } from '../../playground/lib/guides'
import { markdownBlocks } from '../../playground/lib/markdown'
import pegboard from '../../package.json'

const EXAMPLE_SOURCES = import.meta.glob<string>('../../playground/guides/*/*.vue', { query: '?raw', import: 'default', eager: true })

// What an app has installed by the end of Start here: pegboard, Vue, and the packages pegboard shares with it.
const INSTALLED = ['vue', ...Object.keys(pegboard.peerDependencies)]
const importedBy = (source: string) => [...source.matchAll(/^import\s(?:[^'"]*\sfrom\s)?['"]([^'"]+)['"]/gm)].map((match) => match[1])
const isInstalled = (name: string) => name === '@munsonlabs/pegboard' || name.startsWith('@munsonlabs/pegboard/') || INSTALLED.includes(name)

describe('The playground’s guides', () => {
  it('each have an address of their own, apart from every part’s', () => {
    const ids = [...GUIDES, ...ENTRIES].map((each) => each.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('each have words to show', { timeout: 60_000 }, async () => {
    for (const guide of GUIDES) expect((await guide.text()).length, guide.id).toBeGreaterThan(100)
  })

  it('draw every example in their folder, and none that isn’t there', { timeout: 60_000 }, async () => {
    const drawn: string[] = []
    for (const guide of GUIDES) {
      for (const block of markdownBlocks(await guide.text(), playgroundLink)) {
        if (block.kind === 'example') drawn.push(`../../playground/guides/${guide.id}/${block.file}`)
      }
    }
    expect(drawn.sort()).toEqual(Object.keys(EXAMPLE_SOURCES).sort())
  })

  it('have examples an app can copy: they import only pegboard, Vue and what’s installed with them', () => {
    for (const [path, source] of Object.entries(EXAMPLE_SOURCES)) {
      expect(
        importedBy(source).filter((name) => !isInstalled(name)),
        path,
      ).toEqual([])
    }
  })
})

describe('A guide’s markdown', () => {
  const linkTo = (href: string) => (href === 'gone' ? undefined : `#/${href}`)

  it('leaves out its first heading, and keeps words, code and examples in order', () => {
    const blocks = markdownBlocks('# Title\n\nSome *words*.\n\n```ts main.ts\nlet a = 1\n```\n\n<!-- example: Toolbar.vue -->\n\nMore.\n', linkTo)
    expect(blocks).toEqual([
      { kind: 'html', html: '<p>Some <em>words</em>.</p>\n' },
      { kind: 'code', code: 'let a = 1', lang: 'ts', title: 'main.ts' },
      { kind: 'example', file: 'Toolbar.vue', wide: false, tall: false },
      { kind: 'html', html: '<p>More.</p>\n' },
    ])
  })

  it('says how wide and tall an example is drawn', () => {
    expect(markdownBlocks('<!-- example: Form.vue wide -->\n\n<!-- example: Editor.vue tall -->', linkTo)).toEqual([
      { kind: 'example', file: 'Form.vue', wide: true, tall: false },
      { kind: 'example', file: 'Editor.vue', wide: true, tall: true },
    ])
  })

  it('sends a link where it goes in the playground, or leaves its words alone', () => {
    const [block] = markdownBlocks('[a recipe](editor) and [a file](gone)', linkTo)
    expect(block).toEqual({ kind: 'html', html: '<p><a href="#/editor">a recipe</a> and a file</p>\n' })
  })

  it('puts a table in a box that scrolls sideways', () => {
    const [block] = markdownBlocks('| A | B |\n| - | - |\n| 1 | 2 |', linkTo)
    expect(block.kind === 'html' && block.html).toMatch(/^<div class="markdown-table" tabindex="0"><table>[\s\S]*<\/table><\/div>\s*$/)
  })
})

describe('A link in a guide', () => {
  it('goes to a page of the playground, a feature’s README by its guide, or the web; a file in the package is no link', () => {
    expect(playgroundLink('#/start-here')).toBe('#/start-here')
    expect(playgroundLink('../drag')).toBe('#/drag-guide')
    expect(playgroundLink('../tree/README.md')).toBe('#/tree-guide')
    expect(playgroundLink('https://reka-ui.com')).toBe('https://reka-ui.com')
    expect(playgroundLink('../../types/docks.ts')).toBeUndefined()
  })
})
