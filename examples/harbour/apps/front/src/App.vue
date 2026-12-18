<script setup lang="ts">
import type { HeraldBridge } from 'harbour-bridge'

defineProps<{ bridge: HeraldBridge }>()

const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
</script>

<template>
  <header class="front-masthead">
    <p class="front-date">{{ today }}</p>
    <h1 class="front-title">The Harbour Herald</h1>
    <p class="front-reader">{{ bridge.subscriber ? 'Subscriber' : 'Reading free' }}</p>
  </header>
  <main class="front-stories">
    <StoryContainer :stories="bridge.stories" />
  </main>
</template>

<style scoped>
.front-masthead {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: baseline;
  gap: 12px;
  max-width: 72rem;
  margin: 0 auto;
  padding: 20px 16px 14px;
  border-bottom: 3px double light-dark(#122033, #eef1f5);
}

.front-title {
  margin: 0;
  font:
    700 clamp(1.6rem, 5vw, 2.6rem) / 1.1 Georgia,
    'Times New Roman',
    serif;
  letter-spacing: -0.01em;
  text-align: center;
}

.front-date,
.front-reader {
  margin: 0;
  font-size: 0.8rem;
  color: light-dark(#5b6576, #9aa6b8);
}

.front-reader {
  text-align: end;
}

.front-stories {
  padding: 16px;
}

@media (max-width: 560px) {
  .front-masthead {
    grid-template-columns: 1fr 1fr;
  }

  .front-title {
    grid-column: 1 / -1;
    grid-row: 1;
  }
}
</style>
