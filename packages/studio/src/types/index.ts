import type { Component } from 'vue'
import type { RouterHistory } from 'vue-router'
import type { Definition, IconSet, TokenValues } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import type { SentHeaders } from '@curlytail/sdk/client'

export interface StudioRouter {
  currentRoute: { value: { params: Record<string, unknown> } }
  push(to: unknown): Promise<unknown>
}

export interface SignInOptions {
  issuer: string
  clientId: string
  // The API the token is asked for, sent as `audienceParameter` (RFC 8707's `resource` unless told otherwise).
  audience?: string
  audienceParameter?: string
  scope?: string
  // Where the provider sends the browser back: the page's own address unless told otherwise.
  redirectUri?: string
  renewBefore?: number
}

// `/studio.json`: where its API is, and the provider it signs in with, if any. It holds no secret.
export interface StudioConfig {
  api: string
  oidc?: SignInOptions
}

// Who's signed in, and what the studio sends its server for them.
export interface Session {
  person(): string
  headers(): Record<string, string>
  signInAgain(): Promise<void>
  signOut(): Promise<void>
}

// What `signIn` answers: the session, or why the provider wouldn't sign the person in.
export type SignedIn = { session: Session; problem?: undefined } | { problem: string; session?: undefined }

export interface HostOptions {
  server?: string
  headers?: SentHeaders
  session?: Session
  // Told of a request the server refused (401), in place of the session signing in again.
  unauthorized?: () => void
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
  // Kept to the element it's mounted in, inside another app's page.
  embedded?: boolean
}

export interface LibraryCover {
  definition: Definition
  definitions: Definition[]
  data: unknown
  look: { vars: TokenValues; icons: IconSet }
}
