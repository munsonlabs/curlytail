import type { Ref } from 'vue'
import type { Definition } from '@curlytail/core'

interface WidgetList {
  widgets: Ref<readonly Definition[]>
  selectedId: Ref<string | undefined>
  setWidgets: (widgets: readonly Definition[]) => void
  select: (id: string | undefined) => void
}

export function useWidgetList({ widgets, selectedId, setWidgets, select }: WidgetList) {
  // The first widget whose match takes some data draws it, so order matters.
  function moveWidget(by: number) {
    const list = [...widgets.value]
    const at = list.findIndex((widget) => widget.id === selectedId.value)
    const to = at + by
    if (at < 0 || to < 0 || to >= list.length) return
    ;[list[at], list[to]] = [list[to]!, list[at]!]
    setWidgets(list)
  }

  function removeWidget() {
    const at = widgets.value.findIndex((widget) => widget.id === selectedId.value)
    if (at < 0) return
    const list = widgets.value.filter((_, index) => index !== at)
    setWidgets(list)
    select(list[Math.min(at, list.length - 1)]?.id)
  }

  return { moveWidget, removeWidget }
}
