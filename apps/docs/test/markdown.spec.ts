// @vitest-environment node
// Run as the build runs it: shiki loads its grammars with Node's own fetch, which happy-dom's isn't.
import { describe, expect, it } from 'vite-plus/test'
import { blocksOf } from '../markdown/blocks.ts'
import { headingIds } from '../markdown/headingIds.ts'
import { renderPage } from '../markdown/renderPage.ts'

describe('a page’s blocks', () => {
  it('are its Markdown, and the components it names around and inside it', () => {
    const blocks = blocksOf('Before.\n\n::note\nA **note**.\n::\n\n:landing-hero\n\nAfter.')
    expect(blocks).toEqual([
      { kind: 'markdown', text: 'Before.\n' },
      { kind: 'component', name: 'note', attributes: {}, children: [{ kind: 'markdown', text: 'A **note**.' }] },
      { kind: 'component', name: 'landing-hero', attributes: {}, children: [] },
      { kind: 'markdown', text: '\nAfter.' },
    ])
  })

  it('read a component’s attributes, and one inside another by its colons', () => {
    const [outer] = blocksOf(':::steps\n::callout{icon="i-lucide-play" to="https://example.com"}\nGo.\n::\n:::')
    expect(outer).toMatchObject({ name: 'steps', children: [{ name: 'callout', attributes: { icon: 'i-lucide-play', to: 'https://example.com' } }] })
  })

  it('leave what’s in a block of code as it is', () => {
    expect(blocksOf('```md\n::note\n```')).toEqual([{ kind: 'markdown', text: '```md\n::note\n```' }])
    const tilde = '```md\n~~~\n::note\n```'
    expect(blocksOf(tilde)).toEqual([{ kind: 'markdown', text: tilde }])
  })
})

describe('a heading’s anchor', () => {
  it('is its words, lower case and joined by dashes, as the site has always made them', () => {
    const idOf = headingIds()
    expect(['What it is', '`@curlytail/core`', 'An app’s own theme', '1. Read both channels', 'What it is'].map(idOf)).toEqual([
      'what-it-is',
      'curlytailcore',
      'an-apps-own-theme',
      '_1-read-both-channels',
      'what-it-is-1',
    ])
  })
})

describe('a page drawn', () => {
  it('makes each heading a link to its own anchor, and lists those from ## to #### for “On this page”', async () => {
    const page = await renderPage('## Install it\n\n### With `npm`\n\n##### Deep')
    expect(page.template).toContain('<h2 id="install-it"><a href="#install-it">Install it</a></h2>')
    expect(page.headings).toEqual([
      { id: 'install-it', text: 'Install it', depth: 2 },
      { id: 'with-npm', text: 'With npm', depth: 3 },
    ])
  })

  it('makes a block of code pegboard’s, highlighted, with the file it names', async () => {
    const page = await renderPage('```ts [src/kit.ts]\nconst a = 1\n```')
    expect(page.template).toContain('<ProseCode v-bind="code[0]" />')
    expect(page.code[0]).toMatchObject({ code: 'const a = 1', language: 'ts', filename: 'src/kit.ts' })
    expect(page.code[0].html).toContain('--shiki-dark')
  })

  it('makes callouts and steps pegboard’s, and any other component the site’s own', async () => {
    const page = await renderPage(
      '::tip\nSave often.\n::\n\n::callout{icon="i-lucide-play" color="primary" to="/play"}\nPlay.\n::\n\n::steps\n### One\n::\n\n:landing-hero',
    )
    expect(page.template).toContain('<ProseCallout kind="tip">')
    expect(page.template).toContain('<ProseCallout kind="note" icon="i-lucide-play" to="/play">')
    expect(page.template).toContain('<ProseSteps>')
    expect(page.template).toContain('<LandingHero />')
    expect(page.siteComponents).toEqual(['LandingHero'])
  })

  it('keeps words that look like Vue’s own from being read as them', async () => {
    const page = await renderPage('Write `{{ count }}` to show it.')
    expect(page.template).not.toContain('{{')
  })
})
