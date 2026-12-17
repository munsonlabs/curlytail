import type { StudioModule } from '@curlytail/editor/host'
import ai from '@curlytail/ai/studio'
import { buildsStudio } from '@curlytail/builds/studio'
import extensions from '@curlytail/extensions/studio'
import inspector from '@curlytail/inspector/studio'
import layouts from '@curlytail/layouts/studio'
import releases from '@curlytail/releases/studio'
import webviews from '@curlytail/webviews/studio'

// The server's are in functions/[[path]].ts: `npm run checks` keeps the two lists naming the same modules.
export const studioModules: StudioModule[] = [
  ai,
  buildsStudio({ followInstalls: import.meta.env.DEV }),
  extensions,
  inspector,
  layouts,
  releases,
  webviews,
]
