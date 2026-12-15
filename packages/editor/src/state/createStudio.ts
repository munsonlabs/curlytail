import { computed, inject, provide, reactive, ref, shallowRef } from 'vue'
import type { InjectionKey } from 'vue'
import type { Definition } from '@curlytail/core'
import { clone, findNode, validateDefinition } from '@curlytail/core/editing'
import type { Edit, Studio, StudioOptions } from '../types'

const STUDIO: InjectionKey<Studio> = Symbol('curlytail-studio')

export function createStudio({ kit, widgets: given = [], selectedId: first }: StudioOptions): Studio {
  const widgets = shallowRef(given)
  const selectedId = ref(first ?? given[0]?.id)
  const node = ref<string>()
  const past = shallowRef<Definition[]>([])
  const future = shallowRef<Definition[]>([])

  const selected = computed(() => widgets.value.find((widget) => widget.id === selectedId.value))
  const selectedNode = computed(() => (selected.value && node.value ? findNode(selected.value.root, node.value) : undefined))
  const issues = computed(() => (selected.value ? validateDefinition(kit, selected.value) : []))

  function select(id: string) {
    selectedId.value = id
    node.value = undefined
    past.value = []
    future.value = []
  }

  function selectNode(id: string | undefined) {
    node.value = id
  }

  function write(next: Definition) {
    widgets.value = widgets.value.map((widget) => (widget.id === selectedId.value ? next : widget))
    selectedId.value = next.id
  }

  function openWidget(): Definition {
    if (!selected.value) throw new Error('[curlytail] There’s no widget open to edit: select one first.')
    return selected.value
  }

  function apply(edit: Edit) {
    const current = openWidget()
    const next = typeof edit === 'function' ? edited(current, edit) : edit
    past.value = [...past.value, current]
    future.value = []
    write(next)
  }

  function undo() {
    const previous = past.value.at(-1)
    if (!previous) return
    past.value = past.value.slice(0, -1)
    future.value = [...future.value, openWidget()]
    write(previous)
  }

  function redo() {
    const following = future.value.at(-1)
    if (!following) return
    future.value = future.value.slice(0, -1)
    past.value = [...past.value, openWidget()]
    write(following)
  }

  // The kit in a shallowRef: reactive() would wrap its blocks' components, which must never be made reactive.
  return reactive({
    kit: shallowRef(kit),
    widgets,
    selectedId,
    selected,
    node,
    selectedNode,
    issues,
    canUndo: computed(() => past.value.length > 0),
    canRedo: computed(() => future.value.length > 0),
    select,
    selectNode,
    apply,
    undo,
    redo,
  })
}

function edited(current: Definition, edit: (draft: Definition) => void): Definition {
  const draft = clone(current)
  edit(draft)
  return draft
}

export const provideStudio = (studio: Studio) => provide(STUDIO, studio)

export function useStudio(): Studio {
  const studio = inject(STUDIO)
  if (!studio) throw new Error('[curlytail] A studio’s part is drawn inside <CurlytailStudio>, or below provideStudio().')
  return studio
}
