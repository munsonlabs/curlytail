<script setup lang="ts">
import { computed } from 'vue'
import { ICON_SETS } from '@curlytail/core/icon'
import { BaseSelect } from '@curlytail/pegboard'
import { useEditor } from '../state/createEditor'

defineProps<{ modelValue?: string; id?: string; label?: string }>()
const emit = defineEmits<{ change: [set: string | undefined] }>()
const editor = useEditor()
const sets = computed(() => Object.entries({ ...ICON_SETS, ...editor.kit.iconSets }).map(([value, set]) => ({ value, label: set.label ?? value })))
</script>

<template>
  <BaseSelect
    :id="id"
    size="xs"
    variant="soft"
    :items="sets"
    :model-value="modelValue || undefined"
    placeholder="The library’s"
    :aria-label="label"
    @update:model-value="emit('change', $event ? String($event) : undefined)"
  />
</template>
