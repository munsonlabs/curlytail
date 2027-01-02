import builds from '@curlytail/studio/modules/builds'
import inspector from '@curlytail/studio/modules/inspector'
import layouts from '@curlytail/studio/modules/layouts'
import releases from '@curlytail/studio/modules/releases'
import webviews from '@curlytail/studio/modules/webviews'

// The studio's modules this app picks: its kit loaded from its install, visual editing, layouts, publishing and its article page.
export const modules = [builds, inspector, layouts, releases, webviews]
