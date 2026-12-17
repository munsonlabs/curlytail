import type { StudioModule } from '@curlytail/editor/host'
import inspector from '@curlytail/inspector/studio'
import layouts from '@curlytail/layouts/studio'

// The server's are in functions/[[path]].ts: `npm run checks` keeps the two lists naming the same modules.
export const studioModules: StudioModule[] = [inspector, layouts]
