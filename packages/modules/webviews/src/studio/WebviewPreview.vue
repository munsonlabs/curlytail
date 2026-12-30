<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { SCREENS } from '@curlytail/core/layout'
import type { DraggedBlock, DropPosition } from '@curlytail/editor/host'
import {
  DRAFTS_READY,
  type DraftsMessage,
  MOVE_MESSAGE,
  type MoveMessage,
  PICK_MESSAGE,
  POINTER_MESSAGE,
  POINTER_READY,
  POINT_ANSWER,
  POINT_MESSAGE,
  type PageChannel,
  type PointAnswer,
  type PointedAt,
  postDrafts,
} from '@curlytail/sdk/api'
import { BaseButton, BaseTooltip, EditorSegmented, StageFrame } from '@curlytail/pegboard'
import { type DropIndicatorShape, DropIndicator, dropZone, indicatorFor, useDragging } from '@curlytail/pegboard/drag'

// Where a block dragged onto the page goes by a widget's node, and dropping it there: the editor's, through Insert. A
// block dragged on the page itself is `moving`: as a dragged block, or none where it can't move.
export interface PageDrop {
  positionAt(widget: string, dragged: DraggedBlock, node: string, at: number): DropPosition | undefined
  drop(widget: string, dragged: DraggedBlock, node: string, position: DropPosition): void
  moving?(from: { widget: string; node: string }): DraggedBlock | undefined
}

interface Landing {
  widget: string
  node: string
  position: DropPosition
  indicator: DropIndicatorShape
}

// The webview's whole page as a reader gets it, framed at a phone's, a tablet's or a desktop's width and scaled to fit;
// on the drafts, posted them as they change; in `select`, a click on it picks the widget it lands on. With `drop`, a
// block dragged over it on the drafts, from Insert or from the page itself, is marked where it would go, the page saying
// what's under the pointer, and dropped into that widget.
const props = withDefaults(
  defineProps<{
    at: (channel: PageChannel) => string | undefined
    library: string
    channels?: Partial<Record<PageChannel, boolean>>
    drafts?: DraftsMessage
    pointer?: string
    // Off where what holds it says what it is already: the Page panel.
    titled?: boolean
    drop?: PageDrop
  }>(),
  { channels: () => ({}), drafts: undefined, pointer: 'try', titled: true, drop: undefined },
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
// A block from Insert, read from what's dragged: a layer row or a canvas node is no block.
function blockOf({ block, props }: Record<string, unknown>): DraggedBlock | undefined {
  if (typeof block !== 'string') return undefined
  return props && typeof props === 'object' ? { block, props: props as Record<string, unknown> } : { block }
}

// One's being dragged, and the page draws the drafts it would go into.
const dragging = useDragging(blockOf)
const dropping = computed(() => (props.drop && channel.value === 'drafts' && src.value ? dragging.value : undefined))
const cover = useTemplateRef<HTMLElement>('cover')
const landing = ref<Landing>()
let asked = 0
let pointing: { x: number; y: number } | undefined
const awaited = new Map<number, (answer: PointAnswer | undefined) => void>()
const ANSWER_WITHIN = 1000

// A point in the window asked of the page in its own pixels, its question's number to know the answer by.
function ask(x: number, y: number) {
  const at = page.value?.getBoundingClientRect()
  if (!at) return undefined
  const { scale } = frame.value
  const question = { type: POINT_MESSAGE, library: props.library, ask: ++asked, x: (x - at.left) / scale, y: (y - at.top) / scale }
  page.value?.contentWindow?.postMessage(question, origin.value)
  return question.ask
}

// Asked as the pointer moves, once a frame: only the newest question's answer marks where it would go.
function point({ x, y }: { x: number; y: number }) {
  const waiting = pointing
  pointing = { x, y }
  if (waiting) return
  requestAnimationFrame(() => {
    if (pointing) ask(pointing.x, pointing.y)
    pointing = undefined
  })
}

// Asked as it's dropped, and waited for: a quick drag can end before an answer to its moves came.
function askNow(x: number, y: number): Promise<PointAnswer | undefined> {
  const number = ask(x, y)
  if (number === undefined) return Promise.resolve(undefined)
  return new Promise((resolve) => {
    awaited.set(number, resolve)
    setTimeout(() => awaited.delete(number) && resolve(undefined), ANSWER_WITHIN)
  })
}

// Where the block would go by what the page answered, its node's box back in the window's pixels.
function landingFor({ widget, node, box, at }: PointedAt, dragged: DraggedBlock): Landing | undefined {
  if (!widget || !node || !box || at === undefined) return undefined
  const position = props.drop?.positionAt(widget, dragged, node, at)
  const shown = page.value?.getBoundingClientRect()
  if (!position || !shown) return undefined
  const { scale } = frame.value
  const rect = { top: shown.top + box.top * scale, left: shown.left + box.left * scale, width: box.width * scale, height: box.height * scale }
  return { widget, node, position, indicator: indicatorFor(rect, position) }
}

function answered(answer: PointAnswer) {
  awaited.get(answer.ask)?.(answer)
  awaited.delete(answer.ask)
  if (answer.ask === asked && dropping.value) landing.value = landingFor(answer, dropping.value)
}

// A block dragged on the page itself, the page saying what it's over: marked, and dropped, as one from Insert is.
let moved: DraggedBlock | undefined
function followed({ phase, from, to }: MoveMessage) {
  if (!props.drop || channel.value !== 'drafts') return
  if (phase === 'start') moved = props.drop.moving?.(from)
  const at = moved && to && landingFor(to, moved)
  if (phase === 'over') landing.value = at
  if (phase === 'drop' && at && moved) props.drop.drop(at.widget, moved, at.node, at.position)
  if (phase === 'drop' || phase === 'cancel') {
    moved = undefined
    landing.value = undefined
  }
}

function heard(event: MessageEvent) {
  if (event.source !== page.value?.contentWindow || event.data?.library !== props.library) return
  if (event.data.type === POINTER_READY) tellPointer()
  if (event.data.type === DRAFTS_READY) sendDrafts()
  if (event.data.type === PICK_MESSAGE) emit('pick', { widget: String(event.data.widget), node: String(event.data.node) })
  if (event.data.type === POINT_ANSWER) answered(event.data as PointAnswer)
  if (event.data.type === MOVE_MESSAGE) followed(event.data as MoveMessage)
}

watch(cover, (element, _, cleanUp) => {
  if (!element) return
  const stop = dropZone(element, {
    accepts: (item) => !!blockOf(item),
    effect: 'copy',
    over: point,
    leave: () => (landing.value = undefined),
    drop: async ({ item, x, y }) => {
      const dragged = blockOf(item)
      landing.value = undefined
      const answer = dragged && (await askNow(x, y))
      const at = answer && dragged && landingFor(answer, dragged)
      if (at && dragged) props.drop?.drop(at.widget, dragged, at.node, at.position)
    },
  })
  cleanUp(stop)
})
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
        <div v-if="dropping" ref="cover" class="webview-preview-cover" />
      </div>
      <DropIndicator :at="landing?.indicator" fixed />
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
  position: relative;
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

/* Over the page while a block's dragged, so the drag stays the studio's: the page is only asked what's where. */
.webview-preview-cover {
  position: absolute;
  inset: 0;
}
</style>
