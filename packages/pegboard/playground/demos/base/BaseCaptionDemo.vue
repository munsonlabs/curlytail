<script setup lang="ts">
import { BaseCaption, BaseTextarea, EditorPanelHead, EditorSurface, type BaseSize } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }"><BaseCaption :size="item" text="Saved a minute ago" /></template>
    </SpecimenRow>
    <SpecimenRow label="With an icon">
      <SpecimenItem label="Icon">
        <BaseCaption icon="i-lucide-globe" text="Read fresh from the app’s address." />
      </SpecimenItem>
      <SpecimenItem label="Wrapped">
        <BaseCaption
          class="caption-demo-narrow"
          icon="i-lucide-history"
          text="Its widgets as published last, each a file named by its hash, the index read fresh."
        />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Under a box">
      <EditorSurface class="caption-demo-panel">
        <EditorPanelHead icon="i-lucide-sliders-horizontal" label="Data" />
        <div class="caption-demo-body">
          <BaseTextarea model-value='{ "title": "Hello" }' :rows="3" aria-label="The data, as JSON" />
          <BaseCaption text="What the widget reads: one of its samples, or typed here." />
        </div>
      </EditorSurface>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.caption-demo-narrow {
  width: 14rem;
}
.caption-demo-panel {
  width: 18rem;
}
.caption-demo-body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
}
</style>
