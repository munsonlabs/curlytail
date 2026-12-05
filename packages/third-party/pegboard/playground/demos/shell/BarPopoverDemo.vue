<script setup lang="ts">
import { ref } from 'vue'
import { BarPopover, EditorPill, EditorSegmented } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const variant = ref('default')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="In a toolbar">
      <EditorPill>
        <BarPopover icon="i-lucide-sliders-horizontal" label="Props" tip="Props: title, image">
          <p>What the selected element is given.</p>
        </BarPopover>
        <BarPopover icon="i-lucide-git-branch" label="Variant" :tip="`Variant: ${variant}`" :active="variant !== 'default'">
          <EditorSegmented
            v-model="variant"
            label="Variant"
            :items="[
              { value: 'default', label: 'Default' },
              { value: 'breaking', label: 'Breaking' },
            ]"
          />
        </BarPopover>
      </EditorPill>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Default">
        <EditorPill><BarPopover icon="i-lucide-palette" label="Style">Its style.</BarPopover></EditorPill>
      </SpecimenItem>
      <SpecimenItem label="Active">
        <EditorPill><BarPopover icon="i-lucide-palette" label="Style, changed" active>Its style.</BarPopover></EditorPill>
      </SpecimenItem>
      <SpecimenItem label="With a dot">
        <EditorPill><BarPopover icon="i-lucide-palette" label="Style, set" dot>Its style.</BarPopover></EditorPill>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
