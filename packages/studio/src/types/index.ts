import type { Component, MaybeRefOrGetter } from 'vue'
import type { RouterHistory } from 'vue-router'
import type { Definition, IconSet, LayoutDefinition, LookOrigin, TokenValues } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import type { AppScheme } from '@curlytail/pegboard'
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
  // The scheme it's drawn in, with no theme to pick: `auto` (the device's) when it's embedded and none is given.
  scheme?: MaybeRefOrGetter<AppScheme>
  // The one library it opens on, with no home and no other library.
  library?: string
  // The only pages it shows, by their route names, the first the one it opens on with `library`.
  pages?: readonly string[]
}

export interface LibraryCover {
  definition: Definition
  definitions: Definition[]
  data: unknown
  look: { vars: TokenValues; icons: IconSet }
}

// An app's template: what a library started from it is given.
export interface AppTemplate {
  widgets: Definition[]
  layouts: LayoutDefinition[]
  // The look a library that sets nothing has, which a library started from the template takes.
  look: TokenValues
}

export interface TemplateClient {
  saveDrafts(library: string, widgets: unknown[]): Promise<unknown>
  saveLayouts(library: string, layouts: unknown[]): Promise<unknown>
  saveThemeTemplate(library: string, template: LookOrigin | null): Promise<unknown>
}
