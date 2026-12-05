<script setup lang="ts">
import { computed } from 'vue'
import { BaseIcon } from '@munsonlabs/pegboard'
import { docsFor } from '../../lib/api'
import type { Entry } from '../../lib/catalogue'
import CodeExample from '../CodeExample/CodeExample.vue'
import ProseText from '../ProseText/ProseText.vue'

const props = defineProps<{ entry: Entry }>()
const docs = computed(() => docsFor(props.entry.api[0]))
const usages = computed(() => props.entry.api.flatMap((name) => (docsFor(name).usage ? [{ name, code: docsFor(name).usage! }] : [])))
const importLine = computed(() => `import { ${props.entry.api.join(', ')} } from '${props.entry.module}'`)
</script>

<template>
  <article class="about-tab">
    <header class="about-tab-head">
      <span class="about-tab-kind">
        <BaseIcon :name="entry.groupIcon" class="about-tab-kind-icon" />
        {{ entry.group }}
      </span>
      <h2 class="about-tab-title">{{ entry.name }}</h2>
      <p class="about-tab-text"><ProseText :text="entry.description" /></p>
      <CodeExample :code="importLine" lang="ts" inline />
    </header>

    <section v-if="usages.length" class="about-tab-usage" aria-label="Usage">
      <CodeExample v-for="usage in usages" :key="usage.name" :code="usage.code" :title="usages.length > 1 ? `Usage · ${usage.name}` : 'Usage'" />
    </section>

    <aside v-if="docs.tryIt" class="about-tab-try">
      <BaseIcon name="i-lucide-mouse-pointer-click" class="about-tab-try-icon" />
      <div>
        <h3 class="about-tab-heading">Try it</h3>
        <p class="about-tab-text"><ProseText :text="docs.tryIt" /></p>
      </div>
    </aside>

    <section v-if="docs.howItWorks" class="about-tab-section">
      <h3 class="about-tab-heading">How it works</h3>
      <ol class="about-tab-steps">
        <li v-for="(step, index) in docs.howItWorks" :key="index"><ProseText :text="step" /></li>
      </ol>
    </section>
  </article>
</template>

<style scoped src="./styles/AboutTab.css"></style>
