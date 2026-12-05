<script setup lang="ts">
import { ref } from 'vue'
import { BaseFormField, BaseInput, BaseInputNumber, BaseSlider, BaseTextarea, type BaseFieldVariant, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: BaseFieldVariant[] = ['outline', 'soft', 'subtle', 'ghost', 'none']
const FIELDS = ['input', 'textarea', 'number'] as const
const FIELD_NAMES = { input: 'Input', textarea: 'Textarea', number: 'Number' }
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const name = ref('')
const prompt = ref('')
const gap = ref(8)
const columns = ref<number | null>(3)
const feed = ref('')
const webview = ref('https://')

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Variants" :rows="VARIANTS" :columns="[...FIELDS]" :row-name="named" :column-name="(field) => FIELD_NAMES[field]">
      <template #default="{ row, column }">
        <BaseInput v-if="column === 'input'" :variant="row" placeholder="Scores" :aria-label="`Name, ${row}`" class="fields-demo-cell" />
        <BaseTextarea
          v-else-if="column === 'textarea'"
          :variant="row"
          :rows="1"
          placeholder="A card for…"
          :aria-label="`Request, ${row}`"
          class="fields-demo-cell"
        />
        <BaseInputNumber v-else :variant="row" :model-value="3" :aria-label="`Columns, ${row}`" class="fields-demo-cell" />
      </template>
    </SpecimenGrid>

    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }">
        <BaseInput :size="item" icon="i-lucide-search" placeholder="Find" :aria-label="`Find, ${item}`" class="fields-demo-size" />
      </template>
    </SpecimenRow>

    <SpecimenRow label="States">
      <SpecimenItem label="With icons">
        <BaseInput icon="i-lucide-link" trailing-icon="i-lucide-copy" model-value="pegboard.dev" aria-label="Address" class="fields-demo-wide-cell" />
      </SpecimenItem>
      <SpecimenItem label="Disabled"><BaseInput disabled model-value="Home" aria-label="Page" class="fields-demo-cell" /></SpecimenItem>
      <SpecimenItem label="Invalid">
        <BaseFormField :error="true" class="fields-demo-cell"><BaseInput model-value="my page!" aria-label="Slug" /></BaseFormField>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="In a form, each labelled by its field">
      <div class="fields-demo-form">
        <BaseFormField label="Name" description="Shown above the card." :error="name.length > 20 ? 'Twenty letters at most.' : undefined">
          <BaseInput v-model="name" icon="i-lucide-search" placeholder="Scores" class="fields-demo-wide" />
        </BaseFormField>
        <BaseFormField label="Request" help="It grows as you type.">
          <BaseTextarea v-model="prompt" autoresize :rows="2" :maxrows="5" variant="soft" class="fields-demo-wide" />
        </BaseFormField>
        <BaseFormField label="Gap" :hint="`${gap}px`">
          <BaseSlider v-model="gap" :min="0" :max="32" :step="4" aria-label="Gap" />
        </BaseFormField>
        <BaseFormField label="Columns">
          <BaseInputNumber v-model="columns" :min="1" :max="12" placeholder="All" class="fields-demo-wide" />
        </BaseFormField>
      </div>
    </SpecimenRow>

    <SpecimenRow label="Side by side, as a settings page's rows: stacked under 40rem">
      <div class="fields-demo-settings">
        <BaseFormField
          label="Feed"
          description="The page that draws a library's widgets."
          icon="i-lucide-house"
          orientation="horizontal"
          :help="feed ? undefined : 'None: nothing to open until it has one.'"
        >
          <BaseInput v-model="feed" type="url" placeholder="https://…" class="fields-demo-wide" />
        </BaseFormField>
        <BaseFormField
          label="Webview"
          description="Each story's page."
          icon="i-lucide-smartphone"
          orientation="horizontal"
          :error="webview.startsWith('https://') ? undefined : 'An address starts with https://.'"
        >
          <BaseInput v-model="webview" type="url" class="fields-demo-wide" />
        </BaseFormField>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.fields-demo-cell {
  width: 10rem;
}
.fields-demo-wide-cell {
  width: 12rem;
}
.fields-demo-size {
  width: 6.5rem;
}
.fields-demo-form {
  display: grid;
  gap: 1rem;
  width: 20rem;
  max-width: 100%;
}
.fields-demo-settings {
  display: grid;
  gap: 0.75rem;
  width: 42rem;
  max-width: 100%;
}
.fields-demo-wide {
  width: 100%;
}
</style>
