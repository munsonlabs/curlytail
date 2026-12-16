import type { Definition, Kit } from '@curlytail/core'

export interface AppJson {
  format: number
  id: string
  name: string
  version: string
  files: string[]
  label?: string
  base?: string
  studio?: string
  webviews: Record<string, string>
  preview?: string
}

export type OrProblem<T> = ({ problem?: undefined } & T) | { problem: string }

export interface App {
  id: string
  name?: string
  kit: Kit
  samples?: unknown[]
  widgets?: Definition[]
  inspector?: { fieldHints?: Record<string, Record<string, string[]>> }
  samplesFrom?: (json: unknown, url: string) => Record<string, unknown>[] | undefined
  previewFiles?: (from: { library: string; samples: unknown[] }) => Record<string, unknown>
  branding?: { name?: string; logo?: string; paw?: string }
}

export interface PreviewFor {
  address: string
  library: string
  studio: string
  feed?: string
}

export interface CurlytailOptions {
  id: string
  name?: string
  entry: string
  at?: string
  preview?: string
}
