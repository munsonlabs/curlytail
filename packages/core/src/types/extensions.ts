import type { Kit } from './kit'

export type ExtensionFiles = Record<string, Uint8Array>

export interface ExtensionManifest {
  entry: string
  styles: string[]
}

export interface ExtensionBundle {
  files: ExtensionFiles
  manifest: ExtensionManifest
  size: number
}

export type BundleFound = { bundle: ExtensionBundle; problem?: undefined } | { bundle?: undefined; problem: string }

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
