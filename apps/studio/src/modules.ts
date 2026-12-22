import ai from '@curlytail/studio/modules/ai'
import builds from '@curlytail/studio/modules/builds'
import extensions from '@curlytail/studio/modules/extensions'
import inspector from '@curlytail/studio/modules/inspector'
import layouts from '@curlytail/studio/modules/layouts'
import releases from '@curlytail/studio/modules/releases'
import webviews from '@curlytail/studio/modules/webviews'

// The pages' and the API's (apps/api) one list: each import is a module's studio half on the page, its server half there.
export const modules = [ai, builds, extensions, inspector, layouts, releases, webviews]
