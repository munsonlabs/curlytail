<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { SCREENS } from '@curlytail/core/layout'
import { DRAFTS_READY, type DraftsMessage, PICK_MESSAGE, POINTER_MESSAGE, POINTER_READY, type PageChannel, postDrafts } from '@curlytail/sdk/api'
import { BaseButton, BaseTooltip, EditorSegmented, StageFrame } from '@curlytail/pegboard'

// The webview's whole page as a reader gets it, framed at a phone's, a tablet's or a desktop's width and scaled to fit;
// on the drafts, posted them as they change; in `select`, a click on it picks the widget it lands on.
const props = withDefaults(
  defineProps<{
    at: (channel: PageChannel) => string | undefined
    library: string
    channels?: Partial<Record<PageChannel, boolean>>
    drafts?: DraftsMessage
    pointer?: string
    // Off where what holds it says what it is already: the Page panel.
    titled?: boolean
  }>(),
  { channels: () => ({}), drafts: undefined, pointer: 'try', titled: true },
)
const emit = defineEmits<{ pick: [picked: { widget: string; node: string }] }>()

const HEIGHTS: Record<string, number> = { phone: 844, tablet: 1100, desktop: 800 }
const ICONS: Record<string, string> = { phone: 'i-lucide-smartphone', tablet: 'i-lucide-tablet', desktop: 'i-lucide-monitor' }
const screens = SCREENS.map((screen) => ({ value: screen.id, label: screen.label, icon: ICONS[screen.id] }))
const screen = ref('phone')
const CHANNELS = [
  { value: 'drafts', label: 'Drafts', icon: 'i-lucide-pencil' },
  { value: 'preview', label: 'Preview', icon: 'i-lucide-eye' },
  { value: 'live', label: 'Live', icon: 'i-lucide-radio' },
] as const
const channelItems = computed(() => CHANNELS.filter((each) => props.channels[each.value]))
const channel = ref<PageChannel>(channelItems.value[0]?.value ?? 'live')

const stage = useTemplateRef<HTMLElement>('stage')
const room = ref(Infinity)
const sized = new ResizeObserver(([entry]) => (room.value = entry!.contentRect.width - 32))
const frame = computed(() => {
  const width = SCREENS.find((each) => each.id === screen.value)!.preview
  const height = HEIGHTS[screen.value]!
  return { width, height, scale: Math.max(0.1, Math.min(0.6, room.value / width)) }
})
const src = computed(() => props.at(channel.value))

const page = useTemplateRef<HTMLIFrameElement>('page')
const origin = computed(() => (src.value ? new URL(src.value).origin : '*'))
const tellPointer = () => page.value?.contentWindow?.postMessage({ type: POINTER_MESSAGE, library: props.library, mode: props.pointer }, origin.value)
watch(() => props.pointer, tellPointer)
function sendDrafts() {
  if (channel.value === 'drafts' && props.drafts) postDrafts(page.value?.contentWindow, origin.value, props.drafts)
}
watch(() => props.drafts, sendDrafts, { deep: true })
function heard(event: MessageEvent) {
  if (event.source !== page.value?.contentWindow || event.data?.library !== props.library) return
  if (event.data.type === POINTER_READY) tellPointer()
  if (event.data.type === DRAFTS_READY) sendDrafts()
  if (event.data.type === PICK_MESSAGE) emit('pick', { widget: String(event.data.widget), node: String(event.data.node) })
}
onMounted(() => {
  if (stage.value) sized.observe(stage.value)
  addEventListener('message', heard)
})
onBeforeUnmount(() => {
  sized.disconnect()
  removeEventListener('message', heard)
})
</script>

<template>
  <StageFrame :label="titled ? 'The page' : undefined" :icon="titled ? 'i-lucide-app-window' : undefined" :ui="{ body: 'webview-preview-stage' }">
    <template #tools>
      <EditorSegmented v-if="channelItems.length > 1" v-model="channel" :items="channelItems" label="Which release" size="sm" />
      <EditorSegmented v-model="screen" :items="screens" label="Screen" size="sm" icons-only />
      <BaseTooltip v-if="channel !== 'drafts'" text="Open it on its own">
        <BaseButton
          icon="i-lucide-external-link"
          size="xs"
          color="neutral"
          variant="ghost"
          :to="src"
          target="_blank"
          aria-label="Open the page on its own"
        />
      </BaseTooltip>
    </template>
    <div ref="stage" class="webview-preview-room">
      <div class="webview-preview-device" :style="{ width: `${frame.width * frame.scale}px`, height: `${frame.height * frame.scale}px` }">
        <iframe
          v-if="src"
          ref="page"
          :key="`${src} ${screen}`"
          :src="src"
          title="The page"
          class="webview-preview-page"
          :style="{ width: `${frame.width}px`, height: `${frame.height}px`, transform: `scale(${frame.scale})` }"
          @load="tellPointer"
        />
      </div>
    </div>
  </StageFrame>
</template>

<style scoped>
.webview-preview-room {
  display: flex;
  width: 100%;
  justify-content: center;
  padding-block: 1rem;
}

.webview-preview-device {
  overflow: hidden;
  border-radius: 1.25rem;
  box-shadow:
    0 0 0 1px var(--editor-border),
    var(--editor-shadow-lg);
}

.webview-preview-page {
  border: 0;
  transform-origin: 0 0;
}
</style>
