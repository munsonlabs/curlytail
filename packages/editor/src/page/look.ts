import type { IconSet, Kit, TokenValues } from '@curlytail/core'
import { withVars } from '@curlytail/core/editing'
import { withIcons } from '@curlytail/core/icon'
import type { LibraryLook, LookClient } from '../types'

export const libraryKit = (kit: Kit, { look, vars, icons }: Partial<LibraryLook> & { look?: TokenValues } = {}): Kit =>
  withIcons(withVars(withVars(kit, look), vars), icons)

export async function readLibraryLook(client: LookClient, library: string): Promise<LibraryLook> {
  const [vars, icons] = await Promise.all([client.theme(library).catch(() => undefined), client.icons(library).catch(() => undefined)])
  return { vars: (vars ?? {}) as TokenValues, icons: (icons ?? {}) as IconSet }
}
