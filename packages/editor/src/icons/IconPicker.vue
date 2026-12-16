<script setup lang="ts">
import { computed } from 'vue'
import { iconLibraryFor } from '@curlytail/core/icon'
import { IconPicker } from '@curlytail/pegboard'
import type { IconGiven } from '@curlytail/pegboard'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useStudio } from '../state/createStudio'
import { ICON_NAME, iconsUsed } from './iconSet'

const props = defineProps<{ modelValue?: string; placeholder?: string }>()
const emit = defineEmits<{ change: [name: string] }>()
const studio = useStudio()
const library = computed(() => iconLibraryFor(studio.kit))
const choices = computed((): IconGiven[] => [
  ...Object.keys(studio.icons.custom ?? {}).map((name) => ({ name, mark: 'primary', markLabel: 'Your own' })),
  ...[...iconsUsed(studio.widgets).keys()].filter((name) => !studio.icons.custom?.[name]),
])
const pick = (name: string) => name !== props.modelValue && emit('change', name)
</script>

<template>
  <IconPicker
    :model-value="modelValue"
    :icons="choices"
    :placeholder="placeholder"
    :typed-name="ICON_NAME"
    search-placeholder="Search your own, or type a name"
    @update:model-value="pick"
  >
    <template #glyph="{ icon }"><Sigil :name="icon" :library="library" /></template>
  </IconPicker>
</template>
