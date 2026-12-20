<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseInput, BasePopover, DescriptionList, DisabledReason } from '@curlytail/pegboard'
import { type Since, nothingSince } from './changes'

// Publish wherever it's from (the editor, the layout editor): the drafts as the next release, what's changed since
// what's live, and a note. `compact`, short of room: the button's icon alone; `cantPublish`, why it's off.
const props = withDefaults(
  defineProps<{
    since: Since
    parts?: { theme?: boolean; icons?: boolean; layouts?: boolean }
    publishedAs?: number
    publishing?: boolean
    compact?: boolean
    cantPublish?: string
  }>(),
  { parts: () => ({}), publishing: false, compact: false },
)
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ publish: [note: string] }>()

const note = ref('')
const named = (list: { name?: string; id: string }[]) => list.map((each) => each.name ?? each.id).join(', ')
const others = computed(() =>
  [props.parts.theme && 'The theme', props.parts.icons && 'The icons', props.parts.layouts && 'The layouts'].filter((part): part is string => !!part),
)
const changes = computed(() => [
  ...(props.since.changed.length ? [{ label: 'Changed', value: named(props.since.changed) }] : []),
  ...(props.since.added.length ? [{ label: 'New', value: named(props.since.added) }] : []),
  ...(props.since.removed.length ? [{ label: 'Removed', value: named(props.since.removed) }] : []),
  ...(others.value.length ? [{ label: 'For every widget', value: others.value.join(', ') }] : []),
])
const nothing = computed(() => nothingSince(props.since) && !others.value.length)

function publish() {
  emit('publish', note.value)
  note.value = ''
  open.value = false
}
</script>

<template>
  <DisabledReason v-slot="{ off }" :reason="cantPublish">
    <BasePopover v-model:open="open" :content="{ align: 'end' }">
      <BaseButton
        data-tour="publish"
        :label="compact ? undefined : 'Publish'"
        icon="i-lucide-send"
        color="neutral"
        aria-label="Publish"
        :disabled="off"
        :loading="publishing"
      />
      <template #content>
        <form class="publish-form" @submit.prevent="publish">
          <p class="publish-form-title">Publish the drafts</p>
          <p class="publish-form-text">They go on Preview as the next release, to try. Readers get it once you make it live.</p>
          <p v-if="publishedAs" class="publish-form-text">
            Release {{ publishedAs }}, on Preview, is the drafts as they are: make it live from Releases.
          </p>
          <p v-else-if="nothing" class="publish-form-text">Nothing’s changed since what’s live.</p>
          <template v-if="!nothing">
            <p class="publish-form-text">Since what’s live:</p>
            <DescriptionList :items="changes" />
          </template>
          <BaseInput v-if="!publishedAs" v-model="note" placeholder="What changed (optional)" aria-label="What changed" autofocus />
          <BaseButton type="submit" label="Publish" icon="i-lucide-send" color="neutral" block :loading="publishing" :disabled="!!publishedAs" />
        </form>
      </template>
    </BasePopover>
  </DisabledReason>
</template>

<style scoped>
.publish-form {
  display: flex;
  width: min(22rem, calc(100vw - 2rem));
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem;
}
.publish-form-title {
  font-weight: 500;
}
.publish-form-text {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
