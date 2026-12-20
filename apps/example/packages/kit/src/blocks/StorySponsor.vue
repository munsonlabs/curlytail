<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StorySponsor',
  label: 'Story sponsor',
  description: 'Who paid for a story: a prompt, their name and logo, opening their link when it has one',
  icon: 'i-lucide-handshake',
  group: 'Stories',
  container: false,
  props: {
    prompt: { type: 'string', default: 'Sponsored by', accepts: ['string'] },
    name: { type: 'string', default: '', accepts: ['string'] },
    logo: { type: 'string', default: '', accepts: ['string'] },
    link: { type: 'boolean', default: false, accepts: ['boolean'] },
    showLogo: { type: 'boolean', default: true, accepts: ['boolean'] },
  },
  events: { open: { description: 'A sponsor with a link tapped' } },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'ExampleStorySponsor' })
const props = defineProps<{ prompt?: string | null; name?: string | null; logo?: string | null; link?: boolean | null; showLogo?: boolean | null }>()
const emit = defineEmits<{ open: [] }>()

// The tap stops here, so the card around it doesn't open the story too.
function open(tap: MouseEvent) {
  tap.stopPropagation()
  if (props.link) emit('open')
}
</script>

<template>
  <component
    :is="link ? 'button' : 'div'"
    v-if="name || logo"
    :type="link ? 'button' : undefined"
    class="story-sponsor"
    :class="{ 'is-link': link }"
    @click="open"
  >
    <span v-if="prompt" class="story-sponsor-prompt">{{ prompt }}&nbsp;</span>
    <span v-if="name" class="story-sponsor-name">{{ name }}</span>
    <img v-if="showLogo !== false && logo" class="story-sponsor-logo" :src="logo" :alt="name ? '' : 'Sponsor'" />
  </component>
</template>

<style scoped>
.story-sponsor {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  row-gap: 4px;
  color: inherit;
  font-size: var(--w-sponsor-size);
  text-align: start;
  line-height: normal;
}

.story-sponsor.is-link {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: var(--w-sponsor-size);
  line-height: normal;
  cursor: pointer;
}

.story-sponsor-prompt,
.story-sponsor-name {
  white-space: nowrap;
}

.story-sponsor-logo {
  width: auto;
  height: var(--w-sponsor-logo-height);
  margin-inline-start: 8px;
}
</style>
