import { webAddressProblem } from '@munsonlabs/sitereader/names'
import type { LibraryApps, Read } from './types/index'

export const trimmed = (address: string) => address.replace(/\/+$/, '')

export const FIRST_APP = 'Production'

export const editedApp = ({ apps, edit }: LibraryApps) => apps.find((app) => app.name === edit) ?? apps[0]

const isList = (given: unknown): given is { apps: unknown[]; edit?: unknown } => Array.isArray((given as { apps?: unknown } | undefined)?.apps)

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

const tidied = (app: unknown) => {
  const { name, address } = (app ?? {}) as { name?: unknown; address?: unknown }
  return { name: text(name), address: trimmed(text(address)) }
}

export function appsGiven(given: unknown): Read<{ named: LibraryApps }> {
  if (!isList(given)) return { problem: "A library's apps are a list: { apps: [{ name, address }], edit }." }
  const apps = given.apps.map(tidied)
  if (apps.some((app) => !app.name)) return { problem: 'Every app needs a name: Production, Staging…' }
  const badAddress = apps.find((app) => !app.address || webAddressProblem(app.address))
  if (badAddress) return { problem: `${badAddress.name}'s address is an http or https address.` }
  const twice = apps.find((app, at) => apps.findIndex((other) => other.name.toLowerCase() === app.name.toLowerCase()) !== at)
  if (twice) return { problem: `Two apps are called ${twice.name}.` }
  const edit = editedApp({ apps, edit: typeof given.edit === 'string' ? given.edit : undefined })?.name
  return { named: { apps, ...(edit && { edit }) } }
}
