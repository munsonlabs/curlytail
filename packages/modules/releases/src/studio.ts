import { defineModule } from '@curlytail/editor/host'
import { MODULE_NAME } from './paths'
import { releasesPlugin } from './studio/plugin'
import { type ReleasesService, releasesService } from './studio/service'

export type { Live, ReleasesService } from './studio/service'

// A webview's library is released with its own, so only a library of its own has a Releases page.
const ownLibrary = (host: { workspaceFor(library: string): { owner?: string } | undefined }, library: string) => !host.workspaceFor(library)?.owner

export default defineModule({
  name: MODULE_NAME,
  pages: [
    {
      path: 'libraries/:library/releases',
      name: 'releases',
      component: () => import('./studio/ReleasesPage.vue'),
      tab: {
        label: 'Releases',
        icon: 'i-lucide-package',
        order: 40,
        shows: ownLibrary,
        count: (host, library) => {
          const { published } = host.service<ReleasesService>('releases')!
          return published.library === library ? published.releases.length : 0
        },
      },
    },
  ],
  parts: {
    'library-card': () => import('./studio/LibraryChannels.vue'),
    'library-pills': () => import('./studio/LivePills.vue'),
    'library-overview': () => import('./studio/LibraryReleasing.vue'),
    'draft-card': () => import('./studio/DraftLive.vue'),
    'layout-trailing': () => import('./studio/LibraryPublish.vue'),
  },
  provides: (host) => ({ releases: releasesService(host) }),
  plugin: ({ library, service }) => releasesPlugin({ releases: service<ReleasesService>('releases')!, library }),
})
