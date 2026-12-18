<script setup lang="ts">
import { computed } from 'vue'
import { iconLibraryFor } from '@curlytail/core/icon'
import { IconPicker } from '@curlytail/pegboard'
import type { IconGiven } from '@curlytail/pegboard'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useEditor } from '../state/createEditor'
import { ICON_NAME, iconsUsed } from './iconSet'

const props = defineProps<{ modelValue?: string; placeholder?: string; label?: string; base?: string }>()
const emit = defineEmits<{ change: [name: string] }>()
const editor = useEditor()
const library = computed(() => iconLibraryFor(editor.kit, props.base))
const choices = computed((): IconGiven[] => [
  ...Object.keys(editor.icons.custom ?? {}).map((name) => ({ name, mark: 'primary', markLabel: 'Your own' })),
  ...[...iconsUsed(editor.widgets, editor.kit).keys()].filter((name) => !editor.icons.custom?.[name]),
])
const pick = (name: string) => name !== props.modelValue && emit('change', name)
</script>

<template>
  <IconPicker
    :model-value="modelValue"
    :label="label"
    :icons="choices"
    :placeholder="placeholder"
    :typed-name="ICON_NAME"
    search-placeholder="Search your own, or type a name"
    @update:model-value="pick"
  >
    <template #glyph="{ icon }"><Sigil :name="icon" :library="library" /></template>
  </IconPicker>
</template>
