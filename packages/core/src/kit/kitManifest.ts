import { FORMATS } from '../formats'
import { hashText } from '../library/format'
import type { Block, Kit, KitManifest } from '../types'

// As a file keeps it: what draws (a component, a function) dropped.
const asJson = <Value>(value: Value): Value => JSON.parse(JSON.stringify(value))

// A block's tokens are the kit's, listed there, and how an editor offers it (`inspector`) is no build's concern; the rest
// is what a build can draw.
const blockAsJson = ({ component: _component, tokens: _tokens, inspector: _inspector, ...spec }: Block) => asJson(spec)

// What a kit can draw, as JSON for an app's build to keep: not its themes, which say how it looks.
export function kitManifest(kit: Kit): KitManifest {
  return {
    version: 1,
    ...(kit.id !== undefined && { id: kit.id }),
    blocks: Object.fromEntries(Object.entries(kit.blocks).map(([type, block]) => [type, blockAsJson(block)])),
    sources: Object.fromEntries(Object.entries(kit.sources).map(([id, source]) => [id, { fields: asJson(source.fields ?? {}) }])),
    tokens: asJson(kit.tokens),
    readers: Object.fromEntries(Object.entries(kit.readers).map(([name, reader]) => [name, { label: reader.label ?? name }])),
    formats: { definition: FORMATS.definition.read },
  }
}

const stamps = new WeakMap<Kit, string>()

// The same for the same blocks, props, sources, tokens, readers and formats, and different once any changes.
export function kitStamp(kit: Kit): string {
  let stamp = stamps.get(kit)
  if (!stamp) stamps.set(kit, (stamp = hashText(JSON.stringify(kitManifest(kit)))))
  return stamp
}
