import type { ServerModule } from '@curlytail/server'
import ai from '@curlytail/ai/server'
import builds from '@curlytail/builds/server'
import extensions from '@curlytail/extensions/server'
import releases from '@curlytail/releases/server'

// The studio's pages' are apps/studio/src/modules.ts. `npm run checks` keeps a module with a server part in both lists
// or neither; inspector, layouts and webviews have none, so they're in that one alone.
export const serverModules: ServerModule[] = [ai, builds, extensions, releases]
