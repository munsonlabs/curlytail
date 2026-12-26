import { isRecord } from '../definitions/isRecord'
import { clone } from '../definitions/tree'
import { FORMATS } from '../formats'
import { hashText } from '../library/format'
import type { Block, Kit, KitManifest } from '../types'

// A block's tokens are the kit's, listed there, and how an editor offers it (`inspector`) is no build's concern; the rest
// is what a build can draw.
const blockAsJson = ({ component: _component, tokens: _tokens, inspector: _inspector, ...spec }: Block) => clone(spec)

// What a kit can draw, as JSON for an app's build to keep: not its themes, which say how it looks.
export function kitManifest(kit: Kit): KitManifest {
  return {
    version: 1,
    ...(kit.id !== undefined && { id: kit.id }),
    blocks: Object.fromEntries(Object.entries(kit.blocks).map(([type, block]) => [type, blockAsJson(block)])),
    sources: Object.fromEntries(Object.entries(kit.sources).map(([id, source]) => [id, { fields: clone(source.fields ?? {}) }])),
    tokens: clone(kit.tokens),
    readers: Object.fromEntries(Object.entries(kit.readers).map(([name, reader]) => [name, { label: reader.label ?? name }])),
    formats: { definition: FORMATS.definition.read, features: [...FORMATS.features] },
  }
}

const stamps = new WeakMap<Kit, string>()

// Keys in one order, so a kit adding its blocks in another order is the same kit.
const inKeyOrder = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(inKeyOrder)
    : isRecord(value)
      ? Object.fromEntries(
          Object.keys(value)
            .sort()
            .map((key) => [key, inKeyOrder(value[key])]),
        )
      : value

// The same for the same blocks, props, sources, tokens, readers and formats, and different once any changes.
export function kitStamp(kit: Kit): string {
  let stamp = stamps.get(kit)
  if (!stamp) stamps.set(kit, (stamp = hashText(JSON.stringify(inKeyOrder(kitManifest(kit))))))
  return stamp
}
