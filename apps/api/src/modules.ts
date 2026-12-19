import type { ServerModule } from '@curlytail/server'
import ai from '@curlytail/ai/server'
import builds from '@curlytail/builds/server'
import extensions from '@curlytail/extensions/server'
import releases from '@curlytail/releases/server'

// The studio's pages' are apps/studio/src/modules.ts: `npm run checks` keeps the two lists naming the same modules.
export const serverModules: ServerModule[] = [ai, builds, extensions, releases]
