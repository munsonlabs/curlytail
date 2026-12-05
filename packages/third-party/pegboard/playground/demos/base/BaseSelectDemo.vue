<script setup lang="ts">
import { ref } from 'vue'
import { BaseCombobox, BaseFormField, BaseSelect, type BaseFieldVariant, type BaseSelectItem, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: BaseFieldVariant[] = ['outline', 'soft', 'subtle', 'ghost']
const KINDS = ['select', 'combobox'] as const
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const SECTIONS = ['News', 'Sport', 'Culture']
const ALIGNS = [
  { label: 'Start', value: 'start' },
  { label: 'Centre', value: 'center' },
  { label: 'End', value: 'end' },
]

const align = ref('start')
const font = ref('Inter')
const tags = ref<string[]>(['news'])
const fonts = ref<(string | BaseSelectItem)[][]>([
  [{ type: 'label', label: 'Sans' }, 'Inter', 'Geist', 'Söhne'],
  [{ type: 'label', label: 'Serif' }, 'Fraunces', 'Newsreader', { label: 'Tiempos', disabled: true }],
])
const tagItems = ref(['news', 'sport', 'culture', 'weather'])

function addFont(name: string) {
  fonts.value = [...fonts.value, [name]]
  font.value = name
}
function addTag(name: string) {
  tagItems.value = [...tagItems.value, name]
  tags.value = [...tags.value, name]
}

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet class="select-demo">
    <SpecimenGrid label="Variants" :rows="VARIANTS" :columns="[...KINDS]" :row-name="named" :column-name="named">
      <template #default="{ row, column }">
        <BaseFormField v-if="column === 'select'" label="Align">
          <BaseSelect :variant="row" :items="ALIGNS" model-value="start" class="select-demo-cell" />
        </BaseFormField>
        <BaseFormField v-else label="Section">
          <BaseCombobox :variant="row" :items="SECTIONS" model-value="Sport" class="select-demo-cell" />
        </BaseFormField>
      </template>
    </SpecimenGrid>

    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }">
        <BaseSelect :size="item" :items="ALIGNS" model-value="end" :aria-label="`Align, ${item}`" />
      </template>
    </SpecimenRow>

    <SpecimenRow label="States">
      <SpecimenItem label="Placeholder">
        <BaseSelect :items="ALIGNS" placeholder="Pick an align" aria-label="Align, none picked" class="select-demo-cell" />
      </SpecimenItem>
      <SpecimenItem label="Disabled">
        <BaseSelect :items="ALIGNS" model-value="start" disabled aria-label="Align, off" class="select-demo-cell" />
      </SpecimenItem>
      <SpecimenItem label="With an icon">
        <BaseSelect :items="ALIGNS" model-value="start" icon="i-lucide-align-left" aria-label="Align, with an icon" class="select-demo-cell" />
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="In a form: items with icons and lines, groups, one added, several picked">
      <div class="select-demo-form">
        <BaseFormField label="Align">
          <BaseSelect
            v-model="align"
            :items="[
              { label: 'Start', value: 'start', icon: 'i-lucide-arrow-right' },
              { label: 'Centre', value: 'center', description: 'Between the edges' },
              { label: 'End', value: 'end' },
            ]"
            class="select-demo-wide"
          />
        </BaseFormField>
        <BaseFormField label="Font" description="Search the list; one that isn’t there is added.">
          <BaseCombobox v-model="font" :items="fonts" create-item placeholder="Pick a font" class="select-demo-wide" @create="addFont" />
        </BaseFormField>
        <BaseFormField label="Tags">
          <BaseCombobox
            v-model="tags"
            :items="tagItems"
            multiple
            create-item
            variant="soft"
            placeholder="Add tags"
            class="select-demo-wide"
            @create="addTag"
          />
        </BaseFormField>
        <p class="select-demo-picked">align: {{ align }}, font: {{ font ?? 'none' }}, tags: {{ tags.join(', ') }}</p>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
/* A select's class is on its button, inside the component. */
.select-demo :deep(.select-demo-cell) {
  width: 10rem;
}
.select-demo-form {
  display: grid;
  gap: 1rem;
  width: 20rem;
  max-width: 100%;
}
.select-demo :deep(.select-demo-wide) {
  width: 100%;
}
.select-demo-picked {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
