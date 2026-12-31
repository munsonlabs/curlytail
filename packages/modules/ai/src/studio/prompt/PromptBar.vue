<script setup lang="ts">
import { type UnwrapNestedRefs, computed, onBeforeUnmount, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { useEditor } from '@curlytail/editor'
import type { HostApp } from '@curlytail/editor/host'
import {
  AiOrb,
  BaseBadge,
  BaseButton,
  BaseCaption,
  BaseKbd,
  BaseTooltip,
  EditorIconButton,
  EditorSurface,
  PromptField,
  PromptSuggestions,
} from '@curlytail/pegboard'
import { nodesOf } from '../../requests/nodes'
import AskThread from '../ask/AskThread.vue'
import { WIDGET_STARTERS, appStarters } from '../ask/starters'
import { aiOf } from '../service'
import { QUICK_COMMANDS } from './quickCommands'
import type { Refinement } from './refinements'
import { type RunEntry, threadFor, waitingRun } from './runLog'
import { type AttachedPicture, PICTURE_TYPES, readPicture } from './attachedPicture'
import type { NewWidgets } from './useNewWidgets'
import type { WidgetChange } from './useWidgetChange'

type Asker = UnwrapNestedRefs<WidgetChange> | UnwrapNestedRefs<NewWidgets>
interface Reviewer {
  keep(): void
  discard(): void
  keeping: boolean
  showing?: 'before' | 'after'
  flip?: () => void
}
const props = defineProps<{
  asker: Asker
  draft?: string
  switchable?: boolean
  // What's waiting is kept or discarded by the asker that made it, by the run's mode: a website's look too.
  reviewers?: Partial<Record<RunEntry['mode'], Reviewer>>
  // The library's app, whose own ideas for new widgets (`ai.suggestions`) come first.
  app?: HostApp
}>()
const making = defineModel<boolean>('making', { default: false })
const emit = defineEmits<{ close: []; 'draft-used': [] }>()
const editor = useEditor()
const ai = aiOf(editor)

const text = ref(props.draft ?? '')
if (props.draft) emit('draft-used')
const picture = ref<AttachedPicture>()
const field = useTemplateRef<{ focus(): Promise<void> }>('field')
const fileInput = useTemplateRef<HTMLInputElement>('fileInput')

// The canvas keeps the widget above the prompt, not under it, however tall its thread grows.
const surface = useTemplateRef<{ $el: HTMLElement }>('surface')
let covering: ResizeObserver | undefined
onMounted(() => {
  const element = surface.value?.$el
  if (!element) return
  covering = new ResizeObserver(
    () => (editor.coveredBottom = (editor.canvas?.getBoundingClientRect().bottom ?? 0) - element.getBoundingClientRect().top),
  )
  covering.observe(element)
})
onBeforeUnmount(() => {
  covering?.disconnect()
  editor.coveredBottom = 0
})

const canAsk = computed(() => props.asker.canGenerate)
const placeholder = computed(() => {
  if (making.value) return 'Describe the widgets to add, or name a website to base them on…'
  return canAsk.value
    ? 'Describe a change, or paste or drop a design to copy…'
    : `Quick commands: ${QUICK_COMMANDS.map((command) => command.example).join(', ')}`
})
const newWidgets = computed(() => (appStarters(props.app) ?? WIDGET_STARTERS).slice(0, 4).map(({ icon, prompt }) => ({ icon, text: prompt })))
const suggestions = computed(() =>
  making.value
    ? newWidgets.value
    : canAsk.value
      ? [
          { icon: 'i-lucide-panel-left-dashed', text: 'A compact version for a sidebar, the title on two lines' },
          { icon: 'i-lucide-moon', text: 'Add a variant for dark mode' },
          { icon: 'i-lucide-accessibility', text: 'Fix what a screen reader would miss' },
          { icon: 'i-lucide-zap', text: 'A louder treatment for breaking news' },
        ]
      : QUICK_COMMANDS.slice(0, 4).map((command) => ({ icon: 'i-lucide-terminal', text: command.example })),
)

// Only a change takes a picture: new widgets are asked from words or a website.
const takesPicture = computed(() => canAsk.value && !making.value)
watch(takesPicture, (takes) => !takes && (picture.value = undefined))
async function attach(files: readonly File[]) {
  const file = files[0]
  if (file) picture.value = (await readPicture(file)) ?? picture.value
}
function attachChosen(event: Event) {
  const input = event.target as HTMLInputElement
  void attach([...(input.files ?? [])])
  input.value = ''
}

// The element picked on the canvas, unless it's the widget itself or it's been left out.
const element = computed(() => (!making.value && editor.node && editor.node !== editor.selected?.root.id ? editor.node : undefined))
const leftOut = ref<string>()
watch(element, () => (leftOut.value = undefined))
const aboutElement = computed(() => element.value && leftOut.value !== element.value)

// `@` names an element: the widget's ids to pick from, put in as `#id`.
const mention = computed(() => text.value.match(/@([\w-]*)$/)?.[1])
const mentions = computed(() => {
  const typed = mention.value
  if (typed === undefined || making.value || !editor.selected) return []
  return nodesOf(editor.selected.root)
    .map((node: TreeNode) => node.id)
    .filter((id) => id.startsWith(typed))
    .slice(0, 8)
})
function name(id: string) {
  text.value = text.value.replace(/@[\w-]*$/, `#${id} `)
  void field.value?.focus()
}

function onKeydown(event: KeyboardEvent) {
  if (mentions.value.length && (event.key === 'Enter' || event.key === 'Tab')) {
    event.preventDefault()
    return name(mentions.value[0]!)
  }
  if (event.key === 'Escape' && !props.asker.running) emit('close')
}

async function send() {
  if (!text.value.trim() || props.asker.running) return
  const named = aboutElement.value && !text.value.includes(`#${element.value}`)
  const asked = named ? `#${element.value}: ${text.value}` : text.value
  const attached = picture.value
  text.value = ''
  picture.value = undefined
  await props.asker.run(asked, { image: attached && { mediaType: attached.mediaType, data: attached.data } })
  // It didn't go: given back to change.
  if (!props.asker.result?.ok && !text.value) {
    text.value = named ? asked.slice(element.value!.length + 3) : asked
    picture.value = attached
  }
}

async function tryAnother(entry: RunEntry) {
  text.value = ''
  await props.asker.tryAnother?.(entry)
}

// A follow-up on the change just made, which the request carries as the turn before.
const refine = (refinement: Refinement) => props.asker.run(refinement.prompt)

const reviewerOf = (entry: RunEntry): Reviewer => props.reviewers?.[entry.mode] ?? props.asker
const waiting = computed(() => waitingRun(props.asker.history))
const current = computed(() => (making.value ? 'widgets' : 'change'))
const thread = reactive({
  history: computed(() => threadFor(props.asker.history, editor.selectedId)),
  keeping: computed(() => !!waiting.value && reviewerOf(waiting.value).keeping),
  keep: (entry: RunEntry) => reviewerOf(entry).keep(),
  discard: (entry: RunEntry) => reviewerOf(entry).discard(),
  showing: computed(() => waiting.value && reviewerOf(waiting.value).showing),
  flip: () => waiting.value && reviewerOf(waiting.value).flip?.(),
  // Asked again only by the asker open, for what it made.
  tryAnother: computed(() => (props.asker.canGenerate && waiting.value?.mode === current.value ? tryAnother : undefined)),
  refine: computed(() => (props.asker.canGenerate && current.value === 'change' ? refine : undefined)),
})
</script>

<template>
  <EditorSurface ref="surface" data-tour="prompt" data-morph class="prompt-bar" float>
    <PromptField
      ref="field"
      v-model="text"
      variant="inline"
      keep
      label="Prompt"
      :placeholder="placeholder"
      action="Generate"
      :disabled="!!waiting"
      :locked="asker.running"
      :running="asker.running"
      :takes-images="takesPicture"
      autofocus
      @send="send"
      @stop="asker.stop"
      @keydown="onKeydown"
      @images="attach"
    >
      <template #head>
        <div class="prompt-bar-head">
          <AiOrb :thinking="asker.running" />
          <span class="prompt-bar-title">Ask AI</span>
          <span class="prompt-bar-about">{{ making ? 'new widgets' : `about ${editor.selected?.name ?? 'this widget'}` }}</span>
          <BaseTooltip
            v-if="switchable"
            :text="making ? 'Making new widgets: switch to changing this one' : 'Changing this widget: switch to making new ones'"
          >
            <EditorIconButton
              icon="i-lucide-copy-plus"
              label="Make new widgets"
              class="prompt-bar-switch"
              :aria-pressed="making"
              :disabled="asker.running"
              @click="making = !making"
            />
          </BaseTooltip>
          <BaseTooltip text="Close" :kbds="['escape']">
            <EditorIconButton icon="i-lucide-x" label="Close the prompt" :class="!switchable && 'prompt-bar-close'" @click="emit('close')" />
          </BaseTooltip>
        </div>
        <div class="prompt-bar-chips">
          <BaseBadge v-if="making" label="Added to the library" icon="i-lucide-copy-plus" color="neutral" variant="soft" />
          <BaseBadge v-else :label="editor.selected?.name" icon="i-lucide-layout-template" color="neutral" variant="soft" />
          <span v-if="aboutElement" class="prompt-bar-element">
            <BaseBadge :label="`#${element}`" icon="i-lucide-mouse-pointer-2" color="primary" variant="soft" />
            <EditorIconButton icon="i-lucide-x" :label="`Leave #${element} out`" @click="leftOut = element" />
          </span>
          <template v-if="takesPicture">
            <input ref="fileInput" type="file" :accept="PICTURE_TYPES.join()" class="prompt-bar-file" @change="attachChosen" />
            <BaseTooltip text="Attach, paste or drop a screenshot or design to copy">
              <EditorIconButton icon="i-lucide-paperclip" label="Attach a design" :disabled="asker.running" @click="fileInput?.click()" />
            </BaseTooltip>
          </template>
        </div>
      </template>
      <template #before>
        <template v-if="picture">
          <img :src="picture.url" alt="Attached design" class="prompt-bar-picture" />
          <EditorIconButton icon="i-lucide-x" label="Remove the attached design" @click="picture = undefined" />
        </template>
      </template>
      <template #below>
        <div v-if="mentions.length" class="prompt-bar-mentions" role="listbox" aria-label="Elements">
          <BaseButton
            v-for="id in mentions"
            :key="id"
            role="option"
            :aria-selected="false"
            :label="id"
            icon="i-lucide-at-sign"
            size="xs"
            color="primary"
            variant="soft"
            @click="name(id)"
          />
        </div>
        <BaseCaption v-else-if="waiting" text="Keep or discard what’s waiting below to ask again." class="prompt-bar-waiting" />
        <PromptSuggestions v-else-if="!text && !asker.running" :items="suggestions" align="start" @pick="text = $event" />
        <p v-if="ai.answering.value === 'no'" class="prompt-bar-none">
          <BaseCaption text="No AI is connected: quick commands work, anything else needs one." />
          <BaseButton label="Connect one in Settings" size="xs" color="neutral" variant="soft" @click="ai.connectInSettings()" />
        </p>
      </template>
      <template v-if="!making" #foot>
        <BaseCaption class="prompt-bar-hint"><BaseKbd value="@" variant="soft" /> names an element</BaseCaption>
      </template>
    </PromptField>

    <AskThread v-if="thread.history.length" :generated="thread" in-bar />
  </EditorSurface>
</template>

<style scoped>
/* Over the bottom bar, centred with it on the canvas the docks leave, growing up as its thread does. */
.prompt-bar {
  display: flex;
  max-height: calc(var(--editor-app-height) - 9rem);
  width: min(28.75rem, 100%);
  flex-direction: column;
  overflow: hidden;
}
.prompt-bar-head {
  display: flex;
  height: 1.375rem;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78125rem;
}
.prompt-bar-title {
  font-weight: 600;
}
.prompt-bar-about {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-muted);
}
.prompt-bar-close,
.prompt-bar-switch {
  margin-inline-start: auto;
}
.prompt-bar-chips,
.prompt-bar-element,
.prompt-bar-mentions,
.prompt-bar-none {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
}
.prompt-bar-none {
  gap: 0.5rem;
}
.prompt-bar-file {
  display: none;
}
.prompt-bar-picture {
  width: 1.75rem;
  height: 1.75rem;
  margin-top: 0.125rem;
  border-radius: var(--editor-radius-base);
  object-fit: cover;
}
.prompt-bar-hint {
  display: flex;
  align-items: center;
  gap: 0.3125rem;
}
</style>
