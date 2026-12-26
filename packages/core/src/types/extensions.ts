import type { Kit } from './kit'

export interface ExtensionManifest {
  entry: string
  styles: string[]
}

export interface ExtensionsOptions {
  load?: (folder: string) => Promise<unknown>
  base?: string | URL
}

export interface ExtensionFailure {
  url: string
  problem: string
}

export interface ExtendedKit {
  kit: Kit
  added: { url: string; blocks: string[] }[]
  failed: ExtensionFailure[]
}
