<script setup>
import { computed } from 'vue'
import { CHAPTERS, PARTS } from '../chapters/index.js'
import { chapterHref } from '../router.js'
import { isDone, progress } from '../progress.js'

/** Every chapter by part, the one open marked, each done one ticked, and how far through the whole road you are. */
const props = defineProps({ current: { type: String, default: '' } })

const doneCount = computed(() => CHAPTERS.filter((chapter) => progress.done[chapter.slug]).length)
const share = computed(() => Math.round((doneCount.value / CHAPTERS.length) * 100))
const isCurrent = (slug) => slug === props.current
</script>

<template>
  <nav class="sidebar" aria-label="Chapters">
    <a class="sidebar-brand" href="#/">
      <span class="sidebar-mark" aria-hidden="true">{ }</span>
      <span>
        <strong>Build Curlytail</strong>
        <small>from nothing</small>
      </span>
    </a>

    <div class="sidebar-progress">
      <div class="sidebar-progress-row">
        <span>Your progress</span>
        <span>{{ doneCount }} / {{ CHAPTERS.length }}</span>
      </div>
      <div class="sidebar-bar"><div class="sidebar-bar-fill" :style="{ width: `${share}%` }" /></div>
    </div>

    <div v-for="part in PARTS" :key="part.title" class="sidebar-part">
      <div class="sidebar-part-title">{{ part.title }}</div>
      <ul>
        <li v-for="chapter in part.chapters" :key="chapter.slug">
          <a
            v-if="chapter.page"
            class="sidebar-link"
            :class="{ 'sidebar-link--current': isCurrent(chapter.slug), 'sidebar-link--done': isDone(chapter.slug) }"
            :href="chapterHref(chapter.slug)"
          >
            <span class="sidebar-dot">{{ isDone(chapter.slug) ? '✓' : chapter.milestone }}</span>
            <span>{{ chapter.title }}</span>
          </a>
          <span v-else class="sidebar-link sidebar-link--soon">
            <span class="sidebar-dot">{{ chapter.milestone }}</span>
            <span>{{ chapter.title }}</span>
            <em>soon</em>
          </span>
        </li>
      </ul>
    </div>
  </nav>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  padding: 1.25rem 1rem 2rem;
  border-right: 1px solid var(--border);
  background: color-mix(in srgb, var(--bg) 70%, transparent);
  backdrop-filter: blur(12px);
}
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--text);
  margin-bottom: 1.25rem;
}
.sidebar-brand:hover {
  text-decoration: none;
}
.sidebar-brand small {
  display: block;
  color: var(--muted);
  font-size: 0.75rem;
}
.sidebar-mark {
  display: grid;
  place-items: center;
  width: 2.3rem;
  height: 2.3rem;
  border-radius: 11px;
  background: var(--gradient);
  color: #fff;
  font-family: var(--mono);
  font-weight: 800;
  font-size: 0.9rem;
}
.sidebar-progress {
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border);
  margin-bottom: 1.25rem;
}
.sidebar-progress-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  color: var(--muted);
  margin-bottom: 0.45rem;
}
.sidebar-bar {
  height: 6px;
  border-radius: 999px;
  background: var(--surface-3);
  overflow: hidden;
}
.sidebar-bar-fill {
  height: 100%;
  background: var(--gradient);
  transition: width 0.4s ease;
}
.sidebar-part {
  margin-bottom: 1rem;
}
.sidebar-part-title {
  padding: 0 0.5rem;
  margin-bottom: 0.3rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--faint);
}
.sidebar ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.sidebar-link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.4rem 0.5rem;
  border-radius: 9px;
  color: var(--muted);
  font-size: 0.9rem;
}
a.sidebar-link:hover {
  background: var(--surface);
  color: var(--text);
  text-decoration: none;
}
.sidebar-link--current {
  background: var(--surface-2);
  color: var(--text);
  box-shadow: inset 2px 0 0 var(--accent);
}
.sidebar-link--soon {
  opacity: 0.5;
}
.sidebar-link em {
  margin-left: auto;
  font-style: normal;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.sidebar-dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 1.45rem;
  height: 1.45rem;
  border-radius: 50%;
  font-size: 0.72rem;
  font-weight: 700;
  background: var(--surface-3);
}
.sidebar-link--current .sidebar-dot {
  background: var(--gradient);
  color: #fff;
}
.sidebar-link--done .sidebar-dot {
  background: var(--good);
  color: #fff;
}
</style>
