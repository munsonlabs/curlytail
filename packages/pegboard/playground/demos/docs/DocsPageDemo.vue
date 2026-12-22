<script setup lang="ts">
import { DocsPageHead, DocsPager, Prose } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const words = `
<h2 id="what-it-is"><a href="#what-it-is">What it is</a></h2>
<p>A recipe card shows a dish, its <strong>time</strong> and its level, read with <code>useRecipe()</code>.</p>`
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A page: its head, its words, and the pages around it">
      <article class="docs-page-demo">
        <DocsPageHead title="Recipe cards" description="A dish, how long it takes and how hard it is, on a card." eyebrow="Concepts" />
        <Prose :html="words" />
        <DocsPager
          :previous="{ title: 'Kits', to: '#/docs-page/kits', description: 'What an app gives its cards.' }"
          :next="{ title: 'Themes', to: '#/docs-page/themes', description: 'How every card looks at once.' }"
        />
      </article>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.docs-page-demo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  max-width: 44rem;
}
</style>
