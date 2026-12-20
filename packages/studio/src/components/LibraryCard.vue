<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { Widget } from '@curlytail/core'
import {
  BaseButton,
  BaseDropdownMenu,
  BaseEmpty,
  BaseSkeleton,
  PreviewCard,
  glideName,
  useAction,
  useConfirmTwice,
  useNear,
  useNotify,
  usePageScheme,
  useToaster,
} from '@curlytail/pegboard'
import { ModuleParts, libraryKit } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import type { ListedLibrary } from '@curlytail/sdk/api'
import type { LibraryCover } from '../types'
import { useRestoreLibrary } from './restoreLibrary'

const props = defineProps<{ library: ListedLibrary; cover?: LibraryCover; loading?: boolean; modules?: Record<string, unknown> }>()
const host = useHost()
const app = computed(() => host.appOf(props.library.id))
// Drawn with its app's kit alone: a library's own blocks aren't read for a card.
const kit = computed(() => app.value && props.cover && libraryKit(app.value.kit, props.cover.look))
const scheme = usePageScheme()
const card = useTemplateRef<{ $el: HTMLElement }>('card')
const near = useNear(computed(() => card.value?.$el))
// Home is drawn before the apps are read: till then, and while its own loads, a card can't tell what it draws.
const appRead = ref(false)
void host.readApp().finally(() => (appRead.value = true))
const waiting = computed(() => props.loading || (!app.value && (!appRead.value || host.appWaiting(props.library.id) || !!props.cover)))
const widgets = computed(() => plural(props.library.widgets, 'widget'))

const toast = useToaster()
const notify = useNotify()
const restore = useRestoreLibrary()
const removing = useAction(async () => {
  const { id, name } = props.library
  try {
    await host.client.removeLibrary(id)
    await host.refreshLibraries()
    notify.undoable(`Deleted ${name}`, () => restore(id, name), {
      description: 'Kept for 30 days: Settings, under Deleted libraries, brings it back.',
      icon: 'i-lucide-trash-2',
    })
  } catch (error) {
    notify.failed(error)
  }
})
// It asks for as long as the toast asking stays up.
const deleting = useConfirmTwice(() => removing.run(), { wait: 5000 })
function remove() {
  if (!deleting.asking.value)
    toast.add({
      title: `Delete ${props.library.name}?`,
      description: 'Choose Delete again: it goes to the trash for 30 days, and apps loading it find nothing until it’s back.',
      color: 'warning',
      icon: 'i-lucide-triangle-alert',
    })
  void deleting.ask()
}

// Only what the person's role in it lets them do.
const menu = computed(() => {
  const { id } = props.library
  const editing = host.access.can('editor', id)
    ? [{ label: 'Open the studio', icon: 'i-lucide-pencil-ruler', to: { name: 'edit', params: { library: id } } }]
    : []
  const opening = [{ label: 'Widgets', icon: 'i-lucide-layout-grid', to: { name: 'dashboard', params: { library: id } } }, ...editing]
  const deletion = { label: deleting.asking.value ? 'Delete it?' : 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: remove }
  return host.access.can('publisher', id) ? [opening, [deletion]] : [opening]
})
</script>

<template>
  <PreviewCard
    ref="card"
    :title="library.name"
    :to="{ name: 'dashboard', params: { library: library.id } }"
    class="library-card"
    :class="{ 'library-card--going': removing.running }"
  >
    <template #title>
      <span class="library-card-name" :style="glideName(`library-${library.id}`)">{{ library.name }}</span>
    </template>
    <template #description><span class="library-card-id">{{ library.id }}</span> · {{ widgets }}</template>
    <template v-if="!waiting && near && cover && kit" #default>
      <Widget
        :kit="kit"
        :definition="cover.definition"
        :definitions="cover.definitions"
        :data="cover.data"
        :context="app?.context"
        :scheme="scheme"
      />
    </template>
    <template v-else #stage>
      <BaseSkeleton v-if="waiting" class="library-card-loading" />
      <BaseEmpty v-else-if="!cover" variant="none" size="sm" icon="i-lucide-square-dashed" title="No widgets yet" class="library-card-empty" />
    </template>
    <template #status><ModuleParts place="library-card" :library="library.id" :summary="modules" /></template>
    <template #menu>
      <BaseDropdownMenu :items="menu" :content="{ align: 'end' }">
        <BaseButton
          icon="i-lucide-ellipsis"
          size="xs"
          color="neutral"
          variant="ghost"
          :loading="removing.running"
          :aria-label="removing.running ? `Deleting ${library.name}` : `More for ${library.name}`"
        />
      </BaseDropdownMenu>
    </template>
  </PreviewCard>
</template>

<style scoped>
.library-card {
  --preview-card-title-size: 0.8125rem;
  --preview-card-foot-padding-inline: 0.875rem;
}
.library-card--going {
  opacity: 0.5;
  pointer-events: none;
  transition: opacity var(--editor-duration-slow);
}
.library-card-name {
  display: inline-block;
}
.library-card-loading {
  position: absolute;
  inset: 0;
  border-radius: 0;
}
.library-card-empty {
  height: 100%;
}
.library-card-id {
  font-family: var(--editor-font-mono);
  font-size: 0.6875rem;
}
</style>
