<script setup lang="ts">
import { Prose, ProseCallout, ProseCode, ProseSteps } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

// What Markdown becomes: HTML, a heading's anchor a link inside it to itself.
const words = `
<h2 id="what-it-is"><a href="#what-it-is">What it is</a></h2>
<p>A recipe card shows a dish, its <strong>time</strong> and its <a href="#/prose">level</a>, read with <code>useRecipe()</code>.</p>
<ul><li>Drawn by the app’s own blocks</li><li>Changed without a release</li></ul>
<table><thead><tr><th>Prop</th><th>What it is</th></tr></thead>
<tbody><tr><td><code>title</code></td><td>The dish’s name</td></tr><tr><td><code>minutes</code></td><td>How long it takes</td></tr></tbody></table>
<blockquote><p>Every example here is for one small, made-up kit.</p></blockquote>`
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Words, given as HTML">
      <Prose :html="words" class="prose-demo" />
    </SpecimenRow>
    <SpecimenRow label="Code, steps and callouts, slotted in">
      <Prose class="prose-demo">
        <ProseCode code="npm install @example/recipes" filename="Terminal" language="bash" />
        <ProseSteps>
          <h3>Install it</h3>
          <p>With npm, as above.</p>
          <h3>Draw a card</h3>
          <p>Where your app lists its recipes.</p>
        </ProseSteps>
        <ProseCallout kind="note"><p>A card reads only what its kit gives it.</p></ProseCallout>
        <ProseCallout kind="tip"><p>Give every card a picture: lists of them read faster.</p></ProseCallout>
        <ProseCallout kind="warning"><p>A card without a title is left out of search.</p></ProseCallout>
        <ProseCallout kind="danger"><p>Deleting a kit deletes every card drawn with it.</p></ProseCallout>
        <ProseCallout kind="note" to="#/prose/more"
          ><p><strong>Every recipe’s card, in the gallery:</strong> a live demo of each.</p></ProseCallout
        >
      </Prose>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.prose-demo {
  max-width: 44rem;
}
</style>
