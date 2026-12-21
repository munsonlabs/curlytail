import { type Component, defineComponent, h } from 'vue'
import { type ReleasesContract, defineModule, useHost } from '@curlytail/editor/host'
import { MODULE_NAME } from './paths'
import { RELEASES_ROUTES } from './routeList'
import { releasesPlugin } from './studio/plugin'
import { type ReleasesService, releasesService } from './studio/service'

export type { Live, ReleasesService } from './studio/service'

// A webview's library is released with its own, so only a library of its own has a Releases page.
const ownLibrary = (host: { workspaceFor(library: string): { owner?: string } | undefined }, library: string) => !host.workspaceFor(library)?.owner

// A webview is released with its library: its own overview has none of this.
const ownLibraryOnly = (load: () => Promise<{ default: Component }>) => async () => {
  const { default: part } = await load()
  return defineComponent({
    inheritAttrs: false,
    props: { library: { type: String, required: true } },
    setup(props, { attrs }) {
      const host = useHost()
      return () => (host.workspaceFor(props.library)?.owner ? null : h(part, { ...attrs, library: props.library }))
    },
  })
}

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
    'library-pills': ownLibraryOnly(() => import('./studio/LivePills.vue')),
    'library-overview': ownLibraryOnly(() => import('./studio/LibraryReleasing.vue')),
    'draft-card': ownLibraryOnly(() => import('./studio/DraftLive.vue')),
    'layout-trailing': () => import('./studio/LibraryPublish.vue'),
  },
  routes: RELEASES_ROUTES,
  provides: (host) => ({ releases: releasesService(host) satisfies ReleasesContract }),
  channelsOf: (host, library) => host.service<ReleasesService>('releases')!.channelsOf(library),
  // A webview's library is published with its own, from there.
  plugin: ({ library, service, workspace }) =>
    workspace?.owner ? undefined : releasesPlugin({ releases: service<ReleasesService>('releases')!, library }),
})
