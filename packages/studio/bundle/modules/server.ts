import type { ServerModule } from '@curlytail/server'
import ai from './ai/server'
import builds from './builds/server'
import extensions from './extensions/server'
import inspector from './inspector/server'
import layouts from './layouts/server'
import releases from './releases/server'
import webviews from './webviews/server'

export const allModules: readonly ServerModule[] = [ai, builds, extensions, inspector, layouts, releases, webviews]
