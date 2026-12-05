<script setup lang="ts">
import { ref } from 'vue'
import { BaseFormField, BaseInput, EditorSection, EditorSurface } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const title = ref('Rail strike called off')
const open = ref(true)
const styleOpen = ref(false)
const spacingOpen = ref(false)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="In an inspector: change the title">
      <EditorSurface class="section-demo-panel">
        <EditorSection v-model:open="open" label="Content" :changed="title !== 'Rail strike called off' ? 'Title' : undefined">
          <BaseFormField label="Title" class="section-demo-field">
            <BaseInput v-model="title" size="sm" />
          </BaseFormField>
        </EditorSection>
        <EditorSection label="Layout" />
      </EditorSurface>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Folded">
        <EditorSurface class="section-demo-panel">
          <EditorSection v-model:open="styleOpen" label="Style" />
        </EditorSurface>
      </SpecimenItem>
      <SpecimenItem label="Changed">
        <EditorSurface class="section-demo-panel">
          <EditorSection v-model:open="spacingOpen" label="Spacing" changed="Gap" />
        </EditorSurface>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.section-demo-panel {
  width: 16rem;
}
.section-demo-field {
  padding: 0.25rem 0.75rem 0.75rem;
}
</style>
