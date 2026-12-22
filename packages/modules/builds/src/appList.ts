import { webAddressProblem } from '@curlytail/sdk/addresses'
import type { LibraryApp, LibraryApps, OrProblem } from './types/index'

export const trimmed = (address: string) => address.replace(/\/+$/, '')

export const FIRST_APP = 'Production'

export const editedApp = ({ apps, edit }: LibraryApps) => apps.find((app) => app.name === edit) ?? apps[0]

const isList = (given: unknown): given is { apps: unknown[]; edit?: unknown } => Array.isArray((given as { apps?: unknown } | undefined)?.apps)

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

const tidied = (app: unknown) => {
  const { name, address } = (app ?? {}) as { name?: unknown; address?: unknown }
  return { name: text(name), address: trimmed(text(address)) }
}

export function appsGiven(given: unknown): OrProblem<{ named: LibraryApps }> {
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

const named = (apps: readonly LibraryApp[]) => apps.map(({ name, address }) => ({ name, address }))

export function withEditedAt(libraryApps: LibraryApps, address: string): LibraryApps {
  const edited = editedApp(libraryApps)
  if (!edited) return { apps: [{ name: FIRST_APP, address }], edit: FIRST_APP }
  return { apps: named(libraryApps.apps.map((app) => (app === edited ? { ...app, address } : app))), edit: edited.name }
}

// In place of the one called `replacing` (renamed or moved), or added; the one it's edited with stays so, renamed.
export function withApp({ apps, edit }: LibraryApps, app: LibraryApp, replacing?: string): LibraryApps {
  const at = apps.findIndex((one) => one.name === replacing)
  const next = at < 0 ? [...named(apps), app] : named(apps).with(at, app)
  return { apps: next, edit: replacing !== undefined && replacing === edit ? app.name : (edit ?? app.name) }
}

export const withoutApp = ({ apps, edit }: LibraryApps, name: string): LibraryApps => ({
  apps: named(apps.filter((app) => app.name !== name)),
  ...(edit !== undefined && edit !== name && { edit }),
})
