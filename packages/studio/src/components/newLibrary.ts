import { plural } from '@curlytail/pegboard'
import type { HostApp } from '@curlytail/editor/host'
import { LIBRARY_ID } from '@curlytail/sdk/api'
import { webAddressProblem } from '@curlytail/sdk/addresses'

export function newLibraryProblem(id: string, libraries: readonly { id: string }[]): string | undefined {
  if (!id) return undefined
  if (!LIBRARY_ID.test(id)) return 'An id is lowercase letters, digits and dashes, starting with a letter or digit.'
  if (libraries.some((library) => library.id === id)) return `There’s already a library “${id}”: pick another id.`
  return undefined
}

export const startWithNote = (fromTemplate: boolean, count: number) =>
  fromTemplate ? `${plural(count, 'widget')} to change and add to.` : 'No widgets: make your own. The template can be applied later.'

export const cleanAddress = (typed: string) => typed.trim().replace(/\/+$/, '')

interface AddressRead {
  address: string
  loading: boolean
  app?: HostApp
  problem?: string
}

export function addressNote({ address, loading, app }: AddressRead): string {
  if (!cleanAddress(address)) return 'Empty, it’s edited with the app the studio has built in.'
  if (loading) return 'Reading what’s installed there…'
  if (app) return `${[app.name ?? app.id, app.label ?? app.version?.slice(0, 7)].filter(Boolean).join(' ')} is installed there.`
  return 'Where its app.json is.'
}

// Why the address won't do yet: none and no app built in, not an address, or nothing installed there once it's read.
export function addressError({ address, loading, app, problem }: AddressRead, builtIn: boolean): string | undefined {
  const given = cleanAddress(address)
  if (!given) return builtIn ? undefined : 'Say where its app is installed.'
  return webAddressProblem(given) ?? (loading || app ? undefined : (problem ?? 'No app there yet.'))
}
