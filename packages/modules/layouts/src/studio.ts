import { lazy } from '@curlytail/editor'
import { defineModule } from '@curlytail/editor/host'
import { usedWhen } from './studio/layouts'

export default defineModule({
  name: 'layouts',
  pages: [
    {
      path: 'libraries/:library/layouts',
      name: 'layouts',
      component: () => import('./studio/LayoutsPage.vue'),
      tab: { label: 'Layouts', icon: 'i-lucide-layout-panel-left', order: 30 },
    },
    { path: 'layouts/:library/:layout', name: 'layout', component: () => import('./studio/LayoutPage.vue'), fills: 'layout' },
  ],
  // Only that it's here, for another module to lay a library's pages out with it.
  provides: () => ({ layouts: true }),
})
