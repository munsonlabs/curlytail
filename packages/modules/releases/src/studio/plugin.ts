import { reactive, watch } from 'vue'
import type { Definition } from '@curlytail/core'
import { type Studio, definePlugin, lazy } from '@curlytail/editor'
import { tourTarget } from '@curlytail/pegboard/tour'
import { changesSince, discardable } from './changes'
import type { ReleasesService } from './service'

const HistoryButton = lazy(() => import('./HistoryButton.vue'))
const PublishButton = lazy(() => import('./PublishButton.vue'))
const WidgetHistory = lazy(() => import('./WidgetHistory.vue'))

// Releases in the editor: History and Publish in the toolbar, what's changed since what's live marked in the widget
// menu, and there a widget's History… and Discard changes, an edit like any other, so undo brings them back.
export function releasesPlugin({ releases, library }: { releases: ReleasesService; library: string }) {
  const live = releases.useLive(library)
  const state = reactive({ historyOpen: false, read: false })
  const openHistory = () => (state.historyOpen = true)

  function discard(studio: Studio) {
    const { live: back, why } = discardable(studio.selected, live.widgets)
    return {
      label: 'Discard changes',
      icon: 'i-lucide-undo-dot',
      disabled: !back,
      ...(why && { description: why }),
      onSelect() {
        studio.apply(back as Definition)
        studio.notify(`${back!.name ?? back!.id} is back to how it’s live`)
      },
    }
  }

  return definePlugin({
    name: 'releases',
    toolbarStart: [
      {
        component: HistoryButton,
        props: { onOpen: openHistory },
        show: (studio) => !!studio.selected,
        menu: () => ({ label: 'History', icon: 'i-lucide-history', onSelect: openHistory }),
      },
    ],
    toolbar: [{ component: PublishButton, props: { releases, library } }],
    overlays: [
      {
        component: WidgetHistory,
        show: (studio) => !!studio.selected,
        props: (studio) => ({
          client: releases.clientFor(library),
          library,
          definition: studio.selected,
          open: state.historyOpen,
          'onUpdate:open': (open: boolean) => (state.historyOpen = open),
          onRolledBack: (widgets: Definition[]) => studio.setWidgets(widgets),
        }),
      },
    ],
    widgetMenu: (studio) => [{ label: 'History…', icon: 'i-lucide-history', onSelect: openHistory }, discard(studio)],
    tour: () => [
      {
        target: tourTarget('publish'),
        side: 'bottom',
        title: 'Publish',
        body: 'Every widget as the next release, on Preview to try, saying what changed since what’s live. Make it live when it’s right; an earlier release made live again is a rollback.',
      },
    ],
    setup(studio) {
      void live.read().then(
        () => (state.read = true),
        () => undefined,
      )
      // Marked only once what's live is read: before, every widget would be.
      watch(
        () => [studio.widgets, live.widgets, state.read, releases.published.releases],
        () => {
          if (!state.read) return
          studio.published = releases.published.library === library ? releases.published.releases.length > 0 : undefined
          const since = changesSince(studio.widgets, live.widgets)
          studio.changed = [...since.added, ...since.changed].map((widget) => widget.id)
        },
        { immediate: true },
      )
    },
  })
}
