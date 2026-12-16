<script setup lang="ts">
import { ref, watch } from 'vue'
import { cleanSvg } from '@curlytail/core/icon'
import { BaseButton, BaseInput, BaseTextarea, InspectorRow } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'
import { withCustom, withMap } from './iconSet'

const props = defineProps<{ name: string }>()
const studio = useStudio()
const drawnAs = ref('')
const svg = ref('')
watch(
  () => props.name,
  (name) => {
    drawnAs.value = studio.icons.map?.[name] ?? ''
    svg.value = studio.icons.custom?.[name] ?? ''
  },
  { immediate: true },
)

const mapTo = () => studio.setIcons(withMap(studio.icons, props.name, drawnAs.value.trim()))
async function keep() {
  const clean = await cleanSvg(svg.value)
  if (!clean) return studio.notify('That isn’t an SVG: nothing was kept.', 'error')
  svg.value = clean
  studio.setIcons(withCustom(studio.icons, props.name, clean))
}
const remove = () => studio.setIcons(withCustom(studio.icons, props.name))
</script>

<template>
  <div class="icon-edit">
    <InspectorRow v-if="studio.icons.base" label="Drawn as">
      <template #default="{ id }">
        <BaseInput :id="id" v-model="drawnAs" size="xs" variant="soft" :placeholder="name" @change="mapTo" />
      </template>
    </InspectorRow>
    <BaseTextarea
      v-model="svg"
      class="icon-edit-svg"
      :rows="4"
      size="xs"
      placeholder="Paste an SVG of your own"
      :aria-label="`${name} as an SVG of your own`"
    />
    <div class="icon-edit-actions">
      <BaseButton v-if="studio.icons.custom?.[name]" label="Use the set’s" size="xs" color="neutral" variant="ghost" @click="remove" />
      <BaseButton label="Keep this SVG" size="xs" color="neutral" variant="soft" :disabled="!svg.trim()" @click="keep" />
    </div>
  </div>
</template>

<style scoped>
.icon-edit {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.icon-edit-actions {
  display: flex;
  gap: 0.25rem;
  justify-content: flex-end;
}
</style>
