import type { StudioModule } from '@curlytail/editor/host'
import ai from '@curlytail/ai/studio'
import { buildsStudio } from '@curlytail/builds/studio'
import extensions from '@curlytail/extensions/studio'
import inspector from '@curlytail/inspector/studio'
import layouts from '@curlytail/layouts/studio'
import releases from '@curlytail/releases/studio'
import webviews from '@curlytail/webviews/studio'

// The API's are in apps/api/src/modules.ts. `npm run checks` keeps a module with a server part in both lists or
// neither; inspector, layouts and webviews have none, so they're in this one alone.
export const studioModules: StudioModule[] = [
  ai,
  buildsStudio({ followInstalls: import.meta.env.DEV }),
  extensions,
  inspector,
  layouts,
  releases,
  webviews,
]
