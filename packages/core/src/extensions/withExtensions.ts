import type { ExtendedKit, ExtensionsOptions, Kit } from '../types'
import { extensionsOf } from './addresses'
import { joinExtension } from './extensionBlocks'
import { loadExtension } from './loadExtension'

const reasonOf = (why: unknown): string => (why instanceof Error ? why.message : String(why))

export async function withExtensions(
  kit: Kit,
  extensions: readonly string[],
  { load = loadExtension, base }: ExtensionsOptions = {},
): Promise<ExtendedKit> {
  const urls = extensionsOf(extensions).map((url) => (base ? new URL(url, base).href : url))
  const modules = await Promise.allSettled(urls.map((url) => load(url)))
  let extended = kit
  const added: ExtendedKit['added'] = []
  const failed: ExtendedKit['failed'] = []
  for (const [at, loaded] of modules.entries()) {
    const url = urls[at]!
    const joined = loaded.status === 'fulfilled' ? joinExtension(loaded.value, extended) : reasonOf(loaded.reason)
    if (typeof joined === 'string') {
      failed.push({ url, problem: joined })
      continue
    }
    extended = joined.kit
    added.push({ url, blocks: joined.blocks })
  }
  return { kit: extended, added, failed }
}
