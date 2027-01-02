import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { createKit, builtinTokens } from '@curlytail/core'
import { createHtmlBlock, createIframeBlock } from '@curlytail/core/embeds'
import { carouselBlock } from '@curlytail/core/carousel'
import { searchBlock } from '@curlytail/core/forms'
import { iconButtonBlock } from '@curlytail/core/icon'
import { videoBlock } from '@curlytail/core/video'
import { STABLE_TOKENS, blockTokens, tokenVars } from '@curlytail/core/editing'

// Read from disk: Vitest blanks a CSS import, `?raw` included.
const source = resolve(import.meta.dirname, '../../src')
const read = (path: string) => readFileSync(resolve(source, path), 'utf8')

const styles = read('theme/styles.css')

const blockStyles = readdirSync(resolve(source, 'blocks'), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.vue'))
  .map((file) => /<style>([\s\S]*?)<\/style>/.exec(read(`blocks/${file}`))?.[1] ?? '')
  .join('\n')

function declaredDefaults(): Record<string, string> {
  const start = styles.indexOf(':where(.w-root, .w-layout)')
  const declarations = styles.slice(start, styles.indexOf('}', start))
  return Object.fromEntries([...declarations.matchAll(/--w-([a-z0-9-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value!.trim()]))
}

// An optional block's own tokens are a kit's once it has the block.
const optional = [iconButtonBlock, videoBlock, createIframeBlock(), createHtmlBlock(), searchBlock]
const tokenNames = new Set([...builtinTokens, ...optional.flatMap((block) => block.tokens ?? [])].map((token) => token.name))
const readTokens = (css: string) => [...css.matchAll(/var\(--w-([a-z0-9-]+)\s*[,)]/g)].map(([, name]) => name!)

describe('the tokens', () => {
  it('are each declared in styles.css with the same default, and nothing else is', () => {
    expect(declaredDefaults()).toEqual(Object.fromEntries(builtinTokens.map((token) => [token.name, token.default])))
  })

  it('come in two tiers: a role points at a scale, so a theme can retune a whole scale', () => {
    expect(builtinTokens.find((token) => token.name === 'gap')?.default).toBe('var(--w-space-2)')
    expect(builtinTokens.find((token) => token.name === 'card-radius')?.default).toBe('var(--w-radius-md)')
    for (const token of builtinTokens)
      expect(
        readTokens(token.default).filter((name) => !tokenNames.has(name)),
        token.name,
      ).toEqual([])
  })

  it('are all the styles and the blocks’ own CSS read', () => {
    expect(readTokens(styles + blockStyles).filter((name) => !tokenNames.has(name))).toEqual([])
  })

  it('are read by the blocks with no fallback of their own, so the look is only ever the theme’s', () => {
    expect(blockStyles).not.toMatch(/var\(--w-[a-z0-9-]+\s*,/)
  })

  it('are named as CSS names them, --w- before each, a name with its dashes already left as it is', () => {
    expect(tokenVars({ accent: 'red', '--brand': 'blue' })).toEqual({ '--w-accent': 'red', '--brand': 'blue' })
  })
})

describe('the tokens a block of a library’s own relies on', () => {
  it('are each one of Curlytail’s own', () => {
    const names = new Set(builtinTokens.map((token) => token.name))
    expect(STABLE_TOKENS.filter((name) => !names.has(name))).toEqual([])
  })
})

describe('a block’s own tokens', () => {
  const kit = createKit({ blocks: [iconButtonBlock, carouselBlock] })

  it('are those named for it, each one its own CSS reads, and those its spec gives', () => {
    expect(blockTokens(kit, 'Card')).toEqual(['card-bg', 'card-padding', 'card-radius', 'card-shadow', 'card-border', 'card-footer-border'])
    expect(blockTokens(kit, 'IconButton')).toEqual(['icon-button-size', 'icon-button-icon-size', 'icon-button-color', 'icon-button-ring'])
    for (const type of ['Avatar', 'Badge', 'Box', 'Button', 'Card', 'Carousel', 'Image', 'Progress']) {
      const folder = type === 'Carousel' ? 'blocks/carousel' : 'blocks/builtin'
      const css = readdirSync(resolve(source, folder))
        .filter((file) => file.startsWith(type))
        .map((file) => read(`${folder}/${file}`))
        .join('\n')
      expect(
        blockTokens(kit, type).filter((name) => !readTokens(css).includes(name)),
        type,
      ).toEqual([])
    }
  })

  it('aren’t the scales every block shares', () => {
    expect([blockTokens(kit, 'Text'), blockTokens(kit, 'Icon'), blockTokens(kit, 'Nothing')]).toEqual([[], [], []])
  })
})
