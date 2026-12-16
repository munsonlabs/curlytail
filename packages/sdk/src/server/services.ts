// What a module's server part asks of another's service, said once: the module (or the server) providing it
// `satisfies` it, and the one asking imports it, as a module never imports another. A kit and its blocks are core's
// types, given by whoever names the contract, as this entry imports nothing of core.

/** The context a route was answered with, handed to a service so it answers as that request. */
export interface AskedIn {
  store: object
}

/** How a module's server part reaches the services, by name. */
export interface ModuleServices {
  service<Service = unknown>(name: string): Service | undefined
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

/** `builds`: a library's apps, the libraries running one, the one installed, and what its kit (`Manifest`) can draw. */
export interface BuildsServerContract<Manifest = unknown> {
  appsOf(context: AskedIn, library: string): Promise<{ apps: { name: string }[] }>
  running(context: AskedIn, what: { address?: string; app?: string }): Promise<{ libraries: string[]; unread: string[] }>
  libraryApp(context: AskedIn, library: string, which?: string): Promise<InstalledAppRead | undefined>
  kitAt(app: InstalledAppRead, webview?: string): Promise<Manifest | undefined>
}

/** `extensions`: one of a library's extensions still a dev link, its kept copies' folders, the `Blocks` they add, and keeping only those named, answering the names it took off. */
export interface ExtensionsServerContract<Blocks = unknown> {
  devLink(context: AskedIn, library: string): Promise<{ name: string } | undefined>
  keptPaths(context: AskedIn, library: string): Promise<string[]>
  blocksOf(context: AskedIn, library: string): Promise<Blocks>
  keep(context: AskedIn, library: string, kept: readonly string[]): Promise<string[]>
}
