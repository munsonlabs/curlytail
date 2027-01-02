import ai from '@curlytail/studio/modules/ai'
import builds from '@curlytail/studio/modules/builds'
import extensions from '@curlytail/studio/modules/extensions'
import inspector from '@curlytail/studio/modules/inspector'
import layouts from '@curlytail/studio/modules/layouts'
import releases from '@curlytail/studio/modules/releases'
import webviews from '@curlytail/studio/modules/webviews'

// The page's and the API's one list: each import is a module's page half in the browser, its server half on Node.
export const modules = [ai, builds, extensions, inspector, layouts, releases, webviews]
