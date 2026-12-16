import type { Definition, Kit } from '@curlytail/core'

export interface StudioEntry {
  kit: Kit
  samples?: unknown[]
  widgets?: Definition[]
}

export interface LoadedApp {
  address: string
  id: string
  name: string
  version: string
  kit: Kit
  samples: unknown[]
  widgets: Definition[]
}

export type { Read as Loaded } from '@curlytail/builds'
