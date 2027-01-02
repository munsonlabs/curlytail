import { describe, expect, it } from 'vite-plus/test'
import { defineComponent } from 'vue'
import { createKit } from '@curlytail/core'
import type { Definition, Kit, KitManifest } from '@curlytail/core'
import { createPublication, kitManifest, validateDefinition } from '@curlytail/core/editing'
import { buildProblems } from '@curlytail/core/definitions'
// The kit a library's widgets are checked with, which only the loader's checker reaches.
import { manifestKit } from '../../src/kit/manifestKit'

const Stub = defineComponent({ render: () => null })
const badge = (props = {}) => ({
  type: 'Sticker',
  props: { label: { type: 'string' as const, default: '', accepts: ['string' as const] }, ...props },
  component: Stub,
})

const kitOf = (props = {}) =>
  createKit({
    id: 'shop',
    sources: [{ id: 'product', fields: { title: { type: 'string' } }, setup: () => ({}) }],
    blocks: [badge(props)],
    readers: { feed: { label: 'A feed', read: (answer) => answer } },
  })

const card: Definition = {
  version: 2,
  id: 'card',
  name: 'Card',
  root: {
    id: 'card',
    type: 'Stack',
    children: [
      { id: 'title', type: 'Text', bind: { text: 'product.title' } },
      { id: 'tag', type: 'Sticker', props: { label: 'New' } },
    ],
  },
}

// What a build made before Sticker had a tone would have kept.
const olderBuild = (): KitManifest => kitManifest(kitOf())
const messages = (manifest: KitManifest, definition: Definition) =>
  buildProblems([{ name: 'App', manifest }], [definition]).map((problem) => problem.message)
const stampOf = (kit: Kit) => createPublication(kit, []).index.checked

describe('a kit’s manifest', () => {
  it('is what the kit can draw as JSON, the same read back from a file', () => {
    const manifest = kitManifest(kitOf())
    expect(JSON.parse(JSON.stringify(manifest))).toEqual(manifest)
    expect(manifest).toMatchObject({ version: 1, id: 'shop', readers: { feed: { label: 'A feed' } }, formats: { definition: 2 } })
    expect(manifest.blocks.Sticker).toEqual({ type: 'Sticker', props: { label: { type: 'string', default: '', accepts: ['string'] } } })
    expect(manifest.sources.product).toEqual({ fields: { title: { type: 'string' } } })
  })

  it('leaves out how an editor offers a block, which changes nothing a build draws', () => {
    expect(kitManifest(createKit()).blocks.Text).not.toHaveProperty('inspector')
  })

  it('is stamped the same for the same kit, and differently once a block has a prop more', () => {
    expect(stampOf(kitOf())).toBe(stampOf(kitOf()))
    expect(stampOf(kitOf({ tone: { type: 'string', default: '' } }))).not.toBe(stampOf(kitOf()))
  })

  it('gives a kit to check with that draws nothing, the library’s components among its blocks', () => {
    const header: Definition = {
      version: 2,
      kind: 'component',
      id: 'header',
      props: { title: { type: 'string' } },
      root: { id: 'h', type: 'Text', bind: { text: 'props.title' } },
    }
    const kit = manifestKit(olderBuild(), [header])
    expect(Object.keys(kit.blocks)).toEqual(expect.arrayContaining(['Text', 'Sticker', 'Slot', 'header']))
    expect(validateDefinition(kit, { ...card, root: { id: 'use', type: 'header', props: { title: 'Hi' } } })).toEqual([])
  })
})

describe('what a build couldn’t draw', () => {
  it('is nothing for what the build it’s from can draw', () => {
    expect(messages(olderBuild(), card)).toEqual([])
  })

  it('is a block the build hasn’t got, and a prop it doesn’t know, set or in a variant', () => {
    const toned = { ...card, root: { ...card.root, children: [{ id: 'tag', type: 'Sticker', props: { label: 'New', tone: 'loud' } }] } }
    expect(messages(olderBuild(), toned)).toEqual(['Sticker has no prop "tone"'])
    const inVariant = { ...card, variants: [{ id: 'loud', overrides: { tag: { props: { tone: 'loud' } } } }] }
    expect(messages(olderBuild(), inVariant)).toEqual(['Sticker has no prop "tone"'])
    const { Sticker: _sticker, ...withoutSticker } = olderBuild().blocks
    expect(messages({ ...olderBuild(), blocks: withoutSticker }, card)).toEqual(['Unknown block "Sticker"'])
  })

  it('is a fetch through a reader the build hasn’t got', () => {
    const fetching = { ...card, fetch: { feed: { url: 'https://api.example.com/feed', reader: 'feed' } } }
    expect(messages({ ...olderBuild(), readers: {} }, fetching)).toEqual(['Fetch "feed" reads through "feed", which the app hasn\'t got'])
  })
})

describe('buildProblems', () => {
  it('names each build and widget, and a widget in a newer format than a build reads', () => {
    const builds = [
      { name: 'App 1.2', manifest: { ...olderBuild(), formats: { definition: 1 } } },
      { name: 'App 1.3', manifest: olderBuild() },
    ]
    expect(buildProblems(builds, [card])).toEqual([
      {
        build: 'App 1.2',
        part: 'Card',
        message: "It's a version 2 widget, and the app installed reads up to version 1: install a newer build of the app first",
      },
    ])
  })
})
