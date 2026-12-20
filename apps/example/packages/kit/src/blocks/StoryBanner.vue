<script lang="ts">
import type { BlockSpec } from '@curlytail/core'

export const spec = {
  type: 'StoryBanner',
  label: 'Story banner',
  description: 'The top of a story’s card: its promo line, then a strip with its kicker',
  icon: 'i-lucide-panel-top',
  group: 'Stories',
  container: false,
  props: {
    promo: { type: 'string', default: '', accepts: ['string'] },
    kicker: { type: 'string', default: '', accepts: ['string'] },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
defineOptions({ name: 'ExampleStoryBanner' })
defineProps<{ promo?: string | null; kicker?: string | null }>()
</script>

<!-- With neither, an empty box with no height: most stories have neither, and an editor shouldn't see it as missing. -->
<template>
  <div class="story-banner">
    <p v-if="promo" class="story-banner-promo">{{ promo }}</p>
    <p v-if="kicker" class="story-banner-kicker">{{ kicker }}</p>
  </div>
</template>

<style scoped>
.story-banner {
  display: flex;
  flex-direction: column;
  text-align: center;
}

.story-banner-promo {
  margin: 0;
  padding: 5px var(--w-inset);
  font-size: var(--w-text-sm);
  color: var(--w-text);
  line-height: normal;
}

.story-banner-kicker {
  margin: 0;
  padding: 8px;
  font-family: var(--w-font-heading);
  font-size: var(--w-text-xs);
  line-height: normal;
  background: var(--w-banner-bg);
  color: var(--w-banner-text);
}
</style>
