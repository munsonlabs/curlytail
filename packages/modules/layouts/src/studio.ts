import { lazy } from '@curlytail/editor'
import { defineModule } from '@curlytail/editor/host'
import { usedWhen } from './studio/layouts'
import { hasLayouts } from './studio/liveLayouts'

export default defineModule({
  name: 'layouts',
  pages: [
    {
      path: 'libraries/:library/layouts',
      name: 'layouts',
      component: () => import('./studio/LayoutsPage.vue'),
      tab: { label: 'Layouts', icon: 'i-lucide-layout-panel-left', order: 30, shows: hasLayouts },
    },
    { path: 'layouts/:library/:layout', name: 'layout', component: () => import('./studio/LayoutPage.vue'), fills: 'layout' },
  ],
  // For another module's page that shows a library's layouts as the Layouts page does.
  provides: () => ({ layouts: { LayoutCard: lazy(() => import('./studio/LayoutCard.vue')), usedWhen } }),
})
