import type { IconSet, Kit, TokenValues } from '@curlytail/core'
import { withVars } from '@curlytail/core/editing'
import { withIcons } from '@curlytail/core/icon'
import type { LibraryLook, LookClient } from '../types'

// A library's own look over the look of the library it's part of, where it's part of one.
export const libraryKit = (kit: Kit, { ownerLook, vars, icons }: Partial<LibraryLook> & { ownerLook?: TokenValues } = {}): Kit =>
  withIcons(withVars(withVars(kit, ownerLook), vars), icons)

export async function readLibraryLook(client: LookClient, library: string): Promise<LibraryLook> {
  const [vars, icons] = await Promise.all([client.theme(library).catch(() => undefined), client.icons(library).catch(() => undefined)])
  return { vars: (vars ?? {}) as TokenValues, icons: (icons ?? {}) as IconSet }
}
