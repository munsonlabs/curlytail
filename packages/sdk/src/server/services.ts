import type { BlockSpec, KitManifest } from '@curlytail/core'

// A module never imports another: it asks for a service by its name, which `ServerServices` ties to its contract.

/** The context a route was answered with, handed to a service so it answers as that request. */
export interface AskedIn {
  store: object
}

/** How a module's server part reaches the services, by name. */
export interface ModuleServices {
  service<Name extends keyof ServerServices>(name: Name): ServerServices[Name] | undefined
}

/** Every service a server module may reach, by name, and what it offers. */
export interface ServerServices {
  builds: BuildsServerContract
  extensions: ExtensionsServerContract
  releases: ReleasesServerContract
  sharing: SharingServerContract
}

/** `sharing`, the server's own: the libraries the person a route answers may see. */
export interface SharingServerContract {
  libraries(context: AskedIn): Promise<{ id: string }[]>
}

/** An app as it's installed where a library names it. */
export interface InstalledAppRead {
  name: string
  address: string
  version: string
  appJson: { label?: string }
}

/** `builds`: a library's apps, the libraries running one, the one installed, and what its kit can draw. */
export interface BuildsServerContract {
  appsOf(context: AskedIn, library: string): Promise<{ apps: { name: string }[] }>
  running(context: AskedIn, what: { address?: string; app?: string }): Promise<{ libraries: string[]; unread: string[] }>
  libraryApp(context: AskedIn, library: string, which?: string): Promise<InstalledAppRead | undefined>
  kitAt(app: InstalledAppRead, webview?: string): Promise<KitManifest | undefined>
}

/** `extensions`: one of a library's extensions still a dev link, its kept copies' folders, the blocks they add, and
 * a release's copies made the list again, answering the names it took off. */
export interface ExtensionsServerContract {
  devLink(context: AskedIn, library: string): Promise<{ name: string } | undefined>
  keptPaths(context: AskedIn, library: string): Promise<string[]>
  blocksOf(context: AskedIn, library: string): Promise<Record<string, BlockSpec>>
  restoreList(context: AskedIn, library: string, kept: readonly string[]): Promise<string[]>
}

/** `releases`: a library's drafts published as the studio's Publish does, put on Preview; and a release made live. */
export interface ReleasesServerContract {
  publish(context: AskedIn, library: string, note: string): Promise<{ number: number; problem?: undefined } | { problem: string }>
  makeLive(context: AskedIn, library: string, release: number): Promise<unknown>
}
