<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import {
  DRAFTS_READY,
  MOVE_MESSAGE,
  PAGE_READY,
  PART_WIDTHS_MESSAGE,
  PICK_MESSAGE,
  POINT_ANSWER,
  POINTER_MESSAGE,
  postDrafts,
  SAFE_AREA_MESSAGE,
  type DraftsMessage,
  type MoveMessage,
  type PageChannel,
  type PageReady,
  type PartWidths,
  type PointAnswer,
} from '@curlytail/sdk/api'
import { DeviceFrame, FRAME_ALLOW, deviceOf, onPlatform, safeAreaOf, type DeviceId, type DevicePlatform } from '@curlytail/pegboard/devices'
import { DropIndicator } from '@curlytail/pegboard/drag'
import { type PageDrop, usePageDrop } from './usePageDrop'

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
  },
)
const emit = defineEmits<{
  pick: [picked: { widget: string; node: string }]
  scale: [scale: number]
  widths: [device: string, widths: PartWidths['widths']]
}>()

const deviceLabel = computed(() => deviceOf(props.device).label)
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
// A page drawn edge to edge (its viewport says `viewport-fit=cover`) goes behind the status bar and island, told the
// device's safe area: it says so as it starts listening, on each load.
const edgeToEdge = ref(false)
const safeArea = computed(() => safeAreaOf(onPlatform(deviceOf(props.device), props.platform)))
function tellSafeArea() {
  if (edgeToEdge.value) page.value?.contentWindow?.postMessage({ type: SAFE_AREA_MESSAGE, library: props.library, ...safeArea.value }, origin.value)
}
watch(safeArea, tellSafeArea)
watch(src, () => (edgeToEdge.value = false))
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
  if (event.data.type === PAGE_READY) {
    tellPointer()
    edgeToEdge.value = (event.data as PageReady).cover === true
    tellSafeArea()
  }
  if (event.data.type === DRAFTS_READY) sendDrafts()
  if (event.data.type === PICK_MESSAGE) emit('pick', { widget: String(event.data.widget), node: String(event.data.node) })
  if (event.data.type === POINT_ANSWER) answered(event.data as PointAnswer)
  if (event.data.type === MOVE_MESSAGE) followed(event.data as MoveMessage)
  if (event.data.type === PART_WIDTHS_MESSAGE) emit('widths', deviceLabel.value, (event.data as PartWidths).widths)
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
      :cover="edgeToEdge"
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
