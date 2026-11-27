<script setup>
import { useRoute } from './router.js'
import ChapterPage from './components/ChapterPage.vue'
import HomePage from './components/HomePage.vue'
import Sidebar from './components/Sidebar.vue'
import ThemeToggle from './components/ThemeToggle.vue'

/** The home page on its own, full width; a chapter with the chapters beside it. */
const route = useRoute()
</script>

<template>
  <div class="app" :class="{ 'app--chapter': route.name === 'chapter' }">
    <Sidebar v-if="route.name === 'chapter'" :current="route.slug" />
    <div class="app-main">
      <header class="app-top">
        <a v-if="route.name === 'chapter'" class="app-home" href="#/">← All chapters</a>
        <span v-else />
        <ThemeToggle />
      </header>
      <HomePage v-if="route.name === 'home'" />
      <ChapterPage v-else :key="route.slug" :slug="route.slug" />
    </div>
  </div>
</template>

<style scoped>
.app--chapter {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
}
.app-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem 0;
}
.app-home {
  color: var(--muted);
  font-size: 0.88rem;
}
@media (max-width: 900px) {
  .app--chapter {
    grid-template-columns: 1fr;
  }
  .app--chapter :deep(.sidebar) {
    display: none;
  }
}
</style>
