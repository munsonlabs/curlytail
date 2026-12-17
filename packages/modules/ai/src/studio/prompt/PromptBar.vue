<script setup lang="ts">
import { type UnwrapNestedRefs, computed, ref, useTemplateRef, watch } from 'vue'
import type { TreeNode } from '@curlytail/core'
import { useStudio } from '@curlytail/editor'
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
  PromptThread,
} from '@curlytail/pegboard'
import { nodesOf } from '../../requests/nodes'
import type { AiService } from '../service'
import { QUICK_COMMANDS } from './quickCommands'
import type { RunEntry } from './runLog'
import type { Picture, Prompt } from './usePrompt'

// The prompt, grown out of Ask AI: what it's about as chips (the widget, the element picked), things to ask while it's
// empty, `@` to name an element, a design to copy; under it, what's been asked and how each went, with Keep, Discard or
// Try another on the change waiting. With no AI to ask, quick commands, and where to connect one.
const props = defineProps<{ prompt: UnwrapNestedRefs<Prompt>; draft?: string }>()
const emit = defineEmits<{ close: []; 'draft-used': [] }>()
const studio = useStudio()
const ai = studio.service<AiService>('ai')!

const text = ref(props.draft ?? '')
if (props.draft) emit('draft-used')
const picture = ref<Picture & { url: string }>()
const field = useTemplateRef<{ focus(): Promise<void> }>('field')
const fileInput = useTemplateRef<HTMLInputElement>('fileInput')

// Typing a new request keeps the change waiting, as any other edit would.
watch(text, (typed) => {
  if (!typed) return
  props.prompt.result = undefined
  props.prompt.keep()
})

const canAsk = computed(() => props.prompt.canGenerate)
const placeholder = computed(() =>
  canAsk.value ? 'Describe a change, or attach a design to copy…' : `Quick commands: ${QUICK_COMMANDS.map((command) => command.example).join(', ')}`,
)
const suggestions = computed(() =>
  canAsk.value
    ? [
        { icon: 'i-lucide-panel-left-dashed', text: 'A compact version for a sidebar, the title on two lines' },
        { icon: 'i-lucide-moon', text: 'Add a variant for dark mode' },
        { icon: 'i-lucide-accessibility', text: 'Fix what a screen reader would miss' },
        { icon: 'i-lucide-zap', text: 'A louder treatment for breaking news' },
      ]
    : QUICK_COMMANDS.slice(0, 4).map((command) => ({ icon: 'i-lucide-terminal', text: command.example })),
)

function attach(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const url = String(reader.result)
    picture.value = { url, mediaType: file.type, data: url.slice(url.indexOf(',') + 1) }
  }
  reader.readAsDataURL(file)
}

// The element picked on the canvas, unless it's the widget itself or it's been left out.
const element = computed(() => (studio.node && studio.node !== studio.selected?.root.id ? studio.node : undefined))
const leftOut = ref<string>()
watch(element, () => (leftOut.value = undefined))
const aboutElement = computed(() => element.value && leftOut.value !== element.value)

// `@` names an element: the widget's ids to pick from, put in as `#id`.
const mention = computed(() => text.value.match(/@([\w-]*)$/)?.[1])
const mentions = computed(() => {
  const typed = mention.value
  if (typed === undefined || !studio.selected) return []
  return nodesOf(studio.selected.root)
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
  if (event.key === 'Escape' && !props.prompt.running) emit('close')
}

async function send() {
  if (!text.value.trim() || props.prompt.running) return
  const named = aboutElement.value && !text.value.includes(`#${element.value}`)
  const asked = named ? `#${element.value}: ${text.value}` : text.value
  const attached = picture.value
  text.value = ''
  picture.value = undefined
  await props.prompt.run(asked, { image: attached && { mediaType: attached.mediaType, data: attached.data } })
  // It didn't go: given back to change.
  if (!props.prompt.result?.ok && !text.value) {
    text.value = named ? asked.slice(element.value!.length + 3) : asked
    picture.value = attached
  }
}

const ANOTHER = '\n\n(Another take: different from the one just discarded.)'
async function tryAnother(entry: RunEntry) {
  props.prompt.discard()
  text.value = ''
  await props.prompt.run(`${entry.prompt}${ANOTHER}`)
}

const entries = computed(() =>
  props.prompt.history.map((entry) => ({ ...entry, prompt: entry.prompt.replace(ANOTHER, ''), label: `Changing ${entry.about ?? 'this widget'}` })),
)
const waiting = computed(() => props.prompt.history.findLast((entry) => entry.status === 'done' && entry.changes && !entry.decision))
const runOf = (id: string | number) => props.prompt.history.find((entry) => entry.id === id)!
</script>

<template>
  <EditorSurface data-tour="prompt" data-morph class="prompt-bar" float>
    <PromptField
      ref="field"
      v-model="text"
      variant="inline"
      keep
      label="Prompt"
      :placeholder="placeholder"
      action="Generate"
      :locked="prompt.running"
      :running="prompt.running"
      autofocus
      @send="send"
      @stop="prompt.stop"
      @keydown="onKeydown"
    >
      <template #head>
        <div class="prompt-bar-head">
          <AiOrb :thinking="prompt.running" />
          <span class="prompt-bar-title">Ask AI</span>
          <span class="prompt-bar-about">about {{ studio.selected?.name ?? 'this widget' }}</span>
          <BaseTooltip text="Close" :kbds="['escape']">
            <EditorIconButton icon="i-lucide-x" label="Close the prompt" class="prompt-bar-close" @click="emit('close')" />
          </BaseTooltip>
        </div>
        <div class="prompt-bar-chips">
          <BaseBadge :label="studio.selected?.name" icon="i-lucide-layout-template" color="neutral" variant="soft" />
          <span v-if="aboutElement" class="prompt-bar-element">
            <BaseBadge :label="`#${element}`" icon="i-lucide-mouse-pointer-2" color="primary" variant="soft" />
            <EditorIconButton icon="i-lucide-x" :label="`Leave #${element} out`" @click="leftOut = element" />
          </span>
          <template v-if="canAsk">
            <input ref="fileInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="prompt-bar-file" @change="attach" />
            <BaseTooltip text="Attach a screenshot or design to copy">
              <EditorIconButton icon="i-lucide-paperclip" label="Attach a design" :disabled="prompt.running" @click="fileInput?.click()" />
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
        <PromptSuggestions v-else-if="!text && !prompt.running" :items="suggestions" align="start" @pick="text = $event" />
        <p v-if="ai.answering.value === 'no'" class="prompt-bar-none">
          <BaseCaption text="No AI is connected: quick commands work, anything else needs one." />
          <BaseButton label="Connect one in Settings" size="xs" color="neutral" variant="soft" @click="ai.connectInSettings()" />
        </p>
      </template>
      <template #foot>
        <BaseCaption class="prompt-bar-hint"><BaseKbd value="@" variant="soft" /> names an element</BaseCaption>
      </template>
    </PromptField>

    <PromptThread v-if="entries.length" :entries="entries" class="prompt-bar-thread">
      <template #entry="{ entry }">
        <div v-if="waiting?.id === entry.id" class="prompt-bar-actions">
          <BaseButton label="Keep" size="sm" color="neutral" @click="prompt.keep()" />
          <BaseButton label="Discard" size="sm" color="neutral" variant="ghost" @click="prompt.discard()" />
          <BaseButton
            v-if="prompt.canGenerate"
            label="Try another"
            icon="i-lucide-refresh-cw"
            size="sm"
            color="neutral"
            variant="ghost"
            class="prompt-bar-another"
            @click="tryAnother(runOf(entry.id))"
          />
        </div>
        <p v-else-if="runOf(entry.id).decision" class="prompt-bar-decision">
          <BaseCaption
            :icon="runOf(entry.id).decision === 'kept' ? 'i-lucide-check' : 'i-lucide-undo-2'"
            :text="runOf(entry.id).decision === 'kept' ? 'Kept' : 'Discarded'"
          />
        </p>
      </template>
    </PromptThread>
  </EditorSurface>
</template>

<style scoped>
.prompt-bar {
  position: absolute;
  top: 3.5rem;
  left: 50%;
  z-index: 20;
  display: flex;
  max-height: calc(100% - 5rem);
  width: min(28.75rem, 100% - 1.5rem);
  translate: -50% 0;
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
.prompt-bar-close {
  margin-inline-start: auto;
}
.prompt-bar-chips,
.prompt-bar-element,
.prompt-bar-mentions,
.prompt-bar-none,
.prompt-bar-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem;
}
.prompt-bar-none,
.prompt-bar-actions {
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
.prompt-bar-thread {
  border-top: 1px solid var(--editor-border);
}
.prompt-bar-another {
  margin-inline-start: auto;
}
</style>
