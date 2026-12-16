import type { Component } from 'vue'
import type { RouterHistory } from 'vue-router'
import type { Definition, IconSet, TokenValues } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import type { SentHeaders } from '@curlytail/sdk/client'

export interface StudioRouter {
  currentRoute: { value: { params: Record<string, unknown> } }
  push(to: unknown): Promise<unknown>
}

export interface HostOptions {
  server?: string
  headers?: SentHeaders
  modules?: readonly StudioModule[]
  app?: HostApp | (() => Promise<HostApp | { default: HostApp }>)
  name?: string
  mark?: Component
  paw?: Component
  pageUrl?: string
  samplesHeaders?: Record<string, string>
  router?: StudioRouter
}

export interface StudioAppOptions extends Omit<HostOptions, 'router'> {
  base?: string
  history?: RouterHistory
}

export interface LibraryCover {
  definition: Definition
  definitions: Definition[]
  data: unknown
  look: { vars: TokenValues; icons: IconSet }
}
