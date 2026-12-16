// public/_routes.json sends only /api/* and /published/* here.
import type { ServerModule } from '@curlytail/server'
import { cloudflarePages } from '@curlytail/server/cloudflare'

// The pages' are in src/modules.ts: `npm run checks` keeps the two lists naming the same modules.
export const serverModules: ServerModule[] = []

export const onRequest = cloudflarePages({ modules: serverModules })
