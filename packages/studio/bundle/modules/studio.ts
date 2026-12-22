import type { StudioModule } from '@curlytail/editor/host'
import ai from './ai/studio'
import builds from './builds/studio'
import extensions from './extensions/studio'
import inspector from './inspector/studio'
import layouts from './layouts/studio'
import releases from './releases/studio'
import webviews from './webviews/studio'

export const allModules: readonly StudioModule[] = [ai, builds, extensions, inspector, layouts, releases, webviews]
