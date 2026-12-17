// public/_routes.json sends only /api/* and /published/* here.
import type { ServerModule } from '@curlytail/server'
import { cloudflarePages } from '@curlytail/server/cloudflare'
import ai from '@curlytail/ai/server'
import builds from '@curlytail/builds/server'
import extensions from '@curlytail/extensions/server'
import releases from '@curlytail/releases/server'

// The pages' are in src/modules.ts: `npm run checks` keeps the two lists naming the same modules.
export const serverModules: ServerModule[] = [ai, builds, extensions, releases]

export const onRequest = cloudflarePages({ modules: serverModules })
