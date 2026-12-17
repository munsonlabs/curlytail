<script setup lang="ts">
import { LineDiff } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const card = (title: string, label: string) => ({
  id: 'story-card',
  name: 'Story card',
  root: {
    id: 'card',
    type: 'Stack',
    props: { gap: 'sm', padding: 'md' },
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'News', size: 'xs' } },
      { id: 'title', type: 'Text', props: { text: title, size: 'lg' } },
      { id: 'byline', type: 'Text', props: { text: 'By the newsroom', size: 'sm' } },
      { id: 'image', type: 'Image', props: { ratio: '16:9' } },
      { id: 'save', type: 'Button', props: { label } },
    ],
  },
})

const json = (value: unknown) => JSON.stringify(value, null, 2)
const version = json(card('Harbour reopens', 'Save'))
const draft = json(card('Harbour reopens after the storm', 'Keep for later'))
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A version against the draft">
      <LineDiff :before="version" :after="draft" class="line-diff-demo" />
    </SpecimenRow>
    <SpecimenRow label="Every line, nothing folded">
      <LineDiff :before="version" :after="draft" :context="100" class="line-diff-demo" />
    </SpecimenRow>
    <SpecimenRow label="Nothing changed">
      <LineDiff :before="version" :after="version" />
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.line-diff-demo {
  max-width: 36rem;
}
</style>
