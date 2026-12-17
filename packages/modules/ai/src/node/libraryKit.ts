import type { BlockSpec, Kit } from '@curlytail/core'
import { specOnly } from '@curlytail/core/editing'

// The kit a library's widgets are checked against, as a release checks them: the app's, with the blocks the library's
// extensions add, as specs. Extensions that can't be read (a studio with no extensions module) add none.
export async function libraryKit(kit: Kit, extensionBlocks: (library: string) => Promise<Record<string, BlockSpec>>, library: string): Promise<Kit> {
  const specs = await extensionBlocks(library).catch(() => ({}))
  return {
    ...kit,
    blocks: { ...kit.blocks, ...Object.fromEntries(Object.entries(specs).map(([type, spec]) => [type, specOnly(spec)])) },
  }
}
