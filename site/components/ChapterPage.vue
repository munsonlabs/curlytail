<script setup>
import { computed } from 'vue'
import { chapterBySlug, neighbours } from '../chapters/index.js'
import { chapterHref } from '../router.js'
import { isDone, setDone } from '../progress.js'

/** A chapter: its header, its page, and the way on, with marking it done. */
const props = defineProps({ slug: { type: String, required: true } })

const chapter = computed(() => chapterBySlug(props.slug))
const around = computed(() => neighbours(props.slug))
const done = computed(() => isDone(props.slug))
</script>

<template>
  <article v-if="chapter?.page" class="chapter">
    <header class="chapter-head">
      <div class="chapter-meta">
        <span class="chapter-part">{{ chapter.part }}</span>
        <span class="chapter-sep">·</span>
        <span>Milestone {{ chapter.milestone }}</span>
        <span class="chapter-sep">·</span>
        <span>~{{ chapter.minutes }} min</span>
      </div>
      <h1 class="chapter-title">{{ chapter.title }}</h1>
      <p class="chapter-summary">{{ chapter.summary }}</p>
    </header>

    <component :is="chapter.page" />

    <footer class="chapter-foot">
      <button type="button" class="chapter-done" :class="{ 'chapter-done--on': done }" @click="setDone(slug, !done)">
        <span aria-hidden="true">{{ done ? '✓' : '○' }}</span>
        {{ done ? 'Done: nicely built' : 'Mark this chapter done' }}
      </button>
      <nav class="chapter-nav">
        <a v-if="around.previous" class="chapter-nav-link" :href="chapterHref(around.previous.slug)">
          <small>Previous</small>
          <span>← {{ around.previous.title }}</span>
        </a>
        <span v-else />
        <a v-if="around.next?.page" class="chapter-nav-link chapter-nav-link--next" :href="chapterHref(around.next.slug)">
          <small>Next</small>
          <span>{{ around.next.title }} →</span>
        </a>
        <span v-else-if="around.next" class="chapter-nav-link chapter-nav-link--next chapter-nav-link--soon">
          <small>Coming next</small>
          <span>{{ around.next.title }}</span>
        </span>
      </nav>
    </footer>
  </article>
  <div v-else class="chapter-missing">
    <h1>That chapter isn’t written yet.</h1>
    <p><a href="#/">Back to the start</a></p>
  </div>
</template>

<style scoped>
.chapter {
  max-width: 760px;
  margin: 0 auto;
  padding: 3rem 1.5rem 5rem;
}
.chapter-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.chapter-part {
  color: var(--accent);
  font-weight: 700;
}
.chapter-sep {
  color: var(--faint);
}
.chapter-title {
  font-size: clamp(2.1rem, 5vw, 3rem);
  margin: 0.6rem 0 0.75rem;
  letter-spacing: -0.035em;
}
.chapter-summary {
  font-size: 1.15rem;
  color: var(--muted);
  margin-bottom: 2.5rem;
}
.chapter :deep(h2) {
  font-size: 1.6rem;
  margin: 3rem 0 1rem;
}
.chapter-foot {
  margin-top: 3.5rem;
  padding-top: 2rem;
  border-top: 1px solid var(--border);
}
.chapter-done {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 1.1rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  font-weight: 600;
}
.chapter-done--on {
  background: var(--good-soft);
  border-color: var(--good);
  color: var(--good);
}
.chapter-nav {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.5rem;
}
.chapter-nav-link {
  display: flex;
  flex-direction: column;
  padding: 0.85rem 1.1rem;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  min-width: 40%;
}
.chapter-nav-link:hover {
  border-color: var(--accent);
  text-decoration: none;
}
.chapter-nav-link small {
  color: var(--muted);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.chapter-nav-link--next {
  text-align: right;
  margin-left: auto;
}
.chapter-nav-link--soon {
  opacity: 0.55;
}
.chapter-missing {
  padding: 4rem 2rem;
  text-align: center;
}
</style>
