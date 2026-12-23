// @vitest-environment node
import { describe, expect, it, vi } from 'vite-plus/test'
import type { Definition, KitManifest } from '@curlytail/core'

// As a server with no Vue installed: anything reaching for it fails the import.
vi.mock('vue', () => {
  throw new Error('Vue was imported')
})

const quote: Definition = { version: 2, id: 'quote', match: [{ path: 'type', op: 'equals', value: 'quote' }], root: { id: 'words', type: 'Text' } }
const badge: Definition = { version: 2, kind: 'component', id: 'badge', root: { id: 'label', type: 'Text' } }

describe('the definitions entry', () => {
  it('imports in Node with nothing of Vue’s', async () => {
    const definitions = await import('@curlytail/core/definitions')
    expect(Object.keys(definitions).sort()).toEqual([
      'FORMATS',
      'buildProblems',
      'hashText',
      'indexEntry',
      'isComponent',
      'isRecord',
      'keepingTemplate',
      'layoutShapeProblems',
      'manifestKit',
      'matchDefinition',
      'upgradeDefinition',
      'upgradeLayout',
      'withRequires',
    ])
  })

  it('reads widgets as a server would: which one data is for, which are components, brought up to this version, what an index says of one, what a build couldn’t draw', async () => {
    const { buildProblems, hashText, indexEntry, isComponent, matchDefinition, upgradeDefinition, upgradeLayout } =
      await import('@curlytail/core/definitions')
    expect(matchDefinition({ type: 'quote' }, [badge, quote])?.id).toBe('quote')
    expect([quote, badge].map(isComponent)).toEqual([false, true])
    expect(upgradeDefinition(quote).value).toBe(quote)
    expect(hashText(JSON.stringify(quote))).toBe(hashText(JSON.stringify({ ...quote })))
    expect(indexEntry(quote, 'widgets/quote.json')).toEqual({ id: 'quote', match: quote.match, file: 'widgets/quote.json' })
    expect(upgradeLayout({ version: 99, id: 'future', sections: [] }).problem).toContain('newer')
    const manifest: KitManifest = { version: 1, blocks: {}, sources: {}, tokens: [], readers: {}, formats: { definition: 2 } }
    expect(buildProblems([{ name: 'News 5.20', manifest }], [quote], []).map(({ build, part, message }) => ({ build, part, message }))).toEqual([
      { build: 'News 5.20', part: 'quote', message: 'Unknown block "Text"' },
    ])
  })
})
