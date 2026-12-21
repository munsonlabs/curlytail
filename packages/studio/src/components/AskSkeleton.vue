<script setup lang="ts">
import { computed } from 'vue'
import { BaseSkeleton } from '@curlytail/pegboard'

// An ask box's shape while its module's code comes in, the box and `starters` things to start from in as many columns,
// half as many on a phone (pegboard's PromptStarters), so nothing moves when it arrives.
const props = defineProps<{ starters: number }>()
const phoneColumns = computed(() => Math.max(1, Math.floor(props.starters / 2)))
</script>

<template>
  <div
    :class="['ask-skeleton', { 'ask-skeleton-single': phoneColumns === 1 }]"
    :style="{ '--ask-skeleton-columns': starters, '--ask-skeleton-phone-columns': phoneColumns }"
  >
    <div class="ask-skeleton-box">
      <BaseSkeleton class="ask-skeleton-line" />
      <div class="ask-skeleton-box-foot">
        <BaseSkeleton class="ask-skeleton-modes" />
        <BaseSkeleton class="ask-skeleton-button" />
      </div>
    </div>
    <div class="ask-skeleton-starters">
      <div v-for="starter in starters" :key="starter" class="ask-skeleton-starter">
        <BaseSkeleton class="ask-skeleton-starter-icon" />
        <span class="ask-skeleton-starter-title"><BaseSkeleton class="ask-skeleton-starter-bar" /></span>
        <span class="ask-skeleton-starter-lines">
          <BaseSkeleton class="ask-skeleton-starter-bar" />
          <BaseSkeleton class="ask-skeleton-starter-bar ask-skeleton-starter-bar-short" />
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ask-skeleton {
  width: 100%;
  max-width: 40rem;
  margin-inline: auto;
}
/* PromptField's card to the pixel: three lines of its text (0.9375rem at 1.625), its padding, foot and button (4.25rem). */
.ask-skeleton-box {
  display: flex;
  min-height: calc(3 * 1.625 * 0.9375rem + 4.25rem);
  flex-direction: column;
  justify-content: space-between;
  padding: 0.75rem;
  border-radius: 1rem;
  background: var(--editor-surface);
  box-shadow: 0 0 0 1.5px var(--editor-border);
}
.ask-skeleton-line {
  width: 24rem;
  max-width: 80%;
  height: 0.875rem;
}
.ask-skeleton-box-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ask-skeleton-modes {
  width: 13rem;
  height: 1.75rem;
  border-radius: var(--editor-radius-control);
}
.ask-skeleton-button {
  width: 5.5rem;
  height: 1.75rem;
  border-radius: var(--editor-radius-control);
}
.ask-skeleton-starters {
  display: grid;
  grid-template-columns: repeat(var(--ask-skeleton-phone-columns), minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 1.25rem;
}
/* A starter's own sizes (pegboard's PromptStarters): its padding, icon, a line of title and two of description. */
.ask-skeleton-starter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 1rem 0.875rem 0.9375rem;
  border-radius: 1rem;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.ask-skeleton-starter-icon {
  width: 2.25rem;
  height: 2.25rem;
  margin-bottom: 0.375rem;
  border-radius: 0.75rem;
}
.ask-skeleton-starter-title,
.ask-skeleton-starter-lines {
  display: flex;
  width: 85%;
  flex-direction: column;
  align-items: center;
  justify-content: space-around;
}
.ask-skeleton-starter-title {
  height: 1lh;
  font-size: 0.8125rem;
  line-height: 1.4;
}
.ask-skeleton-starter-lines {
  height: 2lh;
  font-size: 0.71875rem;
  line-height: 1.35;
}
.ask-skeleton-starter-bar {
  width: 100%;
  height: 0.625rem;
}
.ask-skeleton-starter-title .ask-skeleton-starter-bar {
  width: 80%;
}
.ask-skeleton-starter-bar-short {
  width: 70%;
}
/* A starter as wide as the box says what it's for in a line. */
.ask-skeleton-single .ask-skeleton-starter-lines {
  height: 1lh;
}
.ask-skeleton-single .ask-skeleton-starter-bar-short {
  display: none;
}
@media (min-width: 40rem) {
  .ask-skeleton-starters {
    grid-template-columns: repeat(var(--ask-skeleton-columns), minmax(0, 1fr));
  }
  .ask-skeleton-single .ask-skeleton-starter-lines {
    height: 2lh;
  }
  .ask-skeleton-single .ask-skeleton-starter-bar-short {
    display: block;
  }
}
</style>
