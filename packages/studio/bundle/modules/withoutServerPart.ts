import type { ServerModule } from '@curlytail/server'

// A module whose pages need nothing of the server is its name alone there, so the pages' list serves the API too.
export const withoutServerPart = (name: string): ServerModule => ({ name })
