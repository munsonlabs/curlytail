/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The app built into the studio, for a library that names none: set by its deploy, and in development only when it's given.
  readonly VITE_APP_ADDRESS?: string
  // The studio's server, when it's at an address of its own; the page's own when it's unset.
  readonly VITE_STUDIO_API?: string
  // The OIDC provider the studio signs people in with, and the API its token is for; with none, it signs nobody in.
  readonly VITE_OIDC_ISSUER?: string
  readonly VITE_OIDC_CLIENT_ID?: string
  readonly VITE_OIDC_AUDIENCE?: string
  readonly VITE_OIDC_AUDIENCE_PARAMETER?: string
  readonly VITE_OIDC_SCOPE?: string
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent
  export default component
}
