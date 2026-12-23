import { defineModule, type Host } from '@curlytail/editor/host'
import { EXTENSIONS_ROUTES } from './routeList'
import { extensionsOf, extensionsService } from './studio/service'

export type { ExtensionsStudioService, ForLibrary } from './studio/service'

// A webview's library draws its library's: only a library's own has the page.
const isOwnLibrary = (host: Host, library: string) => !host.workspaceFor(library)?.owner

export default defineModule({
  name: 'extensions',
  pages: [
    {
      path: 'libraries/:library/extensions',
      name: 'extensions',
      component: () => import('./studio/ExtensionsPage.vue'),
      menu: { label: 'Extensions', icon: 'i-lucide-blocks', shows: isOwnLibrary },
    },
  ],
  routes: EXTENSIONS_ROUTES,
  provides: (host) => ({ extensions: extensionsService(host) }),
  kitFor: (host, library, kit) => extensionsOf(host).forLibrary(library, kit),
  setup: (host) => extensionsOf(host).showOpenLibrarysStyles(),
})
