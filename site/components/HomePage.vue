<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Widget } from '@solutions/m03/packages/core/src/index.js'
import { PARTS, WRITTEN } from '../chapters/index.js'
import { chapterHref } from '../router.js'
import { isDone } from '../progress.js'
import { demoCard, demoKit, demoStories } from '../demo/demoKit.js'
import CodeBlock from './CodeBlock.vue'
import PhoneFrame from './PhoneFrame.vue'

// The hero's widget, drawing each story in turn: one JSON definition, three pieces of data.
const at = ref(0)
let timer
onMounted(() => (timer = setInterval(() => (at.value = (at.value + 1) % demoStories.length), 3200)))
onBeforeUnmount(() => clearInterval(timer))
const story = computed(() => demoStories[at.value])

const cardJson = JSON.stringify(demoCard.root, null, 2)
const firstUnread = computed(() => WRITTEN.find((chapter) => !isDone(chapter.slug)) ?? WRITTEN[0])
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-copy">
        <span class="hero-kicker">A hands-on tutorial</span>
        <h1 class="hero-title">
          Build <span class="gradient-text">Curlytail</span><br />
          from nothing.
        </h1>
        <p class="hero-lead">
          Widgets as JSON, drawn by your app’s own components. You’ll write the engine yourself, one idea at a time, with a
          live preview beside every step and a test suite that tells you when each part is done.
        </p>
        <div class="hero-actions">
          <a class="hero-cta" :href="chapterHref(firstUnread.slug)">
            {{ firstUnread.slug === 'setup' ? 'Start building' : `Continue: ${firstUnread.title}` }}
            <span aria-hidden="true">→</span>
          </a>
          <a class="hero-ghost" href="#road">See the road</a>
        </div>
        <ul class="hero-facts">
          <li><strong>22</strong> milestones</li>
          <li><strong>~2k</strong> lines you write</li>
          <li><strong>0</strong> libraries but Vue</li>
        </ul>
      </div>

      <div class="hero-demo">
        <div class="hero-demo-json">
          <CodeBlock :code="cardJson" lang="json" file="story-card.json" :numbers="false" />
        </div>
        <div class="hero-demo-arrow" aria-hidden="true">
          <span>kit + data</span>
          <i />
        </div>
        <div class="hero-demo-phone">
          <PhoneFrame>
            <Transition name="swap" mode="out-in">
              <Widget :key="at" :kit="demoKit" :definition="demoCard" :data="story" />
            </Transition>
          </PhoneFrame>
          <div class="hero-dots" role="tablist" aria-label="Stories">
            <button
              v-for="(each, index) in demoStories"
              :key="index"
              type="button"
              class="hero-dot"
              :class="{ 'hero-dot--on': index === at }"
              :aria-label="each.title"
              @click="at = index"
            />
          </div>
        </div>
      </div>
    </section>

    <section class="how">
      <article class="how-card">
        <span class="how-icon">1</span>
        <h3>Read the problem</h3>
        <p>Each chapter starts with what goes wrong without the thing you’re about to build.</p>
      </article>
      <article class="how-card">
        <span class="how-icon">2</span>
        <h3>Build it in steps</h3>
        <p>Small steps, each showing only the new lines, with a live preview to poke at.</p>
      </article>
      <article class="how-card">
        <span class="how-icon">3</span>
        <h3>Turn the tests green</h3>
        <p><code>npm run check</code> runs the milestone’s tests against your code. Green means done.</p>
      </article>
      <article class="how-card">
        <span class="how-icon">4</span>
        <h3>Meet the real thing</h3>
        <p>Then compare with the prototype’s own file (<code>curlytail-prototype</code>), and see what it adds to survive real apps.</p>
      </article>
    </section>

    <section id="road" class="road">
      <h2>The road</h2>
      <div class="road-parts">
        <div v-for="part in PARTS" :key="part.title" class="road-part">
          <h3>{{ part.title }}</h3>
          <component
            :is="chapter.page ? 'a' : 'div'"
            v-for="chapter in part.chapters"
            :key="chapter.slug"
            class="road-chapter"
            :class="{ 'road-chapter--soon': !chapter.page, 'road-chapter--done': isDone(chapter.slug) }"
            :href="chapter.page ? chapterHref(chapter.slug) : undefined"
          >
            <span class="road-number">{{ isDone(chapter.slug) ? '✓' : chapter.milestone }}</span>
            <span class="road-text">
              <strong>{{ chapter.title }}</strong>
              <small>{{ chapter.summary }}</small>
            </span>
            <em v-if="!chapter.page">soon</em>
          </component>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  max-width: 1180px;
  margin: 0 auto;
  padding: 3.5rem 1.5rem 5rem;
}
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 3rem;
  align-items: center;
}
.hero-kicker {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  font-size: 0.78rem;
  color: var(--muted);
}
.hero-title {
  font-size: clamp(2.8rem, 6vw, 4.6rem);
  letter-spacing: -0.045em;
  line-height: 1.02;
  margin: 1rem 0 1.25rem;
}
.hero-lead {
  font-size: 1.15rem;
  color: var(--muted);
  max-width: 34rem;
}
.hero-actions {
  display: flex;
  gap: 0.75rem;
  margin: 1.75rem 0;
  flex-wrap: wrap;
}
.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.8rem 1.4rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-weight: 700;
  box-shadow: 0 12px 30px -10px rgba(255, 90, 80, 0.6);
  transition: transform 0.15s ease;
}
.hero-cta:hover {
  transform: translateY(-1px);
  text-decoration: none;
}
.hero-ghost {
  padding: 0.8rem 1.3rem;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  color: var(--text);
}
.hero-ghost:hover {
  text-decoration: none;
  background: var(--surface);
}
.hero-facts {
  display: flex;
  gap: 1.75rem;
  list-style: none;
  padding: 0;
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
}
.hero-facts strong {
  display: block;
  font-size: 1.5rem;
  color: var(--text);
}
.hero-demo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 0.95fr);
  align-items: center;
  gap: 0.75rem;
}
.hero-demo-json :deep(.code-block) {
  margin: 0;
  font-size: 0.72rem;
}
.hero-demo-json :deep(.code-block-body) {
  font-size: 0.7rem;
  max-height: 420px;
}
.hero-demo-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.68rem;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  writing-mode: vertical-rl;
}
.hero-demo-arrow i {
  width: 2px;
  height: 60px;
  background: var(--gradient);
  border-radius: 2px;
  animation: flow 1.6s ease-in-out infinite;
}
@keyframes flow {
  50% {
    opacity: 0.35;
  }
}
.hero-demo-phone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}
.hero-dots {
  display: flex;
  gap: 0.4rem;
}
.hero-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: var(--border-strong);
  transition: width 0.3s ease;
}
.hero-dot--on {
  width: 22px;
  background: var(--gradient);
}
.swap-enter-active,
.swap-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}
.swap-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.swap-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.how {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin: 5rem 0 4rem;
}
.how-card {
  padding: 1.25rem;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--surface);
}
.how-card h3 {
  font-size: 1.05rem;
  margin: 0.75rem 0 0.4rem;
}
.how-card p {
  color: var(--muted);
  font-size: 0.92rem;
  margin: 0;
}
.how-icon {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 800;
}
.road h2 {
  font-size: 2rem;
  margin-bottom: 1.25rem;
}
.road-parts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.25rem;
}
.road-part h3 {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--faint);
  margin-bottom: 0.6rem;
}
.road-chapter {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.75rem 0.9rem;
  margin-bottom: 0.5rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
}
a.road-chapter:hover {
  border-color: var(--accent);
  text-decoration: none;
  transform: translateX(2px);
}
.road-chapter--soon {
  opacity: 0.5;
}
.road-chapter em {
  margin-left: auto;
  font-style: normal;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.road-number {
  display: grid;
  place-items: center;
  flex: none;
  width: 2rem;
  height: 2rem;
  border-radius: 10px;
  background: var(--surface-3);
  font-weight: 700;
  font-size: 0.85rem;
}
.road-chapter--done .road-number {
  background: var(--good);
  color: #fff;
}
.road-text {
  display: flex;
  flex-direction: column;
}
.road-text small {
  color: var(--muted);
  font-size: 0.82rem;
}
@media (max-width: 980px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .how {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 560px) {
  .hero-demo {
    grid-template-columns: 1fr;
  }
  .hero-demo-arrow {
    display: none;
  }
  .how {
    grid-template-columns: 1fr;
  }
}
</style>
