import type { Definition, Kit } from '@curlytail/core'

export interface AppJson {
  format: number
  id: string
  name: string
  version: string
  files: string[]
}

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

export type Loaded<T> = ({ problem?: undefined } & T) | { problem: string }
