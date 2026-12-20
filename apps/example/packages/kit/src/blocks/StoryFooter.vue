<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StoryFooter',
  label: 'Story footer',
  description: 'A story’s footer: a padlock if it’s for subscribers, its byline, date, section and read time, then share and save',
  icon: 'i-lucide-panel-bottom',
  group: 'Stories',
  container: true,
  slots: {
    default: { accepts: [] },
    // A Slot too, for a component to pass the place on to the widgets using it.
    actions: { accepts: ['IconButton', 'Slot'], max: 2 },
  },
  props: {
    locked: { type: 'boolean', default: false, accepts: ['boolean'] },
    author: { type: 'string', default: '', accepts: ['string'] },
    date: { type: 'string', default: '', accepts: ['string'] },
    section: { type: 'string', default: '', accepts: ['string'] },
    readTime: { type: 'string', default: '', accepts: ['string'] },
    saved: { type: 'boolean', default: false, accepts: ['boolean'] },
    showDate: { type: 'boolean', default: true, accepts: ['boolean'] },
    showReadTime: { type: 'boolean', default: true, accepts: ['boolean'] },
    share: { type: 'boolean', default: true },
    save: { type: 'boolean', default: true },
    shareLabel: { type: 'string', default: 'Share', accepts: ['string'] },
    saveLabel: { type: 'string', default: 'Save', accepts: ['string'] },
    savedLabel: { type: 'string', default: 'Saved', accepts: ['string'] },
    lockedLabel: { type: 'string', default: 'Subscribers only', accepts: ['string'] },
  },
  events: {
    share: { description: 'Share tapped' },
    save: { description: 'Save tapped, or tapped again to unsave' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import FooterActions from './FooterActions.vue'
import FooterLabels from './FooterLabels.vue'

defineOptions({ name: 'ExampleStoryFooter' })
const props = withDefaults(
  defineProps<{
    locked?: boolean | null
    author?: string | null
    date?: string | null
    section?: string | null
    readTime?: string | null
    saved?: boolean | null
    showDate?: boolean | null
    showReadTime?: boolean | null
    share?: boolean | null
    save?: boolean | null
    shareLabel?: string | null
    saveLabel?: string | null
    savedLabel?: string | null
    lockedLabel?: string | null
  }>(),
  {
    showDate: true,
    showReadTime: true,
    share: true,
    save: true,
    shareLabel: 'Share',
    saveLabel: 'Save',
    savedLabel: 'Saved',
    lockedLabel: 'Subscribers only',
  },
)
const emit = defineEmits<{ share: []; save: [] }>()

// The tap stops here, so the card around it doesn't open the story too.
function send(event: 'share' | 'save', tap: MouseEvent) {
  tap.stopPropagation()
  if (event === 'share') emit('share')
  else emit('save')
}
</script>

<template>
  <footer class="story-footer">
    <FooterLabels
      :locked="!!props.locked"
      :locked-label="props.lockedLabel ?? ''"
      :author="props.author ?? ''"
      :date="props.showDate !== false ? (props.date ?? '') : ''"
      :section="props.section ?? ''"
      :read-time="props.showReadTime !== false ? (props.readTime ?? '') : ''"
    />
    <FooterActions
      :share="props.share !== false"
      :save="props.save !== false"
      :saved="!!props.saved"
      :share-label="props.shareLabel ?? ''"
      :save-label="props.saveLabel ?? ''"
      :saved-label="props.savedLabel ?? ''"
      @share="send('share', $event)"
      @save="send('save', $event)"
    >
      <slot name="actions" />
    </FooterActions>
  </footer>
</template>

<style scoped>
.story-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--w-footer-height);
  padding-inline-start: var(--w-inset);
  color: var(--w-footer-text);
  font-size: var(--w-footer-size);
}
</style>
