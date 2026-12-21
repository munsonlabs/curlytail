// A studio has core's optional peers, so an app's studio entry draws its icons and videos with the studio's own copy.
export const OPTIONAL_ENTRIES = {
  '@curlytail/core/icon': () => import('@curlytail/core/icon'),
  '@curlytail/core/video': () => import('@curlytail/core/video'),
}
