import type { App } from 'vue'
import { heraldLibrary } from './library'
import StoryContainer from './StoryContainer.vue'
import { HERALD_STYLE } from './style'
import type { HeraldCurlytailOptions } from './types'
import WidgetContainer from './WidgetContainer.vue'

// Where the install is from the front page (`front.html`): the app's `curlytail()` plugin puts it there.
const INSTALL = 'front/curlytail/'

export const heraldCurlytail = {
  install(app: App, { bridge, install = INSTALL }: HeraldCurlytailOptions) {
    app.provide(HERALD_STYLE, { bridge, library: heraldLibrary(bridge, install) })
    app.component('StoryContainer', StoryContainer)
    app.component('WidgetContainer', WidgetContainer)
  },
}

export { StoryContainer, WidgetContainer }
export type { HeraldCurlytailOptions } from './types'
