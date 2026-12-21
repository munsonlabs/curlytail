import { reactive } from 'vue'
import type { Definition } from '@curlytail/core'
import { keepingTemplate } from '@curlytail/core/editing'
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
        studio.apply(keepingTemplate(studio.selected, back as Definition))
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
    // Marked only once what's live is read, as before every widget would be; and none before anything's released, as
    // every widget is new then and a mark on each says nothing.
    widgetMarks(studio) {
      if (!state.read) return undefined
      if (releases.published.library === library && !releases.published.releases.length) return { marked: [], note: 'Not published yet' }
      const since = changesSince(studio.widgets, live.widgets)
      return { marked: [...since.added, ...since.changed].map((widget) => widget.id) }
    },
    tour: () => [
      {
        target: tourTarget('publish'),
        side: 'bottom',
        title: 'Publish',
        body: 'Every widget as the next release, on Preview to try, saying what changed since what’s live. Make it live when it’s right; an earlier release made live again is a rollback.',
      },
    ],
    setup() {
      void live.read().then(
        () => (state.read = true),
        () => undefined,
      )
    },
  })
}
