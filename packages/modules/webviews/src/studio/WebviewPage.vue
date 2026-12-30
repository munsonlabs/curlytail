<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import {
  DRAFTS_READY,
  type DraftsMessage,
  MOVE_MESSAGE,
  type MoveMessage,
  PICK_MESSAGE,
  POINTER_MESSAGE,
  POINTER_READY,
  POINT_ANSWER,
  type PageChannel,
  type PointAnswer,
  postDrafts,
} from '@curlytail/sdk/api'
import { DEVICES, DeviceFrame, FRAME_ALLOW, type DeviceId, type DevicePlatform } from '@curlytail/pegboard/devices'
import { DropIndicator } from '@curlytail/pegboard/drag'
import { type PageDrop, usePageDrop } from './usePageDrop'

export type { PageDrop }

// The webview's whole page as a reader gets it, on a device, fitted: on the drafts, posted them as they change; in
// `select`, a click on it picks the widget it lands on. With `drop`, a block dragged over it on the drafts, from Insert
// or from the page itself, is marked where it would go, the page saying what's under the pointer, and dropped there.
const props = withDefaults(
  defineProps<{
    at: (channel: PageChannel) => string | undefined
    library: string
    channel: PageChannel
    drafts?: DraftsMessage
    pointer?: string
    drop?: PageDrop
    device?: DeviceId
    platform?: DevicePlatform
    tilted?: boolean
    zoom?: 'fit' | number
    spin?: number
    reload?: number
    arrive?: boolean
  }>(),
  {
    drafts: undefined,
    pointer: 'try',
    drop: undefined,
    device: 'phone',
    platform: 'ios',
    tilted: false,
    zoom: 'fit',
    spin: 0,
    reload: 0,
    arrive: true,
  },
)
const emit = defineEmits<{ pick: [picked: { widget: string; node: string }]; scale: [scale: number] }>()

const deviceLabel = computed(() => DEVICES.find((each) => each.id === props.device)?.label ?? 'phone')
// The device's, as it fits the room: what the page's own pixels are scaled by.
const scale = ref(1)
function scaled(next: number) {
  scale.value = next
  emit('scale', next)
}

const src = computed(() => props.at(props.channel))

const page = useTemplateRef<HTMLIFrameElement>('page')
const origin = computed(() => (src.value ? new URL(src.value).origin : '*'))
const tellPointer = () => page.value?.contentWindow?.postMessage({ type: POINTER_MESSAGE, library: props.library, mode: props.pointer }, origin.value)
watch(() => props.pointer, tellPointer)
function sendDrafts() {
  if (props.channel === 'drafts' && props.drafts) postDrafts(page.value?.contentWindow, origin.value, props.drafts)
}
watch(() => props.drafts, sendDrafts, { deep: true })
const cover = useTemplateRef<HTMLElement>('cover')
const { dropping, landing, answered, followed } = usePageDrop({
  page,
  cover,
  scale,
  library: () => props.library,
  origin: () => origin.value,
  drop: () => (props.channel === 'drafts' && src.value ? props.drop : undefined),
})

function heard(event: MessageEvent) {
  if (event.source !== page.value?.contentWindow || event.data?.library !== props.library) return
  if (event.data.type === POINTER_READY) tellPointer()
  if (event.data.type === DRAFTS_READY) sendDrafts()
  if (event.data.type === PICK_MESSAGE) emit('pick', { widget: String(event.data.widget), node: String(event.data.node) })
  if (event.data.type === POINT_ANSWER) answered(event.data as PointAnswer)
  if (event.data.type === MOVE_MESSAGE) followed(event.data as MoveMessage)
}

onMounted(() => addEventListener('message', heard))
onBeforeUnmount(() => removeEventListener('message', heard))
</script>

<template>
  <div class="webview-page">
    <DeviceFrame
      :device="device"
      :platform="platform"
      :tilted="tilted"
      :zoom="zoom"
      :spin="spin"
      :arrive="arrive"
      :label="`The page on a ${deviceLabel}`"
      @scale="scaled"
    >
      <div class="webview-page-screen">
        <iframe
          v-if="src"
          ref="page"
          :key="`${src}#${reload}`"
          :src="src"
          title="The page"
          class="webview-page-frame"
          :allow="FRAME_ALLOW"
          @load="tellPointer"
        />
        <div v-if="dropping" ref="cover" class="webview-page-cover" />
      </div>
    </DeviceFrame>
    <DropIndicator :at="landing?.indicator" fixed />
  </div>
</template>

<style scoped>
.webview-page {
  display: flex;
  flex: 1;
  min-height: 0;
}

.webview-page-screen {
  position: relative;
  display: flex;
  flex: 1;
  height: 100%;
}

.webview-page-frame {
  display: block;
  flex: 1;
  width: 100%;
  height: 100%;
  border: 0;
}

/* Over the page while a block's dragged, so the drag stays the studio's: the page is only asked what's where. */
.webview-page-cover {
  position: absolute;
  inset: 0;
}
</style>
