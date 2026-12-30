<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import type { PageChannel } from '@curlytail/sdk/api'
import { useEditor } from '@curlytail/editor'
import type { PageLook } from '@curlytail/editor/host'
import { BaseButton, BaseTooltip, EditorSegmented } from '@curlytail/pegboard'
import { DevicePanel } from '@curlytail/pegboard/devices'
import { PAGE_CHANNELS } from './pageChannels'
import type { PageDrop } from './usePageDrop'
import { pageDrafts } from './webviews'
import WebviewPage from './WebviewPage.vue'

// The webview being edited, its whole page, popped out beside the editor, which stays to be worked on: on its drafts as
// they're edited, a click with the pointer on select opens the widget it lands on. Where visual editing gives
// `blockDrop`, a block from Insert drops onto it, into the widget under the pointer, and a block on it dragged moves.
const editor = useEditor()
const page = editor.service('webviewPage')!
const blockDrop = editor.service('blockDrop')
const drop: PageDrop | undefined = blockDrop && {
  positionAt: (widget, dragged, node, at) => blockDrop.positionAt(editor, widget, dragged, node, at),
  drop: (widget, dragged, node, position) => void blockDrop.drop(editor, widget, dragged, node, position),
}
const open = ref(false)
const look = shallowRef<PageLook>()
const drafts = computed(() => look.value && pageDrafts(page.library, editor.widgets, editor.vars, look.value))
const channels = computed(() => PAGE_CHANNELS.filter((each) => page.channels()[each.value]))
const channel = ref<PageChannel>('drafts')

// Read as it first opens, by the button or as a pinned panel comes back by itself.
watch(open, (now) => now && !look.value && void page.pageLook().then((read) => (look.value = read)))
const show = () => (open.value = !open.value)

async function pick({ widget, node }: { widget: string; node: string }) {
  if (!editor.widgets.some((each) => each.id === widget)) return
  if (editor.selectedId !== widget) editor.select(widget)
  await nextTick()
  editor.node = node
}
</script>

<template>
  <BaseTooltip text="The page">
    <BaseButton icon="i-lucide-app-window" color="neutral" :variant="open ? 'soft' : 'ghost'" aria-label="Page" :aria-pressed="open" @click="show" />
  </BaseTooltip>
  <DevicePanel
    v-model:open="open"
    :title="page.title"
    icon="i-lucide-app-window"
    lead="As it’s edited"
    storage-key="curlytail-page"
    :src="channel === 'drafts' ? undefined : page.at(channel)"
    :modal="false"
  >
    <template v-if="channels.length > 1" #release>
      <EditorSegmented v-model="channel" :items="channels" label="Which release" size="md" />
    </template>
    <template #default="{ device, platform, tilted, zoom, spin, reload, onScale }">
      <WebviewPage
        :at="page.at"
        :library="page.library"
        :channel="channel"
        :drafts="drafts"
        :pointer="editor.pointer"
        :drop="drop"
        :device="device"
        :platform="platform"
        :tilted="tilted"
        :zoom="zoom"
        :spin="spin"
        :reload="reload"
        @scale="onScale"
        @pick="pick"
      />
    </template>
  </DevicePanel>
</template>
